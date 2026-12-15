let mouvements = JSON.parse(localStorage.getItem("mouvements1")) || [];
let notesMouvement = {};
let etatStock = {};
let etatVentes = {};

function arrondiQ(n) {
  return Math.round(n * 1000) / 1000;
}

function sauvegarderMouvements() {
  if (mouvements.length > 2000) {
    mouvements = mouvements.slice(mouvements.length - 2000);
  }
  localStorage.setItem("mouvements1", JSON.stringify(mouvements));
}

function photographier() {
  etatStock = {};
  produits.forEach(function (p) {
    etatStock[p.id] = { nom: p.nom, stock: p.stock };
  });
  etatVentes = {};
  ventes.forEach(function (v) {
    etatVentes[v.id] = { produitId: v.produitId, quantite: v.quantite };
  });
}

function ajouterMouvement(produitId, nom, type, quantite, stockApres, note) {
  mouvements.push({
    id: Date.now() + mouvements.length,
    date: aujourdhui(),
    heure: heureActuelle(),
    produitId: produitId,
    nom: nom,
    type: type,
    quantite: quantite,
    stockApres: stockApres,
    note: note || ""
  });
}

function enregistrerMouvements() {
  const ajoutees = {};
  const retirees = {};
  const presentes = {};

  ventes.forEach(function (v) {
    presentes[v.id] = true;
    if (!etatVentes[v.id]) {
      ajoutees[v.produitId] = (ajoutees[v.produitId] || 0) + v.quantite;
    }
  });
  Object.keys(etatVentes).forEach(function (id) {
    if (!presentes[id]) {
      const e = etatVentes[id];
      retirees[e.produitId] = (retirees[e.produitId] || 0) + e.quantite;
    }
  });

  const connus = {};
  produits.forEach(function (p) {
    connus[p.id] = true;
    const avant = etatStock[p.id];
    if (!avant) {
      if (p.stock > 0) {
        ajouterMouvement(p.id, p.nom, "initial", p.stock, p.stock, "Nouveau produit");
      }
      return;
    }
    const a = arrondiQ(ajoutees[p.id] || 0);
    let r = arrondiQ(retirees[p.id] || 0);
    let reste = arrondiQ(p.stock - avant.stock + a - r);
    if (r > 0 && reste === -r) {
      r = 0;
      reste = 0;
    }
    let s = avant.stock;
    if (a > 0) {
      s = arrondiQ(s - a);
      ajouterMouvement(p.id, p.nom, "vente", -a, s, "");
    }
    if (r > 0) {
      s = arrondiQ(s + r);
      ajouterMouvement(p.id, p.nom, "annulation", r, s, "Vente annulée");
    }
    if (reste > 0) {
      s = arrondiQ(s + reste);
      ajouterMouvement(p.id, p.nom, "entree", reste, s, notesMouvement[p.id] || "Réapprovisionnement");
    }
    if (reste < 0) {
      s = arrondiQ(s + reste);
      ajouterMouvement(p.id, p.nom, "sortie", reste, s, notesMouvement[p.id] || "Correction");
    }
  });

  Object.keys(etatStock).forEach(function (id) {
    if (!connus[id] && etatStock[id].stock > 0) {
      ajouterMouvement(Number(id), etatStock[id].nom, "sortie", -etatStock[id].stock, 0, "Produit supprimé");
    }
  });

  notesMouvement = {};
  sauvegarderMouvements();
  photographier();
}

function sortieStock(id) {
  const p = produits.find(function (x) { return x.id === id; });
  if (!p) return;
  const q = Number(prompt("Quelle quantité sortir du stock de " + p.nom + " ?"));
  if (!q || q <= 0) return;
  if (q > p.stock) {
    alert("Il ne reste que " + p.stock + " en stock.");
    return;
  }
  const motif = prompt("Motif de la sortie (casse, perte, usage personnel, correction...) :", "Casse / perte");
  if (motif === null) return;
  p.stock = arrondiQ(p.stock - q);
  notesMouvement[p.id] = motif.trim() || "Sortie";
  sauvegarder();
  afficher();
  remplirPrix();
}

function ajouterBoutonsSortie() {
  const lignes = document.querySelectorAll("#listeStock li");
  if (lignes.length !== produits.length) return;
  lignes.forEach(function (li, i) {
    const actions = li.querySelector(".actions");
    if (!actions || actions.children.length < 3) return;
    const p = produits[i];
    const b = document.createElement("button");
    b.textContent = "−";
    b.className = "gris";
    b.onclick = function () { sortieStock(p.id); };
    actions.insertBefore(b, actions.children[2]);
  });
}

const sauvegarderAvantMouvements = sauvegarder;
sauvegarder = function () {
  sauvegarderAvantMouvements();
  enregistrerMouvements();
};

const afficherStockAvantSortie = afficherStock;
afficherStock = function () {
  afficherStockAvantSortie();
  ajouterBoutonsSortie();
};

photographier();
afficher();

// fin de mouvements.js
