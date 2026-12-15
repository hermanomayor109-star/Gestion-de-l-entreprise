let invitation = null;
let banniere = null;

function creerBanniere() {
  banniere = document.createElement("div");
  banniere.style.cssText = "display:none; background:#b45309; color:white; text-align:center; padding:6px 12px; font-size:13px;";
  banniere.textContent = "Mode hors connexion : tes ventes restent enregistrées sur ce téléphone.";
  const entete = document.querySelector(".entete");
  entete.parentNode.insertBefore(banniere, entete.nextSibling);
}

function majConnexion() {
  banniere.style.display = navigator.onLine ? "none" : "block";
}

function estInstallee() {
  return window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;
}

function majCarteInstall() {
  const bouton = document.getElementById("boutonInstaller");
  const info = document.getElementById("infoInstaller");
  if (estInstallee()) {
    bouton.style.display = "none";
    info.textContent = "✔ L'application est installée sur ce téléphone.";
  } else if (invitation) {
    bouton.style.display = "block";
    info.textContent = "Installe l'app pour l'ouvrir comme une vraie application, même sans internet.";
  } else {
    bouton.style.display = "none";
    info.textContent = "Pour installer : ouvre le menu de Chrome (les trois points), puis touche « Installer l'application » ou « Ajouter à l'écran d'accueil ».";
  }
}

function installer() {
  if (!invitation) return;
  invitation.prompt();
  invitation.userChoice.then(function () {
    invitation = null;
    majCarteInstall();
  });
}

function creerCarteInstall() {
  const page = document.getElementById("page-reglages");
  const carte = document.createElement("div");
  carte.className = "carte";

  const titre = document.createElement("h2");
  titre.textContent = "Application";

  const info = document.createElement("div");
  info.className = "petit";
  info.id = "infoInstaller";

  const bouton = document.createElement("button");
  bouton.id = "boutonInstaller";
  bouton.className = "gros espace";
  bouton.textContent = "Installer l'application";
  bouton.style.display = "none";
  bouton.onclick = installer;

  carte.appendChild(titre);
  carte.appendChild(info);
  carte.appendChild(bouton);
  page.insertBefore(carte, page.lastElementChild);
}

window.addEventListener("beforeinstallprompt", function (evenement) {
  evenement.preventDefault();
  invitation = evenement;
  majCarteInstall();
});

window.addEventListener("appinstalled", function () {
  invitation = null;
  majCarteInstall();
});

window.addEventListener("online", majConnexion);
window.addEventListener("offline", majConnexion);

creerBanniere();
majConnexion();
creerCarteInstall();
majCarteInstall();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", function () {
    navigator.serviceWorker.register("sw.js").catch(function (erreur) {
      console.log("Service worker non enregistré", erreur);
    });
  });
}

// fin de pwa.js
	
