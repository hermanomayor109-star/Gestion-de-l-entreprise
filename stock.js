function remplirPrix() {
  const id = Number(document.getElementById("choixProduit").value);
  const p = produits.find(function (x) { return x.id === id; });
  document.getElementById("prixVente").value = p ? p.prix : "";
}

function ajouterProduit() {
  const nom = document.getElementById("nomProduit").value.trim();
  const achatTexte = document.getElementById("achatProduit").value;
  const achat = Number(achatTexte);
  const prix = Number(document.getElementById("prixProduit").value);
  const stock = Number(document.getElementById("stockProduit").value);
  if (nom === "" || achatTexte === "" || achat < 0 || prix <= 0 || stock < 0) {
    alert("Remplis le nom, le prix d'achat, le prix de vente et le stock.");
    return;
  }
  produits.push({ id: Date.now(), nom: nom, achat: achat, prix: prix, stock: stock });
  document.getElementById("nomProduit").value = "";
  document.getElementById("achatProduit").value = "";
  document.getElementById("prixProduit").value = "";
  document.getElementById("stockProduit").value = "";
  sauvegarder();
  afficher();
  if (document.getElementById("prixVente").value === "") remplirPrix();
}

function modifierProduit(id) {
  const p = produits.find(function (x) { return x.id === id; });
  if (!p) return;
  const achatActuel = typeof p.achat === "number" ? p.achat : "";
  const achatTexte = prompt("Prix d'achat unitaire (FC) :", achatActuel);
  if (achatTexte === null) return;
  const achat = Number(achatTexte);
  if (achatTexte.trim() === "" || isNaN(achat) || achat < 0) {
    alert("Nombre invalide.");
    return;
  }
  p.achat = achat;
  const venteTexte = prompt("Prix de vente habituel (FC) :", p.prix);
  if (venteTexte !== null && Number(venteTexte) > 0) p.prix = Number(venteTexte);
  sauvegarder();
  afficher();
  remplirPrix();
}

function reapprovisionner(id) {
  const q = Number(prompt("Quelle quantité ajouter au stock ?"));
  if (!q || q <= 0) return;
  const p = produits.find(function (x) { return x.id === id; });
  if (p) p.stock = p.stock + q;
  sauvegarder();
  afficher();
}

function supprimerProduit(id) {
  if (confirm("Supprimer ce produit de la liste ?")) {
    produits = produits.filter(function (p) { return p.id !== id; });
    sauvegarder();
    afficher();
    remplirPrix();
  }
}

function afficherChoix() {
  const select = document.getElementById("choixProduit");
  const ancien = select.value;
  select.innerHTML = "";
  if (produits.length === 0) {
    const o = document.createElement("option");
    o.value = "";
    o.textContent = "Ajoute d'abord un produit dans l'onglet Stock";
    select.appendChild(o);
    return;
  }
  produits.forEach(function (p) {
    const o = document.createElement("option");
    o.value = p.id;
    o.textContent = p.nom + " (stock : " + p.stock + ")";
    select.appendChild(o);
  });
  select.value = ancien;
  if (select.value === "") select.selectedIndex = 0;
}

function afficherStock() {
  const liste = document.getElementById("listeStock");
  liste.innerHTML = "";
  let valeur = 0;

  if (produits.length === 0) {
    const vide = document.createElement("li");
    vide.textContent = "Aucun produit pour le moment.";
    liste.appendChild(vide);
  }

  produits.forEach(function (p) {
    if (typeof p.achat === "number") valeur = valeur + p.stock * p.achat;

    const li = document.createElement("li");
    const gauche = document.createElement("div");
    gauche.className = "gauche";

    const titre = document.createElement("div");
    titre.className = "titre";
    titre.textContent = p.nom;

    const detail = document.createElement("div");
    detail.className = "detail";
    let texte = "Vente : " + fc(p.prix) + " · ";
    texte = texte + (typeof p.achat === "number" ? "Achat : " + fc(p.achat) : "Achat : à compléter");
    texte = texte + " · Stock : " + p.stock;
    if (p.stock <= 0) {
      texte = texte + " · ÉPUISÉ";
      detail.className = "detail alerte";
    } else if (p.stock <= SEUIL) {
      texte = texte + " · stock faible";
      detail.className = "detail alerte";
    }
    detail.textContent = texte;

    gauche.appendChild(titre);
    gauche.appendChild(detail);

    const actions = document.createElement("div");
    actions.className = "actions";
    const modifier = document.createElement("button");
    modifier.textContent = "✎";
    modifier.className = "gris";
    modifier.onclick = function () { modifierProduit(p.id); };
    const plus = document.createElement("button");
    plus.textContent = "+";
    plus.onclick = function () { reapprovisionner(p.id); };
    const x = document.createElement("button");
    x.textContent = "X";
    x.className = "rouge";
    x.onclick = function () { supprimerProduit(p.id); };
    actions.appendChild(modifier);
    actions.appendChild(plus);
    actions.appendChild(x);

    li.appendChild(gauche);
    li.appendChild(actions);
    liste.appendChild(li);
  });

  document.getElementById("valeurStock").textContent =
    "Valeur du stock (au prix d'achat) : " + fc(valeur) + " (≈ " + usd(valeur) + ")";
}

// fin de stock.js
