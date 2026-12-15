let panier = JSON.parse(localStorage.getItem("panierEnCours")) || [];

function sauvegarderPanier() {
  localStorage.setItem("panierEnCours", JSON.stringify(panier));
}

function quantiteDansPanier(produitId) {
  let total = 0;
  panier.forEach(function (l) {
    if (l.produitId === produitId) total = total + l.quantite;
  });
  return total;
}

function totalPanier() {
  let total = 0;
  panier.forEach(function (l) {
    total = total + Math.round(l.quantite * l.prix);
  });
  return total;
}

function ajouterAuPanier() {
  const id = Number(document.getElementById("choixProduit").value);
  const produit = produits.find(function (p) { return p.id === id; });
  const prixVente = Number(document.getElementById("prixVente").value);
  const quantite = Number(document.getElementById("quantite").value);
  if (!produit || quantite <= 0 || prixVente <= 0) return false;

  const reste = produit.stock - quantiteDansPanier(produit.id);
  if (quantite > reste) {
    alert("Stock insuffisant : il reste " + reste + " " + produit.nom + " (panier compris).");
    return false;
  }

  const existante = panier.find(function (l) {
    return l.produitId === produit.id && l.prix === prixVente;
  });
  if (existante) {
    existante.quantite = existante.quantite + quantite;
  } else {
    panier.push({
      produitId: produit.id,
      nom: produit.nom,
      quantite: quantite,
      prix: prixVente,
      achat: produit.achat
    });
  }
  document.getElementById("quantite").value = 1;
  sauvegarderPanier();
  afficherPanier();
  remplirPrix();
  return true;
}

function retirerDuPanier(index) {
  panier.splice(index, 1);
  sauvegarderPanier();
  afficherPanier();
}

function viderPanier() {
  if (panier.length === 0) return;
  if (!confirm("Vider le panier ?")) return;
  panier = [];
  sauvegarderPanier();
  afficherPanier();
}

function prochainRecu() {
  let max = Number(localStorage.getItem("dernierRecu")) || 0;
  ventes.forEach(function (v) {
    if (typeof v.recu === "number" && v.recu > max) max = v.recu;
  });
  return max + 1;
}

function validerPanier() {
  if (panier.length === 0) return;

  for (let i = 0; i < panier.length; i++) {
    const l = panier[i];
    const p = produits.find(function (x) { return x.id === l.produitId; });
    if (!p) {
      alert("Le produit « " + l.nom + " » n'existe plus. Retire-le du panier.");
      return;
    }
    if (l.quantite > p.stock) {
      alert("Stock insuffisant pour " + l.nom + " : il reste " + p.stock + ".");
      return;
    }
  }

  const numero = prochainRecu();
  const paiement = document.getElementById("paiement").value;
  const date = aujourdhui();
  const heure = heureActuelle();

  panier.forEach(function (l, i) {
    const p = produits.find(function (x) { return x.id === l.produitId; });
    p.stock = p.stock - l.quantite;
    ventes.push({
      id: Date.now() + i,
      recu: numero,
      date: date,
      heure: heure,
      produitId: l.produitId,
      nom: l.nom,
      quantite: l.quantite,
      prix: l.prix,
      achat: l.achat,
      paiement: paiement
    });
  });

  localStorage.setItem("dernierRecu", String(numero));
  panier = [];
  sauvegarderPanier();
  document.getElementById("date").value = date;
  sauvegarder();
  afficher();
  remplirPrix();
  afficherPanier();
  ouvrirRecu(numero);
}

function venteDirecte() {
  if (ajouterAuPanier()) validerPanier();
}

function afficherPanier() {
  const carte = document.getElementById("cartePanier");
  if (!carte) return;
  const liste = document.getElementById("listePanier");
  liste.innerHTML = "";
  carte.style.display = panier.length === 0 ? "none" : "block";

  panier.forEach(function (l, i) {
    const li = document.createElement("li");
    const gauche = document.createElement("div");
    gauche.className = "gauche";
    const titre = document.createElement("div");
    titre.className = "titre";
    titre.textContent = l.nom + " × " + l.quantite;
    const detail = document.createElement("div");
    detail.className = "detail";
    detail.textContent = "à " + fc(l.prix) + " = " + fc(Math.round(l.quantite * l.prix));
    gauche.appendChild(titre);
    gauche.appendChild(detail);
    const x = document.createElement("button");
    x.textContent = "X";
    x.className = "rouge";
    x.onclick = function () { retirerDuPanier(i); };
    li.appendChild(gauche);
    li.appendChild(x);
    liste.appendChild(li);
  });

  document.getElementById("totalPanier").textContent =
    "Total : " + fc(totalPanier()) + " (≈ " + usd(totalPanier()) + ")";
}

function creerInterfacePanier() {
  const page = document.getElementById("page-caisse");
  const carteVente = page.querySelector(".carte");
  const boutonAjout = carteVente.querySelector('button[onclick="ajouter()"]');
  boutonAjout.textContent = "Ajouter au panier";
  boutonAjout.setAttribute("onclick", "ajouterAuPanier()");

  const direct = document.createElement("button");
  direct.className = "gros gris espace";
  direct.textContent = "Vendre ce produit tout de suite";
  direct.onclick = venteDirecte;
  boutonAjout.parentNode.insertBefore(direct, boutonAjout.nextSibling);

  const carte = document.createElement("div");
  carte.className = "carte";
  carte.id = "cartePanier";
  carte.style.display = "none";

  const titre = document.createElement("h2");
  titre.textContent = "Panier";

  const liste = document.createElement("ul");
  liste.id = "listePanier";

  const total = document.createElement("div");
  total.id = "totalPanier";
  total.style.cssText = "font-size:20px; font-weight:bold; margin:12px 0;";

  const valider = document.createElement("button");
  valider.className = "gros";
  valider.textContent = "Valider la vente";
  valider.onclick = validerPanier;

  const vider = document.createElement("button");
  vider.className = "gros gris espace";
  vider.textContent = "Vider le panier";
  vider.onclick = viderPanier;

  carte.appendChild(titre);
  carte.appendChild(liste);
  carte.appendChild(total);
  carte.appendChild(valider);
  carte.appendChild(vider);
  page.insertBefore(carte, carteVente.nextSibling);
}

creerInterfacePanier();
afficherPanier();

// fin de panier.js
