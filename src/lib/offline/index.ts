// Only the registration is exported: the cache rules belong to the service
// worker's own bundle, so the app never ships them.
export { registerServiceWorker, SERVICE_WORKER_URL } from './registerServiceWorker';
// Settings › Clear Cache: only the cache prefix comes along from the rules.
export { clearDownloads, downloadCaches, formatBytes, storageUsed } from './clearCache';
