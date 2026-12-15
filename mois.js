function afficherMois() {
  const mois = document.getElementById("mois").value;
  if (!mois) return;
  const liste = ventes.filter(function (v) { return v.date.slice(0, 7) === mois; });
  const r = calculer(liste);
  remplirTuiles("tuilesMois", r);
  document.getElementById("avertMois").textContent = texteAvert(r);

  const parProduit = {};
  liste.forEach(function (v) {
    if (!parProduit[v.nom]) parProduit[v.nom] = { nom: v.nom, quantite: 0, montant: 0 };
    parProduit[v.nom].quantite = parProduit[v.nom].quantite + v.quantite;
    parProduit[v.nom].montant = parProduit[v.nom].montant + montantDe(v);
  });
  const top = Object.values(parProduit)
    .sort(function (a, b) { return b.montant - a.montant; })
    .slice(0, 5);

  const conteneur = document.getElementById("topProduits");
  conteneur.innerHTML = "";
  if (top.length === 0) {
    conteneur.textContent = "Aucune vente ce mois-ci.";
  }
  top.forEach(function (p) {
    const ligne = document.createElement("div");
    ligne.className = "top-ligne";
    const texte = document.createElement("div");
    texte.className = "top-texte";
    const gauche = document.createElement("span");
    gauche.textContent = p.nom + " · " + arrondi(p.quantite) + " vendu(s)";
    const droite = document.createElement("strong");
    droite.textContent = fc(p.montant);
    texte.appendChild(gauche);
    texte.appendChild(droite);
    const fond = document.createElement("div");
    fond.className = "barre-fond";
    const rem = document.createElement("div");
    rem.className = "barre-rem";
    rem.style.width = Math.round((p.montant / top[0].montant) * 100) + "%";
    fond.appendChild(rem);
    ligne.appendChild(texte);
    ligne.appendChild(fond);
    conteneur.appendChild(ligne);
  });

  const parDate = {};
  liste.forEach(function (v) {
    if (!parDate[v.date]) parDate[v.date] = { date: v.date, total: 0, nb: 0 };
    parDate[v.date].total = parDate[v.date].total + montantDe(v);
    parDate[v.date].nb = parDate[v.date].nb + 1;
  });
  const jours = Object.values(parDate).sort(function (a, b) {
    return a.date < b.date ? 1 : -1;
  });

  const ul = document.getElementById("parJour");
  ul.innerHTML = "";
  if (jours.length === 0) {
    const vide = document.createElement("li");
    vide.textContent = "Aucune vente ce mois-ci.";
    ul.appendChild(vide);
  }
  jours.forEach(function (j) {
    const li = document.createElement("li");
    const gauche = document.createElement("span");
    gauche.textContent = formatDate(j.date) + " · " + j.nb + " vente(s)";
    const droite = document.createElement("strong");
    droite.textContent = fc(j.total);
    li.appendChild(gauche);
    li.appendChild(droite);
    ul.appendChild(li);
  });
}

function afficher() {
  document.getElementById("taux").value = taux;
  afficherChoix();
  afficherStock();
  afficherJour();
  afficherMois();
}

document.getElementById("date").value = aujourdhui();
document.getElementById("mois").value = aujourdhui().slice(0, 7);
afficher();
remplirPrix();
if (codeHache) {
  ouvrirVerrou("saisie", "Entre ton code secret");
} else {
  ouvrirVerrou("creation", "Bienvenue ! Crée ton code secret (4 à 6 chiffres)");
}

// fin de mois.js
