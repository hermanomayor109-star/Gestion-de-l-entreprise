let validationEnCours = false;

const styleSilence = document.createElement("style");
styleSilence.textContent = "#messageVente { position: fixed; left: 16px; right: 16px; bottom: 80px; z-index: 950; background: #1a8f3c; color: white; padding: 12px 16px; border-radius: 12px; text-align: center; font-size: 15px; box-shadow: 0 2px 10px rgba(0,0,0,0.3); }";
document.head.appendChild(styleSilence);

function afficherMessageVente(texte) {
  const ancien = document.getElementById("messageVente");
  if (ancien) ancien.remove();
  const e = document.createElement("div");
  e.id = "messageVente";
  e.textContent = texte;
  document.body.appendChild(e);
  setTimeout(function () {
    if (e.parentNode) e.remove();
  }, 3000);
}

function lignesDuRecu(numero) {
  return ventes.filter(function (v) { return v.recu === numero; });
}

function texteVenteChef(numero) {
  const lignes = lignesDuRecu(numero);
  if (lignes.length === 0) return "";
  const nom = localStorage.getItem("nomCommerce") || "Ma caisse";
  const premiere = lignes[0];
  let total = 0;
  let texte = "Vente validée - " + nom + "\n";
  texte = texte + "Reçu N° " + numeroRecu(numero) + " · " + formatDate(premiere.date) + " " + premiere.heure + "\n";
  lignes.forEach(function (v) {
    const m = montantDe(v);
    total = total + m;
    texte = texte + "- " + v.nom + " x" + v.quantite + " à " + fc(v.prix) + " = " + fc(m) + "\n";
  });
  texte = texte + "TOTAL : " + fc(total) + " (" + premiere.paiement + ")";
  if (typeof clients !== "undefined" && typeof premiere.clientId === "number") {
    const c = clients.find(function (x) { return x.id === premiere.clientId; });
    if (c) texte = texte + "\nClient : " + c.nom;
  }
  return texte;
}

function envoiAutoActive() {
  return localStorage.getItem("envoiAutoVente") === "1";
}

const ouvrirRecuAvantSilence = ouvrirRecu;
ouvrirRecu = function (numero) {
  if (!validationEnCours) {
    ouvrirRecuAvantSilence(numero);
    return;
  }
  let total = 0;
  lignesDuRecu(numero).forEach(function (v) { total = total + montantDe(v); });
  afficherMessageVente("✔ Vente enregistrée · Reçu N° " + numeroRecu(numero) + " · " + fc(total));
  if (envoiAutoActive()) {
    const texte = texteVenteChef(numero);
    const adresse = typeof adresseWhatsApp === "function"
      ? adresseWhatsApp(texte)
      : "https://wa.me/?text=" + encodeURIComponent(texte);
    window.open(adresse, "_blank");
  }
};

const validerAvantSilence = validerPanier;
function validerSilencieux() {
  validationEnCours = true;
  try {
    validerAvantSilence();
  } finally {
    validationEnCours = false;
  }
}
validerPanier = validerSilencieux;
document.querySelectorAll("#cartePanier button").forEach(function (b) {
  if (b.textContent === "Valider la vente") b.onclick = validerSilencieux;
});

function creerCarteEnvoi() {
  const page = document.getElementById("page-reglages");
  const carte = document.createElement("div");
  carte.className = "carte";

  const titre = document.createElement("h2");
  titre.textContent = "Suivi des ventes par le chef";

  const etiquette = document.createElement("label");
  etiquette.textContent = "À chaque vente validée";

  const select = document.createElement("select");
  [["0", "Ne rien envoyer (la vente est seulement enregistrée)"],
   ["1", "Préparer un message WhatsApp pour le chef"]].forEach(function (o) {
    const opt = document.createElement("option");
    opt.value = o[0];
    opt.textContent = o[1];
    select.appendChild(opt);
  });
  select.value = envoiAutoActive() ? "1" : "0";
  select.onchange = function () {
    localStorage.setItem("envoiAutoVente", select.value);
  };

  const note = document.createElement("div");
  note.className = "petit";
  note.textContent = "WhatsApp s'ouvre avec le message prêt : il reste à toucher Envoyer. " +
    "Le numéro du chef se règle dans la carte « Numéro WhatsApp des rapports ».";

  carte.appendChild(titre);
  carte.appendChild(etiquette);
  carte.appendChild(select);
  carte.appendChild(note);

  let apres = null;
  document.querySelectorAll("#page-reglages .carte").forEach(function (c) {
    const h = c.querySelector("h2");
    if (h && (h.textContent === "Numéro WhatsApp des rapports" || (h.textContent === "Mon commerce" && !apres))) apres = c;
  });
  if (apres) {
    apres.parentNode.insertBefore(carte, apres.nextSibling);
  } else {
    page.insertBefore(carte, page.firstChild);
  }
}

creerCarteEnvoi();

// fin de silence.js

