let graphMode = "ca";
const NS = "http://www.w3.org/2000/svg";

function elementSvg(nom, attributs) {
  const e = document.createElementNS(NS, nom);
  Object.keys(attributs).forEach(function (cle) {
    e.setAttribute(cle, attributs[cle]);
  });
  return e;
}

function changerGraph(mode) {
  graphMode = mode;
  document.getElementById("btnGraphCa").className = mode === "ca" ? "actif" : "";
  document.getElementById("btnGraphBenef").className = mode === "benefice" ? "actif" : "";
  afficherGraphique();
}

function creerCarteGraphique() {
  const page = document.getElementById("page-mois");
  const carte = document.createElement("div");
  carte.className = "carte";

  const titre = document.createElement("h2");
  titre.textContent = "Graphique du mois";

  const choix = document.createElement("div");
  choix.className = "choix-graph";

  const b1 = document.createElement("button");
  b1.id = "btnGraphCa";
  b1.className = "actif";
  b1.textContent = "Ventes";
  b1.onclick = function () { changerGraph("ca"); };

  const b2 = document.createElement("button");
  b2.id = "btnGraphBenef";
  b2.textContent = "Bénéfice";
  b2.onclick = function () { changerGraph("benefice"); };

  choix.appendChild(b1);
  choix.appendChild(b2);

  const zone = document.createElement("div");
  zone.id = "zoneGraph";

  const resume = document.createElement("div");
  resume.className = "petit";
  resume.id = "resumeGraph";

  carte.appendChild(titre);
  carte.appendChild(choix);
  carte.appendChild(zone);
  carte.appendChild(resume);
  page.insertBefore(carte, page.children[1]);
}

function afficherGraphique() {
  const zone = document.getElementById("zoneGraph");
  const resume = document.getElementById("resumeGraph");
  if (!zone) return;
  const mois = document.getElementById("mois").value;
  if (!mois) return;

  const morceaux = mois.split("-");
  const annee = Number(morceaux[0]);
  const numMois = Number(morceaux[1]);
  const nbJours = new Date(annee, numMois, 0).getDate();

  const valeurs = [];
  for (let i = 0; i < nbJours; i++) valeurs.push(0);

  ventes.forEach(function (v) {
    if (v.date.slice(0, 7) !== mois) return;
    const jour = Number(v.date.slice(8, 10));
    const m = montantDe(v);
    if (graphMode === "ca") {
      valeurs[jour - 1] = valeurs[jour - 1] + m;
    } else if (typeof v.achat === "number") {
      valeurs[jour - 1] = valeurs[jour - 1] + m - Math.round(v.quantite * v.achat);
    }
  });

  zone.innerHTML = "";
  resume.textContent = "";

  const haut = Math.max.apply(null, valeurs.concat([0]));
  const bas = Math.min.apply(null, valeurs.concat([0]));
  if (haut === 0 && bas === 0) {
    zone.textContent = "Aucune donnée pour ce mois.";
    return;
  }

  const largeurSvg = 320;
  const hauteurSvg = 150;
  const margeHaut = 16;
  const margeBas = 20;
  const zoneH = hauteurSvg - margeHaut - margeBas;
  const etendue = haut - bas;

  function posY(valeur) {
    return margeHaut + ((haut - valeur) / etendue) * zoneH;
  }

  const svg = elementSvg("svg", { viewBox: "0 0 320 150", width: "100%" });
  const largeur = (largeurSvg - 8) / nbJours;

  svg.appendChild(elementSvg("line", {
    x1: 4, x2: 316, y1: posY(0), y2: posY(0), class: "graph-axe"
  }));

  const max = elementSvg("text", { x: 4, y: 10, class: "graph-texte" });
  max.textContent = "Max : " + fc(haut);
  svg.appendChild(max);

  valeurs.forEach(function (val, i) {
    if (val === 0) return;
    const y0 = posY(0);
    const y1 = posY(val);
    svg.appendChild(elementSvg("rect", {
      x: 4 + i * largeur + largeur * 0.15,
      width: largeur * 0.7,
      y: Math.min(y0, y1),
      height: Math.max(Math.abs(y1 - y0), 1),
      class: val < 0 ? "graph-barre negatif" : "graph-barre"
    }));
  });

  [1, 5, 10, 15, 20, 25, 30, nbJours].forEach(function (j, k, liste) {
    if (j > nbJours || liste.indexOf(j) !== k) return;
    const t = elementSvg("text", {
      x: 4 + (j - 1) * largeur + largeur / 2,
      y: hauteurSvg - 6,
      "text-anchor": "middle",
      class: "graph-texte"
    });
    t.textContent = String(j);
    svg.appendChild(t);
  });

  zone.appendChild(svg);

  const meilleur = valeurs.indexOf(haut);
  const dateMeilleur = mois + "-" + String(meilleur + 1).padStart(2, "0");
  resume.textContent = "Meilleur jour : " + formatDate(dateMeilleur) + " · " + fc(haut);
}

creerCarteGraphique();

const afficherOrigine = afficher;
afficher = function () {
  afficherOrigine();
  afficherGraphique();
};

afficherGraphique();

// fin de graphique.js
