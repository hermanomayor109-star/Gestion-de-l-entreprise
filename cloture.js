let cloturesListe = JSON.parse(localStorage.getItem("clotures1")) || [];

function nr(n) {
  return typeof numeroRecu === "function" ? numeroRecu(n) : String(n).padStart(4, "0");
}

function dateHeureC(ms) {
  const d = new Date(ms);
  return String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") +
    "/" + d.getFullYear() + " " + String(d.getHours()).padStart(2, "0") + ":" +
    String(d.getMinutes()).padStart(2, "0");
}

function signe(n) {
  return (n > 0 ? "+" : "") + fc(n);
}

function nombreSaisi(texte) {
  return Number(String(texte).replace(/\s/g, "").replace(",", "."));
}

function btnC(texte, classe, action) {
  const b = document.createElement("button");
  b.textContent = texte;
  b.className = classe;
  b.onclick = action;
  return b;
}

function debutCloture() {
  const d = Number(localStorage.getItem("derniereCloture")) || 0;
  if (d > 0) return d;
  const jour = new Date();
  jour.setHours(0, 0, 0, 0);
  return jour.getTime();
}

function donneesCloture() {
  const debut = debutCloture();
  const lignes = ventes.filter(function (v) { return v.id > debut; });

  const groupes = [];
  const index = {};
  lignes.forEach(function (v) {
    const cle = typeof v.recu === "number" ? "r" + v.recu : "l" + v.id;
    if (index[cle] === undefined) {
      index[cle] = groupes.length;
      groupes.push({ recu: v.recu, lignes: [] });
    }
    groupes[index[cle]].lignes.push(v);
  });

  const parPaiement = {};
  let total = 0;
  groupes.forEach(function (g) {
    let sous = 0;
    g.lignes.forEach(function (v) { sous = sous + montantDe(v); });
    g.total = sous;
    g.paiement = g.lignes[0].paiement;
    g.heure = g.lignes[0].heure;
    total = total + sous;
    parPaiement[g.paiement] = (parPaiement[g.paiement] || 0) + sous;
  });

  let paiementsClients = 0;
  let paiementsEspeces = 0;
  if (typeof reglements !== "undefined") {
    reglements.forEach(function (r) {
      if (r.id > debut) {
        paiementsClients = paiementsClients + r.montant;
        if (r.mode === "Espèces") paiementsEspeces = paiementsEspeces + r.montant;
      }
    });
  }

  let depensesTotal = 0;
  if (typeof depenses !== "undefined") {
    depenses.forEach(function (d) {
      if (d.id > debut) depensesTotal = depensesTotal + d.montant;
    });
  }

  const numeros = groupes.filter(function (g) {
    return typeof g.recu === "number";
  }).map(function (g) { return g.recu; }).sort(function (a, b) { return a - b; });

  const manquants = [];
  if (numeros.length > 0) {
    const presents = {};
    ventes.forEach(function (v) {
      if (typeof v.recu === "number") presents[v.recu] = true;
    });
    for (let n = numeros[0]; n <= numeros[numeros.length - 1]; n++) {
      if (!presents[n]) manquants.push(n);
    }
  }

  const alertes = typeof operations !== "undefined"
    ? operations.filter(function (o) { return o.sensible && o.quand > debut; })
    : [];

  const fond = Number(localStorage.getItem("fondCaisse")) || 0;
  const especesVentes = parPaiement["Espèces"] || 0;
  const attendu = fond + especesVentes + paiementsEspeces - depensesTotal;

  return {
    debut: debut, groupes: groupes, parPaiement: parPaiement, total: total,
    paiementsClients: paiementsClients, paiementsEspeces: paiementsEspeces,
    depensesTotal: depensesTotal, numeros: numeros, manquants: manquants,
    alertes: alertes, fond: fond, especesVentes: especesVentes, attendu: attendu
  };
}

function texteCloture(d, compte) {
  const nom = localStorage.getItem("nomCommerce") || "Ma caisse";
  let t = nom + "\nCLÔTURE DE CAISSE\n" + dateHeureC(Date.now()) +
    "\nDepuis le " + dateHeureC(d.debut) + "\n--------------------------\n";

  if (d.numeros.length > 0) {
    t = t + "Reçus : " + nr(d.numeros[0]) + " à " + nr(d.numeros[d.numeros.length - 1]) +
      " (" + d.numeros.length + ")\n";
    t = t + "Numéros manquants : " +
      (d.manquants.length === 0 ? "aucun" : d.manquants.map(nr).join(", ")) + "\n";
    t = t + "--------------------------\n";
  }

  d.groupes.forEach(function (g) {
    if (d.groupes.length <= 25) {
      t = t + (typeof g.recu === "number" ? "Reçu " + nr(g.recu) : "Vente") +
        " · " + g.heure + " · " + g.paiement + "\n";
      g.lignes.forEach(function (v) {
        t = t + "  " + v.nom + " x" + v.quantite + " = " + fc(montantDe(v)) + "\n";
      });
    } else {
      t = t + (typeof g.recu === "number" ? nr(g.recu) : "----") + " · " + g.heure +
        " · " + g.paiement + " · " + fc(g.total) + "\n";
    }
  });

  t = t + "--------------------------\nVentes : " + d.groupes.length + "\n";
  Object.keys(d.parPaiement).forEach(function (k) {
    t = t + k + " : " + fc(d.parPaiement[k]) + "\n";
  });
  t = t + "TOTAL VENTES : " + fc(d.total) + " (≈ " + usd(d.total) + ")\n";
  if (d.paiementsClients > 0) {
    t = t + "Paiements clients reçus : " + fc(d.paiementsClients) +
      " (espèces : " + fc(d.paiementsEspeces) + ")\n";
  }
  if (d.depensesTotal > 0) {
    t = t + "Dépenses : " + fc(d.depensesTotal) + " (supposées payées en espèces)\n";
  }

  t = t + "--------------------------\nCAISSE EN ESPÈCES\n";
  t = t + "Fond de début : " + fc(d.fond) + "\n";
  t = t + "+ Ventes en espèces : " + fc(d.especesVentes) + "\n";
  t = t + "+ Paiements clients : " + fc(d.paiementsEspeces) + "\n";
  t = t + "- Dépenses : " + fc(d.depensesTotal) + "\n";
  t = t + "= Attendu : " + fc(d.attendu) + "\n";
  if (compte === null) {
    t = t + "Compté : non contrôlé\n";
  } else {
    const ecart = compte - d.attendu;
    t = t + "Compté : " + fc(compte) + "\n";
    t = t + "Écart : " + (ecart === 0 ? "0 FC ✔" : "⚠ " + signe(ecart)) + "\n";
  }

  t = t + "--------------------------\nAlertes depuis la dernière clôture : " +
    (d.alertes.length === 0 ? "aucune" : d.alertes.length) + "\n";
  d.alertes.slice(-10).forEach(function (o) {
    t = t + "- " + dateHeureC(o.quand) + " " + o.texte + "\n";
  });
  if (d.alertes.length > 10) t = t + "... et " + (d.alertes.length - 10) + " autre(s)\n";
  t = t + "Taux : 1 $ = " + taux + " FC";
  return t;
}

function envoyerAuChef(texte) {
  const adresse = typeof adresseWhatsApp === "function"
    ? adresseWhatsApp(texte)
    : "https://wa.me/?text=" + encodeURIComponent(texte);
  window.open(adresse, "_blank");
}

function afficherTexteCloture(texte, actions) {
  fermerRecu();
  const fond = document.createElement("div");
  fond.id = "recuOverlay";
  const boite = document.createElement("div");
  boite.className = "carte recu-boite";
  const pre = document.createElement("pre");
  pre.id = "recuTexte";
  pre.textContent = texte;
  boite.appendChild(pre);
  actions.forEach(function (a) {
    boite.appendChild(btnC(a[0], a[1], a[2]));
  });
  fond.appendChild(boite);
  document.body.appendChild(fond);
}

function actionsCommunes(texte) {
  return [
    ["Imprimer / enregistrer en PDF", "gros espace", function () { window.print(); }],
    ["Copier le texte", "gros gris espace", function () {
      navigator.clipboard.writeText(texte).then(function () {
        alert("Rapport copié.");
      }).catch(function () {
        alert("Copie impossible sur ce téléphone.");
      });
    }],
    ["Fermer", "gros gris espace", fermerRecu]
  ];
}

function validerCloture(d, compte, texte) {
  const maintenant = Date.now();
  const ecart = compte === null ? null : compte - d.attendu;
  cloturesListe.push({
    id: maintenant, quand: maintenant, texte: texte,
    total: d.total, nb: d.groupes.length, ecart: ecart
  });
  cloturesListe = cloturesListe.slice(-30);
  localStorage.setItem("clotures1", JSON.stringify(cloturesListe));
  localStorage.setItem("derniereCloture", String(maintenant));
  localStorage.setItem("fondCaisse", String(compte === null ? d.attendu : compte));

  if (typeof noterOperation === "function") {
    noterOperation("securite", "Clôture de caisse · " + d.groupes.length + " vente(s) · " +
      fc(d.total) + (ecart === null ? "" : " · écart " + signe(ecart)), ecart !== null && ecart !== 0);
    sauvegarderOperations();
  }
  envoyerAuChef(texte);
  fermerRecu();
  afficherClotures();
}

function lancerCloture() {
  if (localStorage.getItem("fondCaisse") === null) {
    const reponseFond = prompt(
      "Première clôture : combien d'espèces y avait-il dans la caisse au début (FC) ? Écris 0 si tu ne sais pas.", "0");
    if (reponseFond === null) return;
    const fondSaisi = nombreSaisi(reponseFond);
    localStorage.setItem("fondCaisse", String(fondSaisi >= 0 ? fondSaisi : 0));
  }

  const d = donneesCloture();
  if (d.groupes.length === 0 && d.paiementsClients === 0 && d.depensesTotal === 0) {
    alert("Aucun mouvement depuis la dernière clôture.");
    return;
  }

  const reponse = prompt(
    "Compte les espèces dans la caisse. Combien y en a-t-il (FC) ? Laisse vide pour ne pas contrôler.", "");
  if (reponse === null) return;
  let compte = null;
  if (reponse.trim() !== "") {
    compte = nombreSaisi(reponse);
    if (isNaN(compte) || compte < 0) {
      alert("Montant invalide.");
      return;
    }
  }

  const texte = texteCloture(d, compte);
  afficherTexteCloture(texte, [
    ["Clôturer et envoyer au chef (WhatsApp)", "gros wa espace", function () {
      validerCloture(d, compte, texte);
    }]
  ].concat(actionsCommunes(texte)));
}

function afficherClotures() {
  const carte = document.getElementById("carteClotures");
  if (!carte) return;
  const liste = document.getElementById("listeClotures");
  liste.innerHTML = "";
  carte.style.display = cloturesListe.length === 0 ? "none" : "block";

  cloturesListe.slice().reverse().slice(0, 10).forEach(function (c) {
    const li = document.createElement("li");
    const gauche = document.createElement("div");
    gauche.className = "gauche";
    const titre = document.createElement("div");
    titre.className = "titre";
    titre.textContent = dateHeureC(c.quand) + " · " + fc(c.total);
    const detail = document.createElement("div");
    detail.className = "detail";
    let texte = c.nb + " vente(s)";
    if (c.ecart === null) {
      texte = texte + " · caisse non contrôlée";
    } else if (c.ecart === 0) {
      texte = texte + " · caisse juste ✔";
    } else {
      texte = texte + " · ⚠ écart " + signe(c.ecart);
      detail.className = "detail alerte";
    }
    detail.textContent = texte;
    gauche.appendChild(titre);
    gauche.appendChild(detail);
    li.appendChild(gauche);
    li.appendChild(btnC("Voir", "gris", function () {
      afficherTexteCloture(c.texte, [
        ["Renvoyer au chef (WhatsApp)", "gros wa espace", function () { envoyerAuChef(c.texte); }]
      ].concat(actionsCommunes(c.texte)));
    }));
    liste.appendChild(li);
  });
}

function creerInterfaceCloture() {
  const cible = document.getElementById("liste").parentNode;
  let rapport = null;
  document.querySelectorAll("#page-caisse button").forEach(function (b) {
    if (b.textContent === "Envoyer le rapport sur WhatsApp") rapport = b;
  });
  const bouton = btnC("🔒 Clôturer la caisse et envoyer au chef", "gros espace", lancerCloture);
  if (rapport) {
    rapport.parentNode.insertBefore(bouton, rapport);
  } else {
    cible.appendChild(bouton);
  }

  const carte = document.createElement("div");
  carte.className = "carte";
  carte.id = "carteClotures";
  carte.style.display = "none";
  const titre = document.createElement("h2");
  titre.textContent = "Clôtures de caisse";
  const liste = document.createElement("ul");
  liste.id = "listeClotures";
  carte.appendChild(titre);
  carte.appendChild(liste);
  cible.parentNode.insertBefore(carte, cible.nextSibling);
}

creerInterfaceCloture();
afficherClotures();

// fin de cloture.js
