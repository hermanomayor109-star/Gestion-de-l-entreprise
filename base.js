const TAUX_DEFAUT = 2800;
let SEUIL = Number(localStorage.getItem("seuil")) || 5;
let DELAI_INACTIVITE = (Number(localStorage.getItem("delaiVerrou")) || 2) * 60 * 1000;
const PAGES = ["caisse", "mois", "stock", "reglages"];
let taux = Number(localStorage.getItem("taux")) || TAUX_DEFAUT;
let produits = JSON.parse(localStorage.getItem("produits5")) || [];
let ventes = JSON.parse(localStorage.getItem("ventes5")) || [];
let codeHache = localStorage.getItem("pin");
let modeVerrou = "saisie";
let premierCode = "";
let enChangement = false;
let minuteur = null;

function sauvegarder() {
  localStorage.setItem("produits5", JSON.stringify(produits));
  localStorage.setItem("ventes5", JSON.stringify(ventes));
}

function fc(n) {
  return Math.round(n).toLocaleString("fr-FR") + " FC";
}

function usd(n) {
  return (n / taux).toFixed(2) + " $";
}

function arrondi(n) {
  return Math.round(n * 100) / 100;
}

function aujourdhui() {
  const d = new Date();
  const mois = String(d.getMonth() + 1).padStart(2, "0");
  const jour = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + mois + "-" + jour;
}

function heureActuelle() {
  const d = new Date();
  const h = String(d.getHours()).padStart(2, "0");
  const m = String(d.getMinutes()).padStart(2, "0");
  return h + ":" + m;
}

function formatDate(date) {
  return date.split("-").reverse().join("/");
}

function montantDe(v) {
  return Math.round(v.quantite * v.prix);
}

function ventesDuJour() {
  const date = document.getElementById("date").value;
  return ventes.filter(function (v) { return v.date === date; });
}

function changerTaux() {
  const t = Number(document.getElementById("taux").value);
  if (t <= 0) return;
  taux = t;
  localStorage.setItem("taux", t);
  afficher();
}

function allerA(nom) {
  PAGES.forEach(function (p) {
    document.getElementById("page-" + p).classList.toggle("active", p === nom);
    document.getElementById("nav-" + p).classList.toggle("actif", p === nom);
  });
  window.scrollTo(0, 0);
  afficher();
}

function calculer(liste) {
  let ca = 0;
  let benefice = 0;
  let sansAchat = 0;
  const parPaiement = { "Espèces": 0, "Mobile money": 0 };
  liste.forEach(function (v) {
    const m = montantDe(v);
    ca = ca + m;
    parPaiement[v.paiement] = (parPaiement[v.paiement] || 0) + m;
    if (typeof v.achat === "number") {
      benefice = benefice + m - Math.round(v.quantite * v.achat);
    } else {
      sansAchat = sansAchat + 1;
    }
  });
  return { ca: ca, benefice: benefice, nb: liste.length, sansAchat: sansAchat, parPaiement: parPaiement };
}

function tuile(nom, valeur, sous) {
  const t = document.createElement("div");
  t.className = "stat";
  const n = document.createElement("div");
  n.className = "nom";
  n.textContent = nom;
  const v = document.createElement("div");
  v.className = "valeur";
  v.textContent = valeur;
  t.appendChild(n);
  t.appendChild(v);
  if (sous) {
    const s = document.createElement("div");
    s.className = "sous";
    s.textContent = sous;
    t.appendChild(s);
  }
  return t;
}

function remplirTuiles(id, r) {
  const c = document.getElementById(id);
  c.innerHTML = "";
  c.appendChild(tuile("Chiffre d'affaires", fc(r.ca), "≈ " + usd(r.ca)));
  c.appendChild(tuile("Bénéfice", fc(r.benefice), "≈ " + usd(r.benefice)));
  c.appendChild(tuile("Ventes", String(r.nb), ""));
  c.appendChild(tuile("Panier moyen", r.nb > 0 ? fc(r.ca / r.nb) : "0 FC", ""));
}

function texteAvert(r) {
  if (r.sansAchat === 0) return "";
  return "⚠ " + r.sansAchat + " vente(s) sans prix d'achat ne sont pas comptées dans le bénéfice. " +
    "Complète les prix d'achat dans l'onglet Stock (bouton ✎).";
}

// fin de base.js
