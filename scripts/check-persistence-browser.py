"""Browser tests for persistence. Start the isolated dev server before running."""
import argparse
import os
from pathlib import Path
import signal
import tempfile
from urllib.parse import urlparse

from playwright.sync_api import Error, expect, sync_playwright


COLLECT = """async (name) => {
  const opening = indexedDB.open('h2o-progress');
  const db = await new Promise((ok, fail) => {
    opening.onsuccess = () => ok(opening.result);
    opening.onerror = () => fail(opening.error);
  });
  const result = await new Promise((ok, fail) => {
    const query = db.transaction(name).objectStore(name).getAll();
    query.onsuccess = () => ok(query.result);
    query.onerror = () => fail(query.error);
  });
  db.close();
  return result;
}"""


def answer(page, value):
    for digit in str(value):
        page.locator(f'[data-action="math-digit"][data-value="{digit}"]').click(timeout=1500)
    page.locator('#stark-action').click()


def queue(page):
    return page.evaluate(COLLECT, 'queue')


def wait_queue(page, test, timeout=10_000):
    for _ in range(timeout // 100):
        operations = queue(page)
        if test(operations):
            return operations
        page.wait_for_timeout(100)
    meta = page.evaluate(COLLECT, 'meta')
    detail = next((item for item in meta if 'days' in item), {})
    raise AssertionError(f'Unexpected pending operations: {len(operations)}. Sync metadata: {detail}')


def open_page(context, base, path):
    page = context.new_page()
    page.goto(base + path)
    expect(page.locator('#topbar .stark-sync')).to_be_visible(timeout=5000)
    return page


def test_future_write(playwright, base, artifacts):
    browser = playwright.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'), args=['--no-sandbox'])
    context = browser.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    page = open_page(context, base, '/#/matematicas/tabla-2/practice')
    expect(page.locator('#topbar .stark-sync')).to_have_attribute('data-sync', 'synced')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    sends = []
    page.on('request', lambda request: sends.append(request.method) if '/api/progress' in request.url else None)
    answer(page, 0)
    wait_queue(page, lambda operations: any(op['data'].get('entries') for op in operations))
    assert sends == [], sends
    second = open_page(context, base, '/')
    wait_queue(second, bool)
    page.locator('#topbar .stark-sync').click()
    expect(page.get_by_role('heading', name='Perfil de Hugo')).to_be_visible()
    if artifacts:
        page.screenshot(path=str(artifacts / 'perfil-390.png'))
    # Two requests for synchronization race against the same origin lock.
    second.locator('#topbar .stark-sync').click()
    second.on('request', lambda request: sends.append(request.method) if '/api/progress' in request.url else None)
    second.get_by_role('button', name='Sincronizar ahora').evaluate('(button) => button.click()')
    page.get_by_role('button', name='Sincronizar ahora').evaluate('(button) => button.click()')
    wait_queue(page, lambda operations: not operations)
    assert sends.count('POST') == 1, sends
    assert len(page.evaluate(COLLECT, 'confirmed')) == 1
    assert not errors, errors
    browser.close()


def test_cached_recovery(playwright, base, _artifacts):
    browser = playwright.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'), args=['--no-sandbox'])
    context = browser.new_context()
    page = open_page(context, base, '/')
    expect(page.locator('#topbar .stark-sync')).to_have_attribute('data-sync', 'synced')
    # Advance beyond the refresh window and fast-forward only the long suspension timer.
    context.add_init_script("""(() => {
        let offset = 3601000;
        const now = Date.now, timeout = window.setTimeout;
        Date.now = () => now() + offset;
        window.setTimeout = (fn, delay, ...args) => delay >= 21599000 && delay <= 27001000
            ? timeout(() => { offset += delay + 100; fn(...args); }, 800)
            : timeout(fn, delay, ...args);
    })()""")
    calls = []
    def suspended_once(route):
        calls.append(route.request.method)
        if len(calls) == 1:
            route.fulfill(status=503, headers={'Retry-After': '21600', 'X-H2O-Sync': 'suspended'}, json={})
        else:
            route.continue_()
    context.route('**/api/progress*', suspended_once)
    page.reload()
    expect(page.locator('#topbar .stark-sync')).to_have_attribute('data-sync', 'suspended')
    expect(page.locator('#topbar .stark-sync')).to_have_attribute('data-sync', 'synced')
    assert calls == ['GET', 'GET'], calls
    assert not queue(page)
    browser.close()


def test_outage_and_restart(playwright, base, artifacts):
    chromium = playwright.chromium
    options = dict(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'), args=['--no-sandbox'],
                   viewport={'width': 320, 'height': 740}, is_mobile=True, has_touch=True)
    with tempfile.TemporaryDirectory(prefix='h2o-offline-test-') as home:
        context = chromium.launch_persistent_context(home, **options)
        calls = []
        def outage(route):
            calls.append(route.request.method)
            route.fulfill(status=503, headers={'Retry-After': '21600', 'X-H2O-Sync': 'suspended'}, json={'error': 'Simulado'})
        context.route('**/api/progress*', outage)
        page = open_page(context, base, '/#/matematicas/tabla-4/practice')
        expect(page.locator('#topbar .stark-sync')).to_have_attribute('data-sync', 'suspended')
        expect(page.locator('#temporary-practice')).to_contain_text('Todavía no podemos mostrar')
        answer(page, 0)
        wait_queue(page, lambda operations: any(op['data'].get('entries') for op in operations))
        identifier = next(op['data']['entries'][0]['id'] for op in queue(page) if op['data'].get('entries'))
        page.evaluate('navigator.serviceWorker.ready')
        page.locator('#topbar .stark-sync').click()
        with page.expect_download() as downloaded:
            page.get_by_role('button', name='Exportar cambios pendientes').click()
        assert identifier in Path(downloaded.value.path()).read_text()
        if artifacts:
            page.screenshot(path=str(artifacts / 'perfil-suspendido-320.png'))
        assert calls == ['GET'], calls
        context.close()

        context = chromium.launch_persistent_context(home, **options)
        context.set_offline(True)
        page = open_page(context, base, '/#/matematicas/tabla-4/practice')
        expect(page.locator('#topbar .stark-sync')).to_have_attribute('data-sync', 'offline')
        expect(page.locator('#stark-action')).to_contain_text('Siguiente')
        assert any(op['data'].get('entries', [{}])[0].get('id') == identifier for op in queue(page))
        # Service recovery after the persisted Retry-After window.
        context.add_init_script('Date.now = (() => { const now = Date.now; return () => now() + 8 * 3600000; })();')
        context.set_offline(False)
        page.reload()
        expect(page.locator('#topbar .stark-sync')).to_have_attribute('data-sync', 'pending', timeout=10000)
        # Keep the browser clock correct when the server validates exercise snapshots.
        page.locator('#topbar .stark-sync').click()
        page.get_by_role('button', name='Sincronizar ahora').click()
        wait_queue(page, lambda operations: not operations)
        result = page.request.get(base + '/api/progress?sync=1').json()
        assert sum(entry['id'] == identifier for entry in result['entries']) == 1
        context.close()


def test_inflight(playwright, base, _artifacts):
    options = dict(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'), args=['--no-sandbox'])
    with tempfile.TemporaryDirectory(prefix='h2o-crash-test-') as home:
        context = playwright.chromium.launch_persistent_context(home, **options)
        page = open_page(context, base, '/#/matematicas/tabla-5/practice')
        expect(page.locator('#topbar .stark-sync')).to_have_attribute('data-sync', 'synced')
        answer(page, 0)
        wait_queue(page, lambda operations: len(operations) == 1)
        first = queue(page)[0]['data']['entries'][0]['id']
        intercepted = []
        def lose_ack(route):
            if route.request.method != 'POST':
                route.continue_()
                return
            response = route.fetch()
            assert response.status == 200
            intercepted.append(response.json()['ack'])
            # Hold the reply while a new response is recorded on the same origin.
        context.route('**/api/progress*', lose_ack)
        page.locator('#topbar .stark-sync').click()
        page.get_by_role('button', name='Sincronizar ahora').click()
        for _ in range(40):
            if intercepted:
                break
            page.wait_for_timeout(100)
        assert intercepted
        other = open_page(context, base, '/#/matematicas/tabla-8/practice')
        answer(other, 0)
        wait_queue(other, lambda operations: len(operations) == 2)
        identifiers = {op['data']['entries'][0]['id'] for op in queue(other)}
        assert first in identifiers
        flag = f'--user-data-dir={home}'.encode()
        for process in Path('/proc').iterdir():
            if not process.name.isdigit():
                continue
            try:
                command = (process / 'cmdline').read_bytes().split(b'\0')
            except OSError:
                continue
            if flag in command and not any(arg.startswith(b'--type=') for arg in command):
                os.kill(int(process.name), signal.SIGKILL)
                break
        else:
            raise AssertionError('Could not identify the isolated Chromium process.')

        try:
            context.close()
        except Error:
            pass

        context = playwright.chromium.launch_persistent_context(home, **options)
        page = open_page(context, base, '/')
        assert {op['data']['entries'][0]['id'] for op in queue(page)} == identifiers
        page.locator('#topbar .stark-sync').click()
        page.get_by_role('button', name='Sincronizar ahora').click()
        wait_queue(page, lambda operations: not operations, timeout=15_000)
        entries = page.request.get(base + '/api/progress?sync=1').json()['entries']
        assert all(sum(entry['id'] == identifier for entry in entries) == 1 for identifier in identifiers)
        context.close()


def test_medal(playwright, base, _artifacts):
    browser = playwright.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'), args=['--no-sandbox'])
    context = browser.new_context()
    context.route('**/api/progress*', lambda route: route.fulfill(status=503, json={'error': 'Simulado'}))
    page = open_page(context, base, '/#/matematicas/tabla-3/practice')
    for round_index in range(2):
        for question in range(10):
            expect(page.locator('#stark-question')).to_have_text(f'{question + 1} de 10')
            expression = page.locator('#equation').inner_text()
            left, right = map(int, expression.split('×'))
            answer(page, left * right)
        if round_index == 0:
            page.locator('[data-action="restart"]').click()
    expect(page.get_by_text('¡Has ganado la medalla Inicial!')).to_be_visible()
    operations = queue(page)
    assert sum(len(op['data'].get('entries', [])) for op in operations) == 20
    assert sum(op['priority'] for op in operations) >= 2
    browser.close()


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--base', default='http://localhost:3200')
    cli.add_argument('--case', choices=['cached', 'tabs', 'outage', 'inflight', 'medal'], required=True)
    cli.add_argument('--artifacts', type=Path)
    args = cli.parse_args()
    assert urlparse(args.base).hostname in ['localhost', '127.0.0.1'], 'Use the isolated development server.'
    if args.artifacts:
        args.artifacts.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        {'cached': test_cached_recovery, 'tabs': test_future_write, 'outage': test_outage_and_restart, 'inflight': test_inflight, 'medal': test_medal}[args.case](pw, args.base, args.artifacts)
    print(f'{args.case}: OK')
