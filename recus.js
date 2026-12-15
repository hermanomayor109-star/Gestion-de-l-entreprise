const styleRecu = document.createElement("style");
styleRecu.textContent = [
  "#recuOverlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.55); z-index: 900; display: flex; align-items: center; justify-content: center; padding: 16px; overflow-y: auto; }",
  ".recu-boite { width: 100%; max-width: 380px; margin: 0; max-height: 100%; overflow-y: auto; }",
  "#recuTexte { font-family: monospace; font-size: 14px; white-space: pre-wrap; margin: 0 0 8px 0; }",
  "@media print { body > *:not(#recuOverlay) { display: none !important; } #recuOverlay { position: static; background: white; display: block; padding: 0; } .recu-boite { box-shadow: none; background: white !important; max-height: none; } #recuTexte { color: black !important; } .recu-boite button { display: none; } }"
].join("\n");
document.head.appendChild(styleRecu);

function numeroRecu(numero) {
  return String(numero).padStart(4, "0");
}

function texteRecu(numero) {
  const lignes = ventes.filter(function (v) { return v.recu === numero; });
  if (lignes.length === 0) return "";
  const nom = localStorage.getItem("nomCommerce") || "Ma caisse";
  const premiere = lignes[0];
  let total = 0;
  let texte = nom + "\n";
  texte = texte + "Reçu N° " + numeroRecu(numero) + "\n";
  texte = texte + formatDate(premiere.date) + " " + premiere.heure + "\n";
  texte = texte + "--------------------------\n";
  lignes.forEach(function (v) {
    const m = montantDe(v);
    total = total + m;
    texte = texte + v.nom + "\n  " + v.quantite + " x " + fc(v.prix) + " = " + fc(m) + "\n";
  });
  texte = texte + "--------------------------\n";
  texte = texte + "TOTAL : " + fc(total) + "\n";
  texte = texte + "(≈ " + usd(total) + ")\n";
  texte = texte + "Paiement : " + premiere.paiement + "\n\n";
  texte = texte + "Merci de votre visite !";
  return texte;
}

function boutonRecu(texte, classe, action) {
  const b = document.createElement("button");
  b.textContent = texte;
  b.className = classe;
  b.onclick = action;
  return b;
}

function fermerRecu() {
  const ancien = document.getElementById("recuOverlay");
  if (ancien) ancien.remove();
}

function ouvrirRecu(numero) {
  fermerRecu();
  const texte = texteRecu(numero);
  if (texte === "") return;

  const fond = document.createElement("div");
  fond.id = "recuOverlay";
  const boite = document.createElement("div");
  boite.className = "carte recu-boite";

  const pre = document.createElement("pre");
  pre.id = "recuTexte";
  pre.textContent = texte;

  boite.appendChild(pre);
  boite.appendChild(boutonRecu("Envoyer sur WhatsApp", "gros wa espace", function () {
    window.open("https://wa.me/?text=" + encodeURIComponent(texte), "_blank");
  }));
  boite.appendChild(boutonRecu("Imprimer / enregistrer en PDF", "gros espace", function () {
    window.print();
  }));
  boite.appendChild(boutonRecu("Copier le texte", "gros gris espace", function () {
    navigator.clipboard.writeText(texte).then(function () {
      alert("Reçu copié.");
    }).catch(function () {
      alert("Copie impossible sur ce téléphone.");
    });
  }));
  boite.appendChild(boutonRecu("Fermer", "gros gris espace", fermerRecu));

  fond.appendChild(boite);
  document.body.appendChild(fond);
}

function annulerRecu(numero) {
  if (!confirm("Annuler ce reçu ? Les produits seront remis en stock.")) return;
  ventes.filter(function (v) { return v.recu === numero; }).forEach(function (v) {
    const p = produits.find(function (x) { return x.id === v.produitId; });
    if (p) p.stock = p.stock + v.quantite;
  });
  ventes = ventes.filter(function (v) { return v.recu !== numero; });
  sauvegarder();
  afficher();
  remplirPrix();
}

function afficherJour() {
  const duJour = ventesDuJour();
  const r = calculer(duJour);
  remplirTuiles("tuilesJour", r);
  document.getElementById("detailJour").textContent =
    "Espèces : " + fc(r.parPaiement["Espèces"]) +
    " | Mobile money : " + fc(r.parPaiement["Mobile money"]);
  document.getElementById("avertJour").textContent = texteAvert(r);

  const groupes = [];
  const index = {};
  duJour.forEach(function (v) {
    const cle = typeof v.recu === "number" ? "r" + v.recu : "l" + v.id;
    if (index[cle] === undefined) {
      index[cle] = groupes.length;
      groupes.push({ recu: v.recu, lignes: [] });
    }
    groupes[index[cle]].lignes.push(v);
  });

  const liste = document.getElementById("liste");
  liste.innerHTML = "";
  if (groupes.length === 0) {
    const vide = document.createElement("li");
    vide.textContent = "Aucune vente pour cette date.";
    liste.appendChild(vide);
  }

  groupes.slice().reverse().forEach(function (g) {
    const premiere = g.lignes[0];
    let total = 0;
    g.lignes.forEach(function (v) { total = total + montantDe(v); });
    const estRecu = typeof g.recu === "number";

    const li = document.createElement("li");
    const gauche = document.createElement("div");
    gauche.className = "gauche";
    const titre = document.createElement("div");
    titre.className = "titre";
    const detail = document.createElement("div");
    detail.className = "detail";

    if (estRecu) {
      titre.textContent = "Reçu N° " + numeroRecu(g.recu) + " · " + fc(total);
      detail.textContent = premiere.heure + " · " + premiere.paiement + " · " +
        g.lignes.map(function (v) { return v.nom + " ×" + v.quantite; }).join(", ");
    } else {
      titre.textContent = premiere.nom + " × " + premiere.quantite + " = " + fc(total);
      detail.textContent = premiere.heure + " · à " + fc(premiere.prix) + " · " + premiere.paiement;
    }
    gauche.appendChild(titre);
    gauche.appendChild(detail);

    const actions = document.createElement("div");
    actions.className = "actions";
    if (estRecu) {
      actions.appendChild(boutonRecu("Voir", "gris", function () { ouvrirRecu(g.recu); }));
      actions.appendChild(boutonRecu("X", "rouge", function () { annulerRecu(g.recu); }));
    } else {
      actions.appendChild(boutonRecu("X", "rouge", function () { supprimer(premiere.id); }));
    }

    li.appendChild(gauche);
    li.appendChild(actions);
    liste.appendChild(li);
  });
}

afficher();

// fin de recus.js

