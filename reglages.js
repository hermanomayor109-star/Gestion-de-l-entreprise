function etiquette(texte) {
  const l = document.createElement("label");
  l.textContent = texte;
  return l;
}

function creerSelect(options, actuelle, quandChange) {
  const s = document.createElement("select");
  options.forEach(function (o) {
    const opt = document.createElement("option");
    opt.value = o[0];
    opt.textContent = o[1];
    s.appendChild(opt);
  });
  s.value = String(actuelle);
  s.onchange = function () { quandChange(s.value); };
  return s;
}

function appliquerNom() {
  const nom = localStorage.getItem("nomCommerce") || "";
  const titre = nom !== "" ? nom : "Ma caisse";
  document.querySelector(".entete h1").textContent = titre;
  document.querySelector("#verrou h1").textContent = "🔒 " + titre;
  document.title = titre;
}

function appliquerTheme() {
  const choix = localStorage.getItem("theme") || "auto";
  let sombre = choix === "sombre";
  if (choix === "auto" && window.matchMedia) {
    sombre = window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  document.body.classList.toggle("sombre", sombre);
  document.querySelector('meta[name="theme-color"]')
    .setAttribute("content", sombre ? "#0f3d1e" : "#1a8f3c");
}

function effacerTout() {
  const reponse = prompt(
    "Cette action efface tous les produits et toutes les ventes. " +
    "Fais d'abord une sauvegarde. Tape EFFACER pour confirmer :"
  );
  if (reponse !== "EFFACER") return;
  produits = [];
  ventes = [];
  sauvegarder();
  afficher();
  remplirPrix();
  alert("Données effacées.");
}

function partager() {
  const date = document.getElementById("date").value;
  const duJour = ventesDuJour();
  if (duJour.length === 0) return;
  const nom = localStorage.getItem("nomCommerce") || "";
  let total = 0;
  let texte = "Rapport de caisse" + (nom !== "" ? " - " + nom : "") +
    " du " + formatDate(date) + "\n\n";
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

function creerCartesReglages() {
  const page = document.getElementById("page-reglages");

  const commerce = document.createElement("div");
  commerce.className = "carte";
  const t1 = document.createElement("h2");
  t1.textContent = "Mon commerce";
  const champNom = document.createElement("input");
  champNom.type = "text";
  champNom.placeholder = "Ex : Boutique Mama Grâce";
  champNom.value = localStorage.getItem("nomCommerce") || "";
  const btnNom = document.createElement("button");
  btnNom.className = "gros";
  btnNom.textContent = "Enregistrer le nom";
  btnNom.onclick = function () {
    localStorage.setItem("nomCommerce", champNom.value.trim());
    appliquerNom();
  };
  const infoNom = document.createElement("div");
  infoNom.className = "petit";
  infoNom.textContent = "Le nom s'affiche en haut de l'app et dans le rapport WhatsApp.";
  commerce.appendChild(t1);
  commerce.appendChild(champNom);
  commerce.appendChild(btnNom);
  commerce.appendChild(infoNom);

  const options = document.createElement("div");
  options.className = "carte";
  const t2 = document.createElement("h2");
  t2.textContent = "Apparence et alertes";
  options.appendChild(t2);

  options.appendChild(etiquette("Thème"));
  options.appendChild(creerSelect(
    [["auto", "Automatique (comme le téléphone)"], ["clair", "Clair"], ["sombre", "Sombre"]],
    localStorage.getItem("theme") || "auto",
    function (valeur) {
      localStorage.setItem("theme", valeur);
      appliquerTheme();
    }
  ));

  options.appendChild(etiquette("Alerte « stock faible » quand il reste"));
  options.appendChild(creerSelect(
    [["1", "1 ou moins"], ["3", "3 ou moins"], ["5", "5 ou moins"], ["10", "10 ou moins"], ["20", "20 ou moins"]],
    SEUIL,
    function (valeur) {
      SEUIL = Number(valeur);
      localStorage.setItem("seuil", valeur);
      afficher();
    }
  ));

  options.appendChild(etiquette("Verrouillage automatique après"));
  options.appendChild(creerSelect(
    [["1", "1 minute"], ["2", "2 minutes"], ["5", "5 minutes"], ["10", "10 minutes"], ["30", "30 minutes"]],
    DELAI_INACTIVITE / 60000,
    function (valeur) {
      localStorage.setItem("delaiVerrou", valeur);
      DELAI_INACTIVITE = Number(valeur) * 60 * 1000;
      relancerMinuteur();
    }
  ));

  const danger = document.createElement("div");
  danger.className = "carte";
  const t3 = document.createElement("h2");
  t3.textContent = "Zone dangereuse";
  const btnEffacer = document.createElement("button");
  btnEffacer.className = "gros rouge";
  btnEffacer.textContent = "Effacer produits et ventes";
  btnEffacer.onclick = effacerTout;
  const infoDanger = document.createElement("div");
  infoDanger.className = "petit";
  infoDanger.textContent = "Utile pour finir les tests avant de commencer pour de vrai. Le code secret n'est pas effacé.";
  danger.appendChild(t3);
  danger.appendChild(btnEffacer);
  danger.appendChild(infoDanger);

  page.insertBefore(commerce, page.firstChild);
  page.insertBefore(options, page.children[1]);
  page.appendChild(danger);
}

creerCartesReglages();
appliquerNom();
appliquerTheme();

if (window.matchMedia) {
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", appliquerTheme);
}

// fin de reglages.js
