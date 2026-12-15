const TAILLE_PAGE = 50;
const LIBELLES = { initial: "Stock initial", entree: "Entrée", vente: "Vente", annulation: "Annulation", sortie: "Sortie" };
let modeHistorique = "ventes";
let limiteVentes = TAILLE_PAGE;
let limiteMouvements = TAILLE_PAGE;
let pageAvant = "caisse";

function el(balise, classe, texte) {
  const e = document.createElement(balise);
  if (classe) e.className = classe;
  if (texte !== undefined) e.textContent = texte;
  return e;
}

function btn(texte, classe, action) {
  const b = el("button", classe, texte);
  b.onclick = action;
  return b;
}

function bloc(etiquette, element) {
  const d = document.createElement("div");
  d.appendChild(el("label", "", etiquette));
  d.appendChild(element);
  return d;
}

function grouperVentes(lignes) {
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
  return groupes;
}

function correspond(g, texte) {
  if (texte === "") return true;
  let champs = g.lignes[0].paiement.toLowerCase();
  g.lignes.forEach(function (v) { champs = champs + " " + v.nom.toLowerCase(); });
  if (typeof g.recu === "number") champs = champs + " " + numeroRecu(g.recu) + " " + g.recu;
  return champs.indexOf(texte) !== -1;
}

function ligneVente(g) {
  const premiere = g.lignes[0];
  let total = 0;
  g.lignes.forEach(function (v) { total = total + montantDe(v); });
  const estRecu = typeof g.recu === "number";

  const li = el("li");
  const gauche = el("div", "gauche");
  const detail = el("div", "detail");
  const quand = formatDate(premiere.date) + " " + premiere.heure + " · ";

  if (estRecu) {
    gauche.appendChild(el("div", "titre", "Reçu N° " + numeroRecu(g.recu) + " · " + fc(total)));
    detail.textContent = quand + premiere.paiement + " · " +
      g.lignes.map(function (v) { return v.nom + " ×" + v.quantite; }).join(", ");
  } else {
    gauche.appendChild(el("div", "titre", premiere.nom + " × " + premiere.quantite + " = " + fc(total)));
    detail.textContent = quand + "à " + fc(premiere.prix) + " · " + premiere.paiement;
  }
  gauche.appendChild(detail);

  const actions = el("div", "actions");
  if (estRecu) {
    actions.appendChild(btn("Voir", "gris", function () { ouvrirRecu(g.recu); }));
    actions.appendChild(btn("X", "rouge", function () { annulerRecu(g.recu); }));
  } else {
    actions.appendChild(btn("X", "rouge", function () { supprimer(premiere.id); }));
  }
  li.appendChild(gauche);
  li.appendChild(actions);
  return li;
}

function afficherHistVentes() {
  const texte = document.getElementById("rechercheVente").value.trim().toLowerCase();
  const du = document.getElementById("dateDu").value;
  const au = document.getElementById("dateAu").value;
  const paiement = document.getElementById("filtrePaiement").value;

  const lignes = ventes.filter(function (v) {
    if (du !== "" && v.date < du) return false;
    if (au !== "" && v.date > au) return false;
    if (paiement !== "" && v.paiement !== paiement) return false;
    return true;
  });

  const groupes = grouperVentes(lignes).filter(function (g) {
    return correspond(g, texte);
  });
  groupes.sort(function (a, b) {
    const x = a.lignes[0];
    const y = b.lignes[0];
    const cx = x.date + " " + x.heure;
    const cy = y.date + " " + y.heure;
    if (cx !== cy) return cx < cy ? 1 : -1;
    return y.id - x.id;
  });

  let total = 0;
  groupes.forEach(function (g) {
    g.lignes.forEach(function (v) { total = total + montantDe(v); });
  });

  const tuiles = document.getElementById("tuilesHist");
  tuiles.innerHTML = "";
  tuiles.appendChild(tuile("Ventes trouvées", String(groupes.length), ""));
  tuiles.appendChild(tuile("Total", fc(total), "≈ " + usd(total)));

  const liste = document.getElementById("listeHist");
  liste.innerHTML = "";
  if (groupes.length === 0) {
    liste.appendChild(el("li", "", "Aucune vente trouvée."));
  }
  groupes.slice(0, limiteVentes).forEach(function (g) {
    liste.appendChild(ligneVente(g));
  });
  document.getElementById("plusVentes").style.display =
    groupes.length > limiteVentes ? "block" : "none";
}

function afficherHistMouvements() {
  const select = document.getElementById("filtreProduit");
  const ancien = select.value;
  select.innerHTML = "";
  const tous = el("option", "", "Tous les produits");
  tous.value = "";
  select.appendChild(tous);
  const vus = {};
  mouvements.forEach(function (m) { vus[m.produitId] = m.nom; });
  Object.keys(vus).forEach(function (id) {
    const o = el("option", "", vus[id]);
    o.value = id;
    select.appendChild(o);
  });
  select.value = ancien;
  if (select.selectedIndex === -1) select.selectedIndex = 0;

  const typeChoisi = document.getElementById("filtreType").value;
  const produitChoisi = select.value;
  const resultats = [];
  for (let i = mouvements.length - 1; i >= 0; i--) {
    const m = mouvements[i];
    if (produitChoisi !== "" && String(m.produitId) !== produitChoisi) continue;
    if (typeChoisi === "entrees" && m.type !== "entree" && m.type !== "initial") continue;
    if (typeChoisi === "ventes" && m.type !== "vente") continue;
    if (typeChoisi === "annulations" && m.type !== "annulation") continue;
    if (typeChoisi === "sorties" && m.type !== "sortie") continue;
    resultats.push(m);
  }

  const liste = document.getElementById("listeMouv");
  liste.innerHTML = "";
  if (resultats.length === 0) {
    liste.appendChild(el("li", "", "Aucun mouvement."));
  }
  resultats.slice(0, limiteMouvements).forEach(function (m) {
    const li = el("li");
    const gauche = el("div", "gauche");
    gauche.appendChild(el("div", "titre", m.nom));
    gauche.appendChild(el("div", "detail",
      formatDate(m.date) + " " + m.heure + " · " + LIBELLES[m.type] +
      (m.note ? " · " + m.note : "") + " · stock : " + m.stockApres));
    const quantite = el("strong", "", (m.quantite > 0 ? "+" : "") + m.quantite);
    quantite.style.color = m.quantite > 0 ? "#1a8f3c" : "#d93025";
    li.appendChild(gauche);
    li.appendChild(quantite);
    liste.appendChild(li);
  });
  document.getElementById("plusMouv").style.display =
    resultats.length > limiteMouvements ? "block" : "none";
}

function afficherHistorique() {
  if (!document.getElementById("page-historique")) return;
  const estVentes = modeHistorique === "ventes";
  document.getElementById("carteHistVentes").style.display = estVentes ? "block" : "none";
  document.getElementById("carteHistStock").style.display = estVentes ? "none" : "block";
  document.getElementById("btnHistVentes").className = estVentes ? "actif" : "";
  document.getElementById("btnHistStock").className = estVentes ? "" : "actif";
  if (estVentes) {
    afficherHistVentes();
  } else {
    afficherHistMouvements();
  }
}

function changerHistorique(mode) {
  modeHistorique = mode;
  limiteVentes = TAILLE_PAGE;
  limiteMouvements = TAILLE_PAGE;
  afficherHistorique();
}

function ouvrirHistorique(mode) {
  changerHistorique(mode);
  allerA("historique");
}

function refiltrer() {
  limiteVentes = TAILLE_PAGE;
  limiteMouvements = TAILLE_PAGE;
  afficherHistorique();
}

function reinitialiserFiltres() {
  document.getElementById("rechercheVente").value = "";
  document.getElementById("dateDu").value = "";
  document.getElementById("dateAu").value = "";
  document.getElementById("filtrePaiement").value = "";
  refiltrer();
}

function creerPageHistorique() {
  const section = el("section", "page");
  section.id = "page-historique";

  const retour = btn("← Retour", "gris", function () { allerA(pageAvant); });
  retour.style.marginBottom = "12px";
  section.appendChild(retour);

  const choix = el("div", "choix-graph");
  const bV = btn("Ventes", "actif", function () { changerHistorique("ventes"); });
  bV.id = "btnHistVentes";
  const bS = btn("Stock", "", function () { changerHistorique("stock"); });
  bS.id = "btnHistStock";
  choix.appendChild(bV);
  choix.appendChild(bS);
  section.appendChild(choix);

  const cV = el("div", "carte");
  cV.id = "carteHistVentes";
  cV.appendChild(el("h2", "", "Historique des ventes"));

  const recherche = el("input");
  recherche.id = "rechercheVente";
  recherche.type = "text";
  recherche.placeholder = "Produit, n° de reçu, paiement…";
  recherche.oninput = refiltrer;
  cV.appendChild(recherche);

  const du = el("input");
  du.id = "dateDu";
  du.type = "date";
  du.onchange = refiltrer;
  const au = el("input");
  au.id = "dateAu";
  au.type = "date";
  au.onchange = refiltrer;
  const ligne = el("div", "ligne");
  ligne.appendChild(bloc("Du", du));
  ligne.appendChild(bloc("Au", au));
  cV.appendChild(ligne);

  const paiement = el("select");
  paiement.id = "filtrePaiement";
  ["Tous les paiements", "Espèces", "Mobile money"].forEach(function (t, i) {
    const o = el("option", "", t);
    o.value = i === 0 ? "" : t;
    paiement.appendChild(o);
  });
  paiement.onchange = refiltrer;
  cV.appendChild(paiement);

  cV.appendChild(btn("Réinitialiser les filtres", "gros gris", reinitialiserFiltres));

  const tuiles = el("div", "stats");
  tuiles.id = "tuilesHist";
  tuiles.style.marginTop = "12px";
  cV.appendChild(tuiles);

  const liste = el("ul");
  liste.id = "listeHist";
  liste.style.marginTop = "10px";
  cV.appendChild(liste);

  const plusV = btn("Afficher plus", "gros gris espace", function () {
    limiteVentes = limiteVentes + TAILLE_PAGE;
    afficherHistorique();
  });
  plusV.id = "plusVentes";
  cV.appendChild(plusV);
  section.appendChild(cV);

  const cS = el("div", "carte");
  cS.id = "carteHistStock";
  cS.style.display = "none";
  cS.appendChild(el("h2", "", "Mouvements de stock"));

  const filtreProduit = el("select");
  filtreProduit.id = "filtreProduit";
  filtreProduit.onchange = refiltrer;
  cS.appendChild(filtreProduit);

  const filtreType = el("select");
  filtreType.id = "filtreType";
  [["tous", "Tous les types"], ["entrees", "Entrées"], ["ventes", "Ventes"],
   ["annulations", "Annulations"], ["sorties", "Sorties"]].forEach(function (t) {
    const o = el("option", "", t[1]);
    o.value = t[0];
    filtreType.appendChild(o);
  });
  filtreType.onchange = refiltrer;
  cS.appendChild(filtreType);

  const listeM = el("ul");
  listeM.id = "listeMouv";
  cS.appendChild(listeM);

  const plusM = btn("Afficher plus", "gros gris espace", function () {
    limiteMouvements = limiteMouvements + TAILLE_PAGE;
    afficherHistorique();
  });
  plusM.id = "plusMouv";
  cS.appendChild(plusM);
  section.appendChild(cS);

  document.querySelector("main").appendChild(section);

  const nav = document.querySelector("nav.barre");
  const cache = document.createElement("button");
  cache.id = "nav-historique";
  cache.style.display = "none";
  nav.appendChild(cache);
  PAGES.push("historique");

  const listeJour = document.getElementById("liste");
  const accesVentes = btn("📜 Voir tout l'historique", "gros gris", function () {
    ouvrirHistorique("ventes");
  });
  accesVentes.style.marginBottom = "10px";
  listeJour.parentNode.insertBefore(accesVentes, listeJour);

  const listeStock = document.getElementById("listeStock");
  const accesStock = btn("📜 Mouvements de stock", "gros gris", function () {
    ouvrirHistorique("stock");
  });
  accesStock.style.margin = "10px 0";
  listeStock.parentNode.insertBefore(accesStock, listeStock);
}

const allerAAvantHistorique = allerA;
allerA = function (nom) {
  if (nom !== "historique") pageAvant = nom;
  allerAAvantHistorique(nom);
};

const afficherAvantHistorique = afficher;
afficher = function () {
  afficherAvantHistorique();
  const page = document.getElementById("page-historique");
  if (page && page.classList.contains("active")) afficherHistorique();
};

creerPageHistorique();

// fin de historique.js
