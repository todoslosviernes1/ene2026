let newWorker;

// 1. Registro del Service Worker y detección de actualizaciones
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').then((reg) => {
    reg.addEventListener('updatefound', () => {
      newWorker = reg.installing;
      newWorker.addEventListener('statechange', () => {
        // Si el nuevo SW está instalado y ya había uno previo, hay actualización
        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
          document.getElementById('update-banner').style.display = 'block';
        }
      });
    });
  });

  // Recarga la página cuando el nuevo Service Worker toma el control
  let refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!refreshing) {
      window.location.reload();
      refreshing = true;
    }
  });
}

// Botón para aplicar la actualización
document.getElementById('btn-update').addEventListener('click', () => {
  if (newWorker) {
    newWorker.postMessage({ type: 'SKIP_WAITING' });
  }
});

// 2. Gestión de Notificaciones
document.getElementById('btn-notify').addEventListener('click', async () => {
  if (!('Notification' in window)) {
    alert('Este navegador no soporta notificaciones.');
    return;
  }

  const permission = await Notification.requestPermission();
  
  if (permission === 'granted') {
    // Usamos el Service Worker para mostrar la notificación (funciona mejor en móviles)
    const reg = await navigator.serviceWorker.ready;
    reg.showNotification('¡Notificación de Prueba!', {
      body: 'Tu PWA funciona correctamente incluso sin conexión.',
      icon: "data:image/svg+xml,%3Csvg xmlns='http://w3.org' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='40' fill='%2300d4ff'/%3E%3C/svg%3E",
      vibrate: [200, 100, 200]
    });
  } else {
    alert('Permiso de notificaciones denegado.');
  }
});

// 3. Indicador visual de estado Online / Offline
function updateOnlineStatus() {
  const statusEl = document.getElementById('network-status');
  if (navigator.onLine) {
    statusEl.textContent = 'Estado: Conectado (En línea)';
    statusEl.style.color = '#00ff88';
  } else {
    statusEl.textContent = 'Estado: Sin conexión (Modo Offline activo)';
    statusEl.style.color = '#ff9800';
  }
}

window.addEventListener('online', updateOnlineStatus);
window.addEventListener('offline', updateOnlineStatus);
updateOnlineStatus();