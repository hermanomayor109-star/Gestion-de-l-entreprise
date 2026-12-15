let depenses = JSON.parse(localStorage.getItem("depenses1")) || [];
const CATEGORIES = ["Transport", "Loyer", "Salaires", "Électricité / Eau", "Téléphone / Internet", "Taxes", "Autres"];

function sauvegarderDepenses() {
  localStorage.setItem("depenses1", JSON.stringify(depenses));
}

function totalDepensesMois(mois) {
  let total = 0;
  depenses.forEach(function (d) {
    if (d.date.slice(0, 7) === mois) total = total + d.montant;
  });
  return total;
}

function champ(etiquette, element) {
  const bloc = document.createElement("div");
  const l = document.createElement("label");
  l.textContent = etiquette;
  bloc.appendChild(l);
  bloc.appendChild(element);
  return bloc;
}

function creerPageDepenses() {
  const section = document.createElement("section");
  section.id = "page-depenses";
  section.className = "page";

  const c1 = document.createElement("div");
  c1.className = "carte";
  const t1 = document.createElement("h2");
  t1.textContent = "Nouvelle dépense";

  const categorie = document.createElement("select");
  categorie.id = "catDepense";
  CATEGORIES.forEach(function (nom) {
    const o = document.createElement("option");
    o.textContent = nom;
    categorie.appendChild(o);
  });

  const libelle = document.createElement("input");
  libelle.id = "libelleDepense";
  libelle.type = "text";
  libelle.placeholder = "Ex : carburant moto";

  const montant = document.createElement("input");
  montant.id = "montantDepense";
  montant.type = "number";

  const date = document.createElement("input");
  date.id = "dateDepense";
  date.type = "date";

  const ligne = document.createElement("div");
  ligne.className = "ligne";
  ligne.appendChild(champ("Montant (FC)", montant));
  ligne.appendChild(champ("Date", date));

  const ajout = document.createElement("button");
  ajout.className = "gros";
  ajout.textContent = "Enregistrer la dépense";
  ajout.onclick = ajouterDepense;

  c1.appendChild(t1);
  c1.appendChild(champ("Catégorie", categorie));
  c1.appendChild(champ("Description (facultatif)", libelle));
  c1.appendChild(ligne);
  c1.appendChild(ajout);

  const c2 = document.createElement("div");
  c2.className = "carte";
  const t2 = document.createElement("h2");
  t2.textContent = "Dépenses du mois";
  const mois = document.createElement("input");
  mois.id = "moisDepenses";
  mois.type = "month";
  mois.onchange = afficherDepenses;
  const tuilesZone = document.createElement("div");
  tuilesZone.className = "stats";
  tuilesZone.id = "tuilesDepenses";
  const detail = document.createElement("div");
  detail.className = "petit";
  detail.id = "detailDepenses";
  const liste = document.createElement("ul");
  liste.id = "listeDepenses";

  c2.appendChild(t2);
  c2.appendChild(mois);
  c2.appendChild(tuilesZone);
  c2.appendChild(detail);
  c2.appendChild(liste);

  section.appendChild(c1);
  section.appendChild(c2);
  document.querySelector("main").appendChild(section);

  const nav = document.querySelector("nav.barre");
  const bouton = document.createElement("button");
  bouton.id = "nav-depenses";
  bouton.setAttribute("onclick", "allerA('depenses')");
  bouton.innerHTML = "<span>💸</span>Dépenses";
  nav.insertBefore(bouton, document.getElementById("nav-reglages"));
  PAGES.push("depenses");

  date.value = aujourdhui();
  mois.value = aujourdhui().slice(0, 7);
}

function ajouterDepense() {
  const categorie = document.getElementById("catDepense").value;
  const libelle = document.getElementById("libelleDepense").value.trim();
  const montant = Number(document.getElementById("montantDepense").value);
  const date = document.getElementById("dateDepense").value;
  if (montant <= 0 || date === "") {
    alert("Entre un montant et une date.");
    return;
  }
  depenses.push({ id: Date.now(), date: date, categorie: categorie, libelle: libelle, montant: montant });
  sauvegarderDepenses();
  document.getElementById("libelleDepense").value = "";
  document.getElementById("montantDepense").value = "";
  document.getElementById("moisDepenses").value = date.slice(0, 7);
  afficher();
}

function supprimerDepense(id) {
  if (!confirm("Supprimer cette dépense ?")) return;
  depenses = depenses.filter(function (d) { return d.id !== id; });
  sauvegarderDepenses();
  afficher();
}

function afficherDepenses() {
  const champMois = document.getElementById("moisDepenses");
  if (!champMois || !champMois.value) return;
  const mois = champMois.value;

  const liste = depenses.filter(function (d) {
    return d.date.slice(0, 7) === mois;
  }).sort(function (a, b) {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return b.id - a.id;
  });

  let total = 0;
  const parCategorie = {};
  liste.forEach(function (d) {
    total = total + d.montant;
    parCategorie[d.categorie] = (parCategorie[d.categorie] || 0) + d.montant;
  });

  const tuiles = document.getElementById("tuilesDepenses");
  tuiles.innerHTML = "";
  tuiles.appendChild(tuile("Total du mois", fc(total), "≈ " + usd(total)));
  tuiles.appendChild(tuile("Dépenses", String(liste.length), ""));

  document.getElementById("detailDepenses").textContent =
    Object.keys(parCategorie).map(function (k) {
      return k + " : " + fc(parCategorie[k]);
    }).join(" | ");

  const ul = document.getElementById("listeDepenses");
  ul.innerHTML = "";
  if (liste.length === 0) {
    const vide = document.createElement("li");
    vide.textContent = "Aucune dépense ce mois-ci.";
    ul.appendChild(vide);
  }
  liste.forEach(function (d) {
    const li = document.createElement("li");
    const gauche = document.createElement("div");
    gauche.className = "gauche";
    const titre = document.createElement("div");
    titre.className = "titre";
    titre.textContent = d.categorie + " · " + fc(d.montant);
    const detail = document.createElement("div");
    detail.className = "detail";
    detail.textContent = formatDate(d.date) + (d.libelle ? " · " + d.libelle : "");
    gauche.appendChild(titre);
    gauche.appendChild(detail);
    const x = document.createElement("button");
    x.textContent = "X";
    x.className = "rouge";
    x.onclick = function () { supprimerDepense(d.id); };
    li.appendChild(gauche);
    li.appendChild(x);
    ul.appendChild(li);
  });
}

const afficherMoisOrigine = afficherMois;
afficherMois = function () {
  afficherMoisOrigine();
  const mois = document.getElementById("mois").value;
  if (!mois) return;
  const r = calculer(ventes.filter(function (v) { return v.date.slice(0, 7) === mois; }));
  const dep = totalDepensesMois(mois);
  const zone = document.getElementById("tuilesMois");
  zone.appendChild(tuile("Dépenses du mois", fc(dep), "≈ " + usd(dep)));
  zone.appendChild(tuile("Bénéfice net", fc(r.benefice - dep), "≈ " + usd(r.benefice - dep)));
};

const afficherAvantDepenses = afficher;
afficher = function () {
  afficherAvantDepenses();
  afficherDepenses();
};

creerPageDepenses();
afficher();

// fin de depenses.js
