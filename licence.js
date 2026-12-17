const SECRET_ABONNEMENT = "7lIOomFj93ShBgkDvL08ErslADMXIUlR";
const PRIX_TEXTE = "20 $ pour 3 mois";
const PAIEMENT_INFO = "Paiement par Airtel Money, Orange Money ou M-Pesa : l'assistance t'envoie le numéro sur WhatsApp.";
const JOUR = 24 * 60 * 60 * 1000;
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const DUREES = { "2": 7, "3": 30, "4": 90, "5": 180, "6": 365 };

let murOuvert = false;
let murBloquant = false;

function eltL(balise, classe, texte) {
  const e = document.createElement(balise);
  if (classe) e.className = classe;
  if (texte !== undefined) e.textContent = texte;
  return e;
}

function btnL(texte, classe, action) {
  const b = eltL("button", classe, texte);
  b.onclick = action;
  return b;
}

function dateFr(ms) {
  return new Date(ms).toLocaleDateString("fr-FR");
}

function licenceConfiguree() {
  return SECRET_ABONNEMENT.indexOf("CHANGE_MOI") === -1;
}

function idAppareil() {
  let id = localStorage.getItem("idAppareil");
  if (!id) {
    const octets = new Uint8Array(8);
    crypto.getRandomValues(octets);
    let texte = "";
    for (let i = 0; i < octets.length; i++) texte = texte + ALPHABET[octets[i] % 32];
    id = texte.slice(0, 4) + "-" + texte.slice(4);
    localStorage.setItem("idAppareil", id);
  }
  return id;
}

function lireLicence() {
  try {
    return JSON.parse(localStorage.getItem("licence")) || {};
  } catch (erreur) {
    return {};
  }
}

function ecrireLicence(l) {
  localStorage.setItem("licence", JSON.stringify(l));
}

function etatLicence() {
  if (!licenceConfiguree()) return { etat: "libre" };
  const maintenant = Date.now();
  const l = lireLicence();
  if (l.vu && maintenant < l.vu - JOUR) return { etat: "horloge" };
  l.vu = Math.max(l.vu || 0, maintenant);
  ecrireLicence(l);
  if (!l.fin) return { etat: "aucune" };
  if (maintenant > l.fin) return { etat: "expire", fin: l.fin };
  return { etat: "actif", fin: l.fin, jours: Math.ceil((l.fin - maintenant) / JOUR) };
}

function versBase32(octets) {
  let bits = 0;
  let valeur = 0;
  let sortie = "";
  for (let i = 0; i < octets.length; i++) {
    valeur = (valeur << 8) | octets[i];
    bits = bits + 8;
    while (bits >= 5) {
      sortie = sortie + ALPHABET[(valeur >> (bits - 5)) & 31];
      bits = bits - 5;
    }
    valeur = valeur & ((1 << bits) - 1);
  }
  return sortie;
}

async function calculerMac(appareil, plan, serie) {
  const encodeur = new TextEncoder();
  const cle = await crypto.subtle.importKey(
    "raw", encodeur.encode(SECRET_ABONNEMENT), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", cle, encodeur.encode(appareil + "|" + plan + serie));
  return versBase32(new Uint8Array(signature).slice(0, 5));
}

async function activerCode(brut) {
  const code = String(brut).toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (code.length !== 12) {
    return { ok: false, message: "Le code doit avoir 12 caractères (ex : 4K7Q-M2XD-9TPA)." };
  }
  if (!window.crypto || !crypto.subtle) {
    return { ok: false, message: "Ouvre l'app depuis son adresse https pour activer l'abonnement." };
  }
  const plan = code.charAt(0);
  const serie = code.slice(1, 4);
  const mac = code.slice(4);
  const jours = DUREES[plan];
  if (!jours) return { ok: false, message: "Code invalide." };

  try {
    const attendu = await calculerMac(idAppareil(), plan, serie);
    if (mac !== attendu) {
      return { ok: false, message: "Code invalide, ou créé pour un autre appareil." };
    }
  } catch (erreur) {
    return { ok: false, message: "Code invalide." };
  }

  const l = lireLicence();
  const utilises = l.utilises || [];
  const identifiant = plan + serie;
  if (utilises.indexOf(identifiant) !== -1) {
    return { ok: false, message: "Ce code a déjà été utilisé." };
  }
  const maintenant = Date.now();
  const base = l.fin && l.fin > maintenant ? l.fin : maintenant;
  l.fin = base + jours * JOUR;
  l.utilises = utilises.concat([identifiant]);
  l.vu = maintenant;
  ecrireLicence(l);
  return { ok: true, message: "Abonnement activé jusqu'au " + dateFr(l.fin) + "." };
}

const styleLicence = document.createElement("style");
styleLicence.textContent = [
  "#licenceMur { position: fixed; top: 0; left: 0; right: 0; bottom: 0; z-index: 700; background: #f2f4f7; overflow-y: auto; padding: 16px; box-sizing: border-box; }",
  "body.sombre #licenceMur { background: #10151a; }",
  ".ll-boite { max-width: 420px; margin: 20px auto; }",
  ".ll-code { font-family: monospace; font-size: 22px; font-weight: bold; letter-spacing: 2px; text-align: center; padding: 12px; background: #f4f8f5; border-radius: 10px; margin: 8px 0; }",
  "body.sombre .ll-code { background: #232c34; }",
  "#licenceBandeau { display: none; background: #b45309; color: white; text-align: center; padding: 8px 12px; font-size: 13px; cursor: pointer; }"
].join("\n");
document.head.appendChild(styleLicence);

function fermerMur() {
  const m = document.getElementById("licenceMur");
  if (m) m.remove();
  murOuvert = false;
  murBloquant = false;
}

function ouvrirMur(etat, fermable) {
  fermerMur();
  murOuvert = true;
  murBloquant = !fermable;
  const l = lireLicence();

  let titre = "Abonnement requis";
  let texte = "Pour utiliser Ma Caisse, active un abonnement : " + PRIX_TEXTE + ".";
  if (etat === "expire") {
    titre = "Abonnement expiré";
    texte = "Ton abonnement a pris fin le " + dateFr(l.fin) + ". Renouvelle-le (" + PRIX_TEXTE + ") pour continuer.";
  } else if (etat === "horloge") {
    titre = "Heure du téléphone incorrecte";
    texte = "La date ou l'heure de ce téléphone semble avoir été reculée. Remets la date et l'heure automatiques, puis réessaie. Sinon, un nouveau code d'activation débloquera l'app.";
  } else if (etat === "actif") {
    titre = "Mon abonnement";
    texte = "Actif jusqu'au " + dateFr(l.fin) + ". Tu peux déjà ajouter un code pour prolonger.";
  }

  const mur = eltL("div");
  mur.id = "licenceMur";
  const boite = eltL("div", "carte ll-boite");
  boite.appendChild(eltL("h2", "", titre));
  boite.appendChild(eltL("p", "", texte));

  boite.appendChild(eltL("div", "petit", "Ton code appareil (à envoyer avec ton paiement) :"));
  boite.appendChild(eltL("div", "ll-code", idAppareil()));

  if (typeof supportValide === "function" && supportValide()) {
    boite.appendChild(btnL("Demander mon code sur WhatsApp", "gros wa", function () {
      const nom = localStorage.getItem("nomCommerce") || "";
      const message = "Bonjour, je veux activer mon abonnement Ma Caisse (" + PRIX_TEXTE + ").\nCommerce : " +
        nom + "\nCode appareil : " + idAppareil();
      window.open("https://wa.me/" + SUPPORT_WHATSAPP + "?text=" + encodeURIComponent(message), "_blank");
    }));
  }
  boite.appendChild(eltL("div", "petit", PAIEMENT_INFO));

  const champ = eltL("input");
  champ.type = "text";
  champ.placeholder = "Ton code (ex : 4K7Q-M2XD-9TPA)";
  champ.setAttribute("autocapitalize", "characters");
  champ.setAttribute("autocomplete", "off");
  champ.style.cssText = "width:100%; margin-top:14px; padding:14px; font-size:20px; letter-spacing:2px; text-align:center; border:1px solid #ccc; border-radius:10px; box-sizing:border-box;";
  champ.oninput = function () {
    const propre = champ.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);
    champ.value = propre.replace(/(.{4})(?=.)/g, "$1-");
  };
  const message = eltL("div", "petit");

  async function lancerActivation() {
    message.style.color = "";
    message.textContent = "Vérification…";
    const r = await activerCode(champ.value);
    if (r.ok) {
      alert(r.message);
      fermerMur();
      verifierLicence();
    } else {
      message.textContent = r.message;
      message.style.color = "#d93025";
    }
  }
  champ.onkeydown = function (evenement) {
    if (evenement.key === "Enter") lancerActivation();
  };

  boite.appendChild(champ);
  boite.appendChild(btnL("Activer l'abonnement", "gros espace", lancerActivation));
  boite.appendChild(message);

  if (etat === "horloge") {
    boite.appendChild(btnL("Réessayer", "gros gris espace", function () {
      fermerMur();
      verifierLicence();
    }));
  }
  if (etat !== "actif" && typeof exporterDonnees === "function") {
    boite.appendChild(btnL("Télécharger ma sauvegarde", "gros gris espace", exporterDonnees));
    boite.appendChild(eltL("div", "petit", "Tes données restent sur ce téléphone : elles ne sont pas supprimées."));
  }
  if (fermable) {
    boite.appendChild(btnL("Fermer", "gros gris espace", fermerMur));
  }

  mur.appendChild(boite);
  document.body.appendChild(mur);
}

function texteEtat(e) {
  if (e.etat === "libre") return "Vérification d'abonnement non activée (mode libre).";
  if (e.etat === "actif") return "Actif jusqu'au " + dateFr(e.fin) + " · " + e.jours + " jour(s) restant(s).";
  if (e.etat === "expire") return "Expiré le " + dateFr(e.fin) + ".";
  if (e.etat === "horloge") return "Heure du téléphone à corriger.";
  return "Aucun abonnement actif.";
}

function majCarteAbonnement(e) {
  const zone = document.getElementById("etatAbonnement");
  if (!zone) return;
  zone.textContent = texteEtat(e);
  zone.style.color = e.etat === "actif" ? "#1a8f3c" : (e.etat === "libre" ? "" : "#d93025");
}

function majBandeau(e) {
  const b = document.getElementById("licenceBandeau");
  if (!b) return;
  if (e.etat === "actif" && e.jours <= 7) {
    b.textContent = "Abonnement : " + e.jours + " jour(s) restant(s). Touche ici pour renouveler.";
    b.style.display = "block";
  } else {
    b.style.display = "none";
  }
}

function verifierLicence() {
  const e = etatLicence();
  majCarteAbonnement(e);
  majBandeau(e);
  if (e.etat === "libre" || e.etat === "actif") {
    if (murOuvert && murBloquant) fermerMur();
    return;
  }
  if (!murOuvert || !murBloquant) ouvrirMur(e.etat, false);
}

function trouverCarte(titre) {
  let trouvee = null;
  document.querySelectorAll("#page-reglages .carte").forEach(function (c) {
    const h = c.querySelector("h2");
    if (h && h.textContent === titre) trouvee = c;
  });
  return trouvee;
}

function creerCarteAbonnement() {
  const page = document.getElementById("page-reglages");
  const carte = eltL("div", "carte");
  carte.appendChild(eltL("h2", "", "Abonnement"));
  const etat = eltL("div");
  etat.id = "etatAbonnement";
  etat.style.fontWeight = "bold";
  carte.appendChild(etat);
  carte.appendChild(eltL("div", "petit", "Code appareil : " + idAppareil()));
  carte.appendChild(btnL("Entrer un code d'activation / renouveler", "gros espace", function () {
    const e = etatLicence();
    if (e.etat === "libre") {
      alert("La vérification d'abonnement n'est pas encore activée sur cette version.");
      return;
    }
    ouvrirMur(e.etat, true);
  }));
  const apres = trouverCarte("Numéro WhatsApp des rapports") || trouverCarte("Mon commerce");
  if (apres) {
    apres.parentNode.insertBefore(carte, apres.nextSibling);
  } else {
    page.insertBefore(carte, page.firstChild);
  }
}

function creerBandeau() {
  const b = eltL("div");
  b.id = "licenceBandeau";
  b.onclick = function () { ouvrirMur("actif", true); };
  const entete = document.querySelector(".entete");
  entete.parentNode.insertBefore(b, entete.nextSibling);
}

creerBandeau();
creerCarteAbonnement();
verifierLicence();
setInterval(verifierLicence, 60000);
document.addEventListener("visibilitychange", function () {
  if (document.visibilityState === "visible") verifierLicence();
});

// fin de licence.js
