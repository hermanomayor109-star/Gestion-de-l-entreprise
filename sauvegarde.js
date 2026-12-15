function nomFichier() {
  return "sauvegarde-caisse-" + aujourdhui() + ".json";
}

function fabriquerSauvegarde() {
  return JSON.stringify({
    version: 1,
    date: new Date().toISOString(),
    taux: taux,
    produits: produits,
    ventes: ventes
  });
}

function afficherInfoSauvegarde() {
  const d = localStorage.getItem("derniereSauvegarde");
  const info = document.getElementById("infoSauvegarde");
  if (d) {
    info.textContent = "Dernière sauvegarde : " + new Date(d).toLocaleString("fr-FR") +
      ". Le code secret n'est pas inclus dans la sauvegarde.";
  } else {
    info.textContent = "Aucune sauvegarde pour le moment. Fais-en une régulièrement ! " +
      "Le code secret n'est pas inclus dans la sauvegarde.";
  }
}

function marquerSauvegarde() {
  localStorage.setItem("derniereSauvegarde", new Date().toISOString());
  afficherInfoSauvegarde();
}

function exporterDonnees() {
  const blob = new Blob([fabriquerSauvegarde()], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const lien = document.createElement("a");
  lien.href = url;
  lien.download = nomFichier();
  document.body.appendChild(lien);
  lien.click();
  lien.remove();
  setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  marquerSauvegarde();
}

function partagerDonnees() {
  const fichier = new File([fabriquerSauvegarde()], nomFichier(), { type: "application/json" });
  if (navigator.canShare && navigator.canShare({ files: [fichier] })) {
    navigator.share({ files: [fichier], title: "Sauvegarde Ma caisse" })
      .then(marquerSauvegarde)
      .catch(function () {});
  } else {
    alert("Le partage n'est pas disponible ici. Utilise « Télécharger la sauvegarde ».");
  }
}

function sauvegardeValide(data) {
  if (!data || !Array.isArray(data.produits) || !Array.isArray(data.ventes)) return false;
  const produitsOk = data.produits.every(function (p) {
    return typeof p.id === "number" && typeof p.nom === "string" &&
      typeof p.prix === "number" && typeof p.stock === "number";
  });
  const ventesOk = data.ventes.every(function (v) {
    return typeof v.id === "number" && typeof v.date === "string" &&
      typeof v.nom === "string" && typeof v.quantite === "number" &&
      typeof v.prix === "number" && typeof v.paiement === "string";
  });
  return produitsOk && ventesOk;
}

function importerDonnees(evenement) {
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
    const question = "Remplacer les données actuelles par cette sauvegarde (" +
      data.produits.length + " produit(s), " + data.ventes.length + " vente(s)) ?";
    if (!confirm(question)) return;
    produits = data.produits;
    ventes = data.ventes;
    if (Number(data.taux) > 0) {
      taux = Number(data.taux);
      localStorage.setItem("taux", String(taux));
    }
    sauvegarder();
    afficher();
    remplirPrix();
    alert("Sauvegarde restaurée.");
  };
  lecteur.readAsText(fichier);
  evenement.target.value = "";
}

function bouton(texte, classe, action) {
  const b = document.createElement("button");
  b.textContent = texte;
  b.className = classe;
  b.onclick = action;
  return b;
}

function creerCarteSauvegarde() {
  const page = document.getElementById("page-reglages");
  const carte = document.createElement("div");
  carte.className = "carte";

  const titre = document.createElement("h2");
  titre.textContent = "Sauvegarde des données";

  const info = document.createElement("div");
  info.className = "petit";
  info.id = "infoSauvegarde";

  const champ = document.createElement("input");
  champ.type = "file";
  champ.accept = ".json,application/json";
  champ.style.display = "none";
  champ.onchange = importerDonnees;

  carte.appendChild(titre);
  carte.appendChild(info);
  carte.appendChild(bouton("Télécharger la sauvegarde", "gros espace", exporterDonnees));
  carte.appendChild(bouton("Partager la sauvegarde", "gros gris espace", partagerDonnees));
  carte.appendChild(bouton("Restaurer une sauvegarde", "gros gris espace", function () { champ.click(); }));
  carte.appendChild(champ);
  page.appendChild(carte);
}

creerCarteSauvegarde();
afficherInfoSauvegarde();

// fin de sauvegarde.js

