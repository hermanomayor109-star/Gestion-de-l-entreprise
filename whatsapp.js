const INDICATIF_RAPPORT = "243";

function nettoyerNumero(texte) {
  let n = String(texte).replace(/[^0-9]/g, "");
  if (n.indexOf("00") === 0) return n.slice(2);
  if (n.indexOf("0") === 0) n = INDICATIF_RAPPORT + n.slice(1);
  return n;
}

function numeroRapport() {
  return localStorage.getItem("numeroRapport") || "";
}

function adresseWhatsApp(texte) {
  return "https://wa.me/" + numeroRapport() + "?text=" + encodeURIComponent(texte);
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
  window.open(adresseWhatsApp(texte), "_blank");
}

function creerCarteWhatsApp() {
  const page = document.getElementById("page-reglages");
  const carte = document.createElement("div");
  carte.className = "carte";

  const titre = document.createElement("h2");
  titre.textContent = "Numéro WhatsApp des rapports";

  const etiquette = document.createElement("label");
  etiquette.textContent = "Numéro avec l'indicatif du pays";

  const champ = document.createElement("input");
  champ.type = "tel";
  champ.placeholder = "Ex : 243812345678";
  champ.value = numeroRapport();

  const etat = document.createElement("div");
  etat.className = "petit";

  function majEtat() {
    const n = numeroRapport();
    etat.textContent = n !== ""
      ? "Les rapports seront envoyés à : +" + n
      : "Aucun numéro enregistré : WhatsApp te laissera choisir le contact à chaque envoi.";
  }

  const enregistrer = document.createElement("button");
  enregistrer.className = "gros espace";
  enregistrer.textContent = "Enregistrer le numéro";
  enregistrer.onclick = function () {
    const brut = champ.value.trim();
    if (brut === "") {
      localStorage.removeItem("numeroRapport");
      majEtat();
      return;
    }
    const n = nettoyerNumero(brut);
    if (n.length < 9 || n.length > 15) {
      alert("Numéro invalide : écris-le avec l'indicatif du pays, par exemple 243812345678.");
      return;
    }
    localStorage.setItem("numeroRapport", n);
    champ.value = n;
    majEtat();
  };

  const tester = document.createElement("button");
  tester.className = "gros gris espace";
  tester.textContent = "Envoyer un message test";
  tester.onclick = function () {
    if (numeroRapport() === "") {
      alert("Enregistre d'abord un numéro.");
      return;
    }
    window.open(adresseWhatsApp("Test : ce numéro recevra les rapports de caisse."), "_blank");
  };

  const effacer = document.createElement("button");
  effacer.className = "gros gris espace";
  effacer.textContent = "Effacer le numéro";
  effacer.onclick = function () {
    localStorage.removeItem("numeroRapport");
    champ.value = "";
    majEtat();
  };

  const aide = document.createElement("div");
  aide.className = "petit";
  aide.textContent = "Écris le numéro sans + ni espaces. S'il commence par 0, l'app ajoute 243 (RDC). " +
    "Les reçus des clients, eux, te laissent toujours choisir le contact.";

  carte.appendChild(titre);
  carte.appendChild(etiquette);
  carte.appendChild(champ);
  carte.appendChild(etat);
  carte.appendChild(enregistrer);
  carte.appendChild(tester);
  carte.appendChild(effacer);
  carte.appendChild(aide);

  let apres = null;
  document.querySelectorAll("#page-reglages .carte").forEach(function (c) {
    const h = c.querySelector("h2");
    if (h && h.textContent === "Mon commerce") apres = c;
  });
  if (apres) {
    apres.parentNode.insertBefore(carte, apres.nextSibling);
  } else {
    page.insertBefore(carte, page.firstChild);
  }
  majEtat();
}

creerCarteWhatsApp();

// fin de whatsapp.js
