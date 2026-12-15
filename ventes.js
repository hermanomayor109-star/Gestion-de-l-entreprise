function ajouter() {
  const id = Number(document.getElementById("choixProduit").value);
  const produit = produits.find(function (p) { return p.id === id; });
  const prixVente = Number(document.getElementById("prixVente").value);
  const quantite = Number(document.getElementById("quantite").value);
  const paiement = document.getElementById("paiement").value;
  if (!produit || quantite <= 0 || prixVente <= 0) return;
  if (quantite > produit.stock) {
    alert("Stock insuffisant : il reste " + produit.stock + " " + produit.nom);
    return;
  }
  produit.stock = produit.stock - quantite;
  ventes.push({
    id: Date.now(),
    date: aujourdhui(),
    heure: heureActuelle(),
    produitId: produit.id,
    nom: produit.nom,
    quantite: quantite,
    prix: prixVente,
    achat: produit.achat,
    paiement: paiement
  });
  document.getElementById("quantite").value = 1;
  document.getElementById("date").value = aujourdhui();
  sauvegarder();
  afficher();
  remplirPrix();
}

function supprimer(id) {
  const v = ventes.find(function (x) { return x.id === id; });
  if (v) {
    const p = produits.find(function (x) { return x.id === v.produitId; });
    if (p) p.stock = p.stock + v.quantite;
  }
  ventes = ventes.filter(function (x) { return x.id !== id; });
  sauvegarder();
  afficher();
}

function effacerJournee() {
  if (confirm("Effacer toutes les ventes de cette date ? Le stock ne sera pas remis.")) {
    const date = document.getElementById("date").value;
    ventes = ventes.filter(function (v) { return v.date !== date; });
    sauvegarder();
    afficher();
  }
}

function afficherJour() {
  const duJour = ventesDuJour();
  const r = calculer(duJour);
  remplirTuiles("tuilesJour", r);
  document.getElementById("detailJour").textContent =
    "Espèces : " + fc(r.parPaiement["Espèces"]) +
    " | Mobile money : " + fc(r.parPaiement["Mobile money"]);
  document.getElementById("avertJour").textContent = texteAvert(r);

  const liste = document.getElementById("liste");
  liste.innerHTML = "";
  if (duJour.length === 0) {
    const vide = document.createElement("li");
    vide.textContent = "Aucune vente pour cette date.";
    liste.appendChild(vide);
  }
  duJour.slice().reverse().forEach(function (v) {
    const li = document.createElement("li");
    const gauche = document.createElement("div");
    gauche.className = "gauche";
    const titre = document.createElement("div");
    titre.className = "titre";
    titre.textContent = v.nom + " × " + v.quantite + " = " + fc(montantDe(v));
    const detail = document.createElement("div");
    detail.className = "detail";
    detail.textContent = v.heure + " · à " + fc(v.prix) + " · " + v.paiement;
    gauche.appendChild(titre);
    gauche.appendChild(detail);
    const bouton = document.createElement("button");
    bouton.textContent = "X";
    bouton.className = "rouge";
    bouton.onclick = function () { supprimer(v.id); };
    li.appendChild(gauche);
    li.appendChild(bouton);
    liste.appendChild(li);
  });
}

function partager() {
  const date = document.getElementById("date").value;
  const duJour = ventesDuJour();
  if (duJour.length === 0) return;
  let total = 0;
  let texte = "Rapport de caisse du " + formatDate(date) + "\n\n";
  duJour.forEach(function (v) {
    const montant = montantDe(v);
    total = total + montant;
    texte = texte + v.heure + " " + v.nom + " x" + v.quantite +
      " à " + fc(v.prix) + " = " + fc(montant) + "\n";
  });
  texte = texte + "\nTotal : " + fc(total) + " (≈ " + usd(total) + ")";
  texte = texte + "\nTaux : 1 $ = " + taux + " FC";
  window.open("https://wa.me/?text=" + encodeURIComponent(texte), "_blank");
}

// fin de ventes.js
