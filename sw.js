const VERSION = "caisse-v1";
const FICHIERS = [
  "./",
  "./index.html",
  "./theme.css",
  "./base.js",
  "./verrou.js",
  "./stock.js",
  "./ventes.js",
  "./mois.js",
  "./sauvegarde.js",
  "./graphique.js",
  "./reglages.js",
  "./pwa.js",
  "./essai.js",
  "./securite.js",
  "./cloture.js",
  "./cloture.js",
  "./audit.js",
  "./journalecran.js",
  "./silence.js",
  "./licence.js",
  "./ecranverrou.js",
  "./illustration.png",
  "./whatsapp.js",
  "./mouvements.js",
  "./historique.js",
  "./mouvements.js",
  "./historique.js",
  "./panier.js",
  "./recus.js",
  "./depenses.js",
  "./sauvegarde2.js",
  "./cloud.js",
  "./compte.js",
  "./cloud.js",
  "./compte.js",
  "./manifest.json",
  "./icone-192.png",
  "./icone-512.png"
];

self.addEventListener("install", function (evenement) {
  evenement.waitUntil(
    caches.open(VERSION).then(function (cache) {
      return Promise.all(FICHIERS.map(function (fichier) {
        return cache.add(fichier).catch(function () {});
      }));
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (evenement) {
  evenement.waitUntil(
    caches.keys().then(function (noms) {
      return Promise.all(noms.filter(function (nom) {
        return nom !== VERSION;
      }).map(function (nom) {
        return caches.delete(nom);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

function reseauAvecDelai(requete, ms) {
  return new Promise(function (resolve, reject) {
    const minuteur = setTimeout(reject, ms);
    fetch(requete).then(function (reponse) {
      clearTimeout(minuteur);
      resolve(reponse);
    }, function (erreur) {
      clearTimeout(minuteur);
      reject(erreur);
    });
  });
}

self.addEventListener("fetch", function (evenement) {
  const requete = evenement.request;
  if (requete.method !== "GET") return;
  const url = new URL(requete.url);
  if (url.origin !== self.location.origin && url.href.indexOf("https://www.gstatic.com/firebasejs/") !== 0) return;

  evenement.respondWith(
    reseauAvecDelai(requete, 4000).then(function (reponse) {
      if (reponse.ok) {
        const copie = reponse.clone();
        caches.open(VERSION).then(function (cache) { cache.put(requete, copie); });
      }
      return reponse;
    }).catch(function () {
      return caches.match(requete).then(function (enCache) {
        return enCache || caches.match("./index.html");
      });
    })
  );
});

// fin de sw.js
