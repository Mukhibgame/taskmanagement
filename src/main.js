import './style.css'
import './shim.js'
import './app.js'

// Pemasangan sebagai aplikasi (PWA)
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); window.__bip = e })
window.addEventListener('appinstalled', () => { window.__bip = null })
if ('serviceWorker' in navigator && import.meta.env.PROD) window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}))
