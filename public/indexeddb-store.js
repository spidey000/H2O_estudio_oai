const VERSION = 1;
const stores = ['queue', 'confirmed', 'device', 'meta'];

export function openSyncStore(name = 'h2o-progress') {
  return new Promise((resolve, reject) => {
    const opening = indexedDB.open(name, VERSION);
    opening.onupgradeneeded = event => {
      if (event.oldVersion < 1) {
        for (const store of stores) opening.result.createObjectStore(store);
      }
    };
    opening.onerror = () => reject(opening.error);
    opening.onblocked = () => reject(new Error('Cierra otras pestañas para actualizar el guardado.'));
    opening.onsuccess = () => {
      const db = opening.result;
      db.onversionchange = () => db.close();
      resolve({
        read: (names, work) => transaction(db, names, 'readonly', work),
        write: (names, work) => transaction(db, names, 'readwrite', work),
        close: () => db.close()
      });
    };
  });
}

function transaction(db, names, mode, work) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(names, mode, mode === 'readwrite' ? { durability: 'strict' } : {});
    const tables = Object.fromEntries(names.map(name => [name, tx.objectStore(name)]));
    let result;
    tx.oncomplete = () => resolve(result);
    tx.onabort = () => reject(tx.error ?? new Error('Cambios locales no confirmados'));
    try {
      result = work(tables);
    } catch (error) {
      tx.abort();
      reject(error);
    }
  });
}
