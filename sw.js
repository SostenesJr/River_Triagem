/* Service worker — Ficha da noite · RIVER
   Guarda os arquivos do app em cache para funcionar offline.

   Estratégia: cache-first. No install, baixa e guarda a lista ARQUIVOS.
   Depois, toda requisição é servida do cache; se não estiver lá, vai à
   rede e guarda. Ao trocar CACHE (mudar a versão), os caches antigos
   são apagados no activate.

   COMO ATUALIZAR O APP: suba os arquivos novos e incremente o número
   em CACHE (ex.: v1 -> v2). O celular pega a versão nova no próximo
   acesso com internet. */
const CACHE = "ficha-river-v5";
const ARQUIVOS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", ev => {
  ev.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", ev => {
  ev.waitUntil(
    caches.keys()
      .then(nomes => Promise.all(nomes.filter(n => n !== CACHE).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", ev => {
  if (ev.request.method !== "GET") return;
  ev.respondWith(
    caches.match(ev.request).then(resp => {
      if (resp) return resp;
      return fetch(ev.request).then(net => {
        /* guarda cópia do que buscou, para funcionar offline depois */
        const copia = net.clone();
        caches.open(CACHE).then(c => c.put(ev.request, copia)).catch(() => {});
        return net;
      }).catch(() => resp); /* offline e sem cache: devolve o que tiver */
    })
  );
});
