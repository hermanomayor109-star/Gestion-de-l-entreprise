let operations = JSON.parse(localStorage.getItem("operations1")) || [];
let photoAudit = null;
let dernierMouvementVu = 0;

function sauvegarderOperations() {
  if (operations.length > 3000) operations = operations.slice(operations.length - 3000);
  localStorage.setItem("operations1", JSON.stringify(operations));
}

function chefPresent() {
  return typeof autorisationActive === "function" && autorisationActive();
}

function protectionActive() {
  return typeof chefCodeDefini === "function" && chefCodeDefini();
}

function noterOperation(type, texte, sensible) {
  operations.push({
    id: Date.now() + operations.length,
    quand: Date.now(),
    type: type,
    texte: texte,
    sensible: !!sensible,
    chef: chefPresent(),
    protegee: protectionActive()
  });
}

function numeroAffiche(n) {
  return String(n).padStart(4, "0");
}

function dernierIdMouvement() {
  let max = 0;
  if (typeof mouvements !== "undefined") {
    mouvements.forEach(function (m) { if (m.id > max) max = m.id; });
  }
  return max;
}

function prendrePhoto() {
  const p = { ventes: {}, produits: {}, depenses: {}, clients: {}, reglements: {}, fournisseurs: {} };
  ventes.forEach(function (v) { p.ventes[v.id] = v; });
  produits.forEach(function (x) { p.produits[x.id] = { nom: x.nom, prix: x.prix, achat: x.achat }; });
  if (typeof depenses !== "undefined") {
    depenses.forEach(function (d) { p.depenses[d.id] = d; });
  }
  if (typeof clients !== "undefined") {
    clients.forEach(function (c) { p.clients[c.id] = { nom: c.nom, tel: c.tel || "" }; });
  }
  if (typeof reglements !== "undefined") {
    reglements.forEach(function (r) { p.reglements[r.id] = r; });
  }
  if (typeof fournisseurs !== "undefined") {
    fournisseurs.forEach(function (f) {
      p.fournisseurs[f.id] = { nom: f.nom, montant: f.montant, nb: f.paiements.length };
    });
  }
  return p;
}

function nouveaux(avant, apres) {
  return Object.keys(apres).filter(function (id) { return !avant[id]; });
}

function disparus(avant, apres) {
  return Object.keys(avant).filter(function (id) { return !apres[id]; });
}

function grouperLignes(ids, source) {
  const groupes = [];
  const index = {};
  ids.forEach(function (id) {
    const v = source[id];
    const cle = typeof v.recu === "number" ? "r" + v.recu : "l" + v.id;
    if (index[cle] === undefined) {
      index[cle] = groupes.length;
      groupes.push({ recu: v.recu, lignes: [] });
    }
    groupes[index[cle]].lignes.push(v);
  });
  return groupes;
}

function resumeVente(g) {
  let total = 0;
  g.lignes.forEach(function (v) { total = total + montantDe(v); });
  const premiere = g.lignes[0];
  const numero = typeof g.recu === "number" ? "Reçu N° " + numeroAffiche(g.recu) : "Vente";
  let texte = numero + " · " + fc(total) + " · " + premiere.paiement + " · " +
    g.lignes.map(function (v) { return v.nom + " ×" + v.quantite; }).join(", ");
  if (typeof clients !== "undefined" && typeof premiere.clientId === "number") {
    const c = clients.find(function (x) { return x.id === premiere.clientId; });
    if (c) texte = texte + " · Client : " + c.nom;
  }
  return texte;
}

function nomClient(id) {
  if (typeof clients === "undefined") return "client";
  const c = clients.find(function (x) { return x.id === id; });
  return c ? c.nom : "client supprimé";
}

function auditer() {
  const avant = photoAudit;
  const apres = prendrePhoto();
  const nb = operations.length;

  const ajoutVentes = nouveaux(avant.ventes, apres.ventes);
  const retraitVentes = disparus(avant.ventes, apres.ventes);
  if (ajoutVentes.length + retraitVentes.length > 25) {
    noterOperation("massif", "Changement important : " + ajoutVentes.length +
      " ligne(s) de vente ajoutée(s), " + retraitVentes.length +
      " retirée(s) (restauration ou effacement)", true);
  } else {
    grouperLignes(ajoutVentes, apres.ventes).forEach(function (g) {
      noterOperation("vente", "Vente · " + resumeVente(g), false);
    });
    grouperLignes(retraitVentes, avant.ventes).forEach(function (g) {
      noterOperation("vente-retiree", "Vente retirée · " + resumeVente(g), true);
    });
  }

  nouveaux(avant.produits, apres.produits).forEach(function (id) {
    const p = apres.produits[id];
    noterOperation("produit", "Produit ajouté · " + p.nom + " · vente " + fc(p.prix), false);
  });
  disparus(avant.produits, apres.produits).forEach(function (id) {
    noterOperation("produit", "Produit supprimé · " + avant.produits[id].nom, true);
  });
  Object.keys(apres.produits).forEach(function (id) {
    const a = avant.produits[id];
    const b = apres.produits[id];
    if (!a) return;
    if (a.prix !== b.prix) {
      noterOperation("prix", "Prix de vente modifié · " + b.nom + " : " + fc(a.prix) + " → " + fc(b.prix), true);
    }
    if (a.achat !== b.achat) {
      noterOperation("prix", "Prix d'achat modifié · " + b.nom + " : " +
        (typeof a.achat === "number" ? fc(a.achat) : "—") + " → " +
        (typeof b.achat === "number" ? fc(b.achat) : "—"), true);
    }
  });

  if (typeof mouvements !== "undefined") {
    mouvements.forEach(function (m) {
      if (m.id <= dernierMouvementVu) return;
      if (m.type === "entree") {
        noterOperation("stock", "Stock ajouté · " + m.nom + " +" + m.quantite +
          " (stock : " + m.stockApres + ")" + (m.note ? " · " + m.note : ""), false);
      }
      if (m.type === "sortie") {
        noterOperation("stock", "Stock retiré · " + m.nom + " " + m.quantite +
          " (stock : " + m.stockApres + ")" + (m.note ? " · " + m.note : ""), true);
      }
    });
    dernierMouvementVu = dernierIdMouvement();
  }

  nouveaux(avant.depenses, apres.depenses).forEach(function (id) {
    const d = apres.depenses[id];
    noterOperation("depense", "Dépense ajoutée · " + d.categorie + " · " + fc(d.montant) +
      (d.libelle ? " · " + d.libelle : ""), false);
  });
  disparus(avant.depenses, apres.depenses).forEach(function (id) {
    const d = avant.depenses[id];
    noterOperation("depense", "Dépense supprimée · " + d.categorie + " · " + fc(d.montant), true);
  });

  nouveaux(avant.clients, apres.clients).forEach(function (id) {
    noterOperation("client", "Client ajouté · " + apres.clients[id].nom, false);
  });
  disparus(avant.clients, apres.clients).forEach(function (id) {
    noterOperation("client", "Client supprimé · " + avant.clients[id].nom, true);
  });
  Object.keys(apres.clients).forEach(function (id) {
    const a = avant.clients[id];
    const b = apres.clients[id];
    if (a && (a.nom !== b.nom || a.tel !== b.tel)) {
      noterOperation("client", "Client modifié · " + a.nom + " → " + b.nom, false);
    }
  });

  nouveaux(avant.reglements, apres.reglements).forEach(function (id) {
    const r = apres.reglements[id];
    noterOperation("paiement", "Paiement client reçu · " + nomClient(r.clientId) + " · " + fc(r.montant), false);
  });
  disparus(avant.reglements, apres.reglements).forEach(function (id) {
    const r = avant.reglements[id];
    noterOperation("paiement", "Paiement client supprimé · " + nomClient(r.clientId) + " · " + fc(r.montant), true);
  });

  nouveaux(avant.fournisseurs, apres.fournisseurs).forEach(function (id) {
    const f = apres.fournisseurs[id];
    noterOperation("fournisseur", "Dette fournisseur ajoutée · " + f.nom + " · " + fc(f.montant), false);
  });
  disparus(avant.fournisseurs, apres.fournisseurs).forEach(function (id) {
    noterOperation("fournisseur", "Dette fournisseur supprimée · " + avant.fournisseurs[id].nom, true);
  });
  Object.keys(apres.fournisseurs).forEach(function (id) {
    const a = avant.fournisseurs[id];
    const b = apres.fournisseurs[id];
    if (a && b.nb > a.nb) {
      noterOperation("fournisseur", "Paiement fournisseur enregistré · " + b.nom, false);
    }
  });

  photoAudit = apres;
  if (operations.length !== nb) sauvegarderOperations();
}

function auditerSansRisque() {
  try {
    auditer();
  } catch (erreur) {
    console.log("Audit impossible", erreur);
    photoAudit = prendrePhoto();
  }
}

const afficherAvantAudit = afficher;
afficher = function () {
  afficherAvantAudit();
  auditerSansRisque();
};

const changerTauxAvantAudit = changerTaux;
changerTaux = function () {
  const ancien = taux;
  changerTauxAvantAudit();
  if (taux !== ancien) {
    noterOperation("reglage", "Taux de change modifié : " + ancien + " → " + taux + " FC", true);
    sauvegarderOperations();
  }
};

const verifierCodeAvantAudit = verifierCode;
verifierCode = function (code) {
  const ok = verifierCodeAvantAudit(code);
  if (!ok && modeVerrou === "saisie") {
    noterOperation("securite", "Code d'ouverture incorrect", true);
    sauvegarderOperations();
  }
  return ok;
};

const deverrouillerAvantAudit = deverrouiller;
deverrouiller = function () {
  const enModification = enChangement;
  deverrouillerAvantAudit();
  if (!enModification) {
    noterOperation("securite", "Application ouverte (code correct)", false);
    sauvegarderOperations();
  }
};

if (typeof journaliser === "function") {
  const journaliserAvantAudit = journaliser;
  journaliser = function (action, resultat) {
    journaliserAvantAudit(action, resultat);
    noterOperation("autorisation", "Chef · " + action + " · " + resultat,
      /refus|incorrect/.test(resultat));
    sauvegarderOperations();
  };
}

photoAudit = prendrePhoto();
dernierMouvementVu = dernierIdMouvement();
if (operations.length === 0) {
  noterOperation("securite", "Journal des opérations démarré", false);
  sauvegarderOperations();
}

// fin de audit.js
