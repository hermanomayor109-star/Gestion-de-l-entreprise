const style = document.createElement("style");
style.textContent = [
  "#ecranConnexion { display: flex; position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: #f2f4f7; z-index: 2000; align-items: center; justify-content: center; padding: 16px; }",
  "body.sombre #ecranConnexion { background: #10151a; }",
  "#ecranConnexion .verrou-boite p { margin: 0 0 14px 0; color: #555; font-size: 14px; }",
  "body.sombre #ecranConnexion .verrou-boite p { color: #9aa7b2; }",
  "#messageConnexion { color: #d93025; font-size: 13px; margin-top: 12px; }"
].join("\n");
document.head.appendChild(style);

function texteErreur(erreur) {
  const code = erreur && erreur.code ? erreur.code : "";
  if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
    return "Connexion annulée.";
  }
  if (code === "auth/popup-blocked") {
    return "Chrome a bloqué la fenêtre. Autorise les pop-up pour ce site, puis réessaie.";
  }
  if (code === "auth/unauthorized-domain") {
    return "Ce site n'est pas autorisé : ajoute son domaine dans Firebase (Authentification, Paramètres, Domaines autorisés).";
  }
  if (code === "auth/operation-not-allowed") {
    return "La connexion Google n'est pas activée dans Firebase (Authentification, Méthode de connexion).";
  }
  if (code === "auth/network-request-failed") {
    return "Pas de connexion internet.";
  }
  return "Erreur de connexion" + (code ? " (" + code + ")" : "") + ".";
}

const ecran = document.createElement("div");
ecran.id = "ecranConnexion";

const boite = document.createElement("div");
boite.className = "verrou-boite";

const titre = document.createElement("h1");
titre.textContent = "Ma caisse";

const texte = document.createElement("p");
texte.textContent = "Chargement…";

const bouton = document.createElement("button");
bouton.className = "gros";
bouton.textContent = "Se connecter avec Google";
bouton.style.display = "none";

const message = document.createElement("div");
message.id = "messageConnexion";

boite.appendChild(titre);
boite.appendChild(texte);
boite.appendChild(bouton);
boite.appendChild(message);
ecran.appendChild(boite);
document.body.appendChild(ecran);

function actionConnexion() {
  message.textContent = "";
  bouton.disabled = true;
  window.cloud.connecter().catch(function (erreur) {
    message.textContent = texteErreur(erreur);
  }).then(function () {
    bouton.disabled = false;
  });
}
bouton.onclick = actionConnexion;

const page = document.getElementById("page-reglages");
const carte = document.createElement("div");
carte.className = "carte";

const titreCarte = document.createElement("h2");
titreCarte.textContent = "Compte";

const emailAffiche = document.createElement("div");
emailAffiche.className = "petit";
emailAffiche.textContent = "Non connecté";

const etatSynchro = document.createElement("div");
etatSynchro.className = "petit";

const boutonSynchro = document.createElement("button");
boutonSynchro.className = "gros espace";
boutonSynchro.textContent = "Synchroniser maintenant";
boutonSynchro.onclick = function () { window.cloud.synchroniser(); };

const boutonSortie = document.createElement("button");
boutonSortie.className = "gros gris espace";
boutonSortie.textContent = "Se déconnecter";
boutonSortie.onclick = function () {
  if (confirm("Se déconnecter ? Tes données sont gardées dans ton compte, mais seront effacées de ce téléphone.")) {
    window.cloud.deconnecter();
  }
};

carte.appendChild(titreCarte);
carte.appendChild(emailAffiche);
carte.appendChild(etatSynchro);
carte.appendChild(boutonSynchro);
carte.appendChild(boutonSortie);
page.insertBefore(carte, page.firstChild);

window.cloud.surEtat = function (valeur) {
  etatSynchro.textContent = valeur;
};

window.cloud.surUtilisateur = function (info) {
  if (info.etat === "connecte") {
    ecran.style.display = "none";
    emailAffiche.textContent = "Connecté : " + info.email;
  } else if (info.etat === "deconnecte") {
    ecran.style.display = "flex";
    emailAffiche.textContent = "Non connecté";
    texte.textContent = "Connecte-toi pour retrouver tes produits et tes ventes sur tous tes téléphones.";
    bouton.textContent = "Se connecter avec Google";
    bouton.style.display = "block";
    bouton.onclick = actionConnexion;
  } else if (info.dejaUtilise) {
    ecran.style.display = "none";
    emailAffiche.textContent = "Mode local (le service en ligne est indisponible)";
  } else {
    texte.textContent = "Internet est nécessaire pour la première connexion.";
    bouton.textContent = "Réessayer";
    bouton.style.display = "block";
    bouton.onclick = function () { location.reload(); };
  }
};

window.cloud.demarrer();

// fin de compte.js

