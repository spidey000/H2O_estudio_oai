export function reactor(emblem = false) {
  return `<svg class="${emblem ? 'stark-emblem' : 'stark-reactor'}" viewBox="0 0 200 200" fill="none" aria-hidden="true">
    <g stroke="currentColor">
      <circle cx="100" cy="100" r="95" opacity=".24"/>
      <circle cx="100" cy="100" r="84" stroke-width="${emblem ? 15 : 5}" stroke-dasharray="53 13" opacity=".9"/>
      <circle cx="100" cy="100" r="69" opacity=".6"/>
      <circle cx="100" cy="100" r="57" opacity=".8"/>
      <circle cx="100" cy="100" r="97" stroke-width="2" stroke-dasharray="1 9" opacity=".6"/>
      <path d="M100 18v22m0 120v22M18 100h22m120 0h22M42 42l15 15m86 86 15 15m0-116-15 15m-86 86-15 15" opacity=".63"/>
      <path d="M100 151 52 68h96z" stroke-width="${emblem ? 5 : 2}" opacity=".95"/>
      <path d="M100 138 64 76h72z" stroke-width="1.5" opacity=".7"/>
    </g>
    <path d="M100 122 78 84h44z" fill="currentColor" opacity="${emblem ? .85 : .22}"/>
  </svg>`;
}

export function renderStarkHeader({ menuOpen, syncState, syncLabel, breadcrumbs, reviewing }, icon) {
  return `<div class="stark-header-inner">
    <button class="stark-control mobile-only" type="button" id="open-menu" aria-label="Abrir menú" aria-expanded="${menuOpen}" aria-controls="sidebar">${icon('menu', 23)}</button>
    <div class="stark-identity">${reactor(true)}<span>Hugo</span></div>
    <nav class="stark-breadcrumbs" aria-label="Ubicación">${breadcrumbs}</nav>
    ${reviewing ? `<button class="stark-control stark-sync review-indicator" type="button" data-action="settings" aria-haspopup="dialog" aria-label="Modo administrador activo. Abrir ajustes">${icon('target', 17)}<span>Administrador</span></button>` : `<button class="stark-control stark-sync" type="button" data-action="profile" data-sync="${syncState}" title="Estado del guardado" aria-haspopup="dialog">
      ${icon('cloud', 19)}<span data-sync-label="banner" aria-live="polite">${syncLabel}</span>
    </button>`}
    <button class="stark-control" type="button" data-action="settings" aria-label="Ajustes" aria-haspopup="dialog">${icon('gear', 22)}</button>
  </div>`;
}
export function escapeText(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
