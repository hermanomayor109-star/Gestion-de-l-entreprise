function fabriquerSauvegarde() {
  return JSON.stringify({
    version: 2,
    date: new Date().toISOString(),
    taux: taux,
    produits: produits,
    ventes: ventes,
    depenses: depenses
  });
}

function importerDonnees2(evenement) {
  const fichier = evenement.target.files[0];
  if (!fichier) return;
  const lecteur = new FileReader();
  lecteur.onload = function () {
    let data;
    try {
      data = JSON.parse(lecteur.result);
    } catch (e) {
      alert("Ce fichier n'est pas une sauvegarde valide.");
      return;
    }
    if (!sauvegardeValide(data)) {
      alert("Ce fichier n'est pas une sauvegarde de Ma caisse.");
      return;
    }
    const nouvellesDepenses = Array.isArray(data.depenses) ? data.depenses.filter(function (d) {
      return typeof d.id === "number" && typeof d.date === "string" && typeof d.montant === "number";
    }) : [];
    const question = "Remplacer les données actuelles par cette sauvegarde (" +
      data.produits.length + " produit(s), " + data.ventes.length + " vente(s), " +
      nouvellesDepenses.length + " dépense(s)) ?";
    if (!confirm(question)) return;
    produits = data.produits;
    ventes = data.ventes;
    depenses = nouvellesDepenses;
    if (Number(data.taux) > 0) {
      taux = Number(data.taux);
      localStorage.setItem("taux", String(taux));
    }
    sauvegarderDepenses();
    sauvegarder();
    afficher();
    remplirPrix();
    alert("Sauvegarde restaurée.");
  };
  lecteur.readAsText(fichier);
  evenement.target.value = "";
}

function effacerTout2() {
  const reponse = prompt(
    "Cette action efface tous les produits, toutes les ventes et toutes les dépenses. " +
    "Fais d'abord une sauvegarde. Tape EFFACER pour confirmer :"
  );
  if (reponse !== "EFFACER") return;
  produits = [];
  ventes = [];
  depenses = [];
  panier = [];
  sauvegarderPanier();
  afficherPanier();
  sauvegarderDepenses();
  sauvegarder();
  afficher();
  remplirPrix();
  alert("Données effacées.");
}

const champFichier = document.querySelector('#page-reglages input[type="file"]');
if (champFichier) champFichier.onchange = importerDonnees2;

document.querySelectorAll("#page-reglages button").forEach(function (b) {
  if (b.textContent === "Effacer produits et ventes") {
    b.textContent = "Effacer produits, ventes et dépenses";
    b.onclick = effacerTout2;
  }
});

// fin de sauvegarde2.js
