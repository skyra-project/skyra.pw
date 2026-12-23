// The previous website registered a service worker at this address, and browsers that visited it keep serving its cached
// pages until this file replaces it. It clears those caches, unregisters itself, and reloads the open tabs.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
	event.waitUntil(
		(async () => {
			for (const key of await caches.keys()) await caches.delete(key);
			await self.registration.unregister();
			for (const client of await self.clients.matchAll({ type: 'window' })) client.navigate(client.url);
		})()
	);
});
