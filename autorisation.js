let autoriseJusqua = 0;
let minuteurBandeau = null;

const PAGES_PROTEGEES = ["mois", "depenses", "reglages"];
const NOMS_PAGES = { mois: "Mois", depenses: "Dépenses", reglages: "Réglages" };
const PROTEGEES = {
  ajouterProduit: "Ajouter un produit",
  modifierProduit: "Modifier un produit",
  reapprovisionner: "Ajouter du stock",
  sortieStock: "Sortir du stock",
  supprimerProduit: "Supprimer un produit",
  supprimer: "Supprimer une vente",
  annulerRecu: "Annuler un reçu",
  effacerJournee: "Effacer les ventes d'une journée",
  supprimerDepense: "Supprimer une dépense",
  supprimerReglement: "Supprimer un paiement de client",
  modifierClient: "Modifier un client",
  supprimerClient: "Supprimer un client",
  payerFournisseur: "Payer un fournisseur",
  supprimerFournisseur: "Supprimer une dette fournisseur",
  toutEffacerDepuisVerrou: "Tout effacer depuis l'écran de code"
};

const styleAuto = document.createElement("style");
styleAuto.textContent = [
  "#autoOverlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; z-index: 1300; background: rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center; padding: 16px; }",
  ".auto-boite { width: 100%; max-width: 360px; margin: 0; }",
  ".auto-boite input { text-align: center; font-size: 22px; letter-spacing: 4px; }",
  "#bandeauChef { display: none; background: #1a8f3c; color: white; text-align: center; padding: 8px 12px; font-size: 13px; cursor: pointer; }"
].join("\n");
document.head.appendChild(styleAuto);

function elA(balise, classe, texte) {
  const e = document.createElement(balise);
  if (classe) e.className = classe;
  if (texte !== undefined) e.textContent = texte;
  return e;
}

function btnA(texte, classe, action) {
  const b = elA("button", classe, texte);
  b.onclick = action;
  return b;
}

function chefCodeDefini() {
  return !!localStorage.getItem("pinChef");
}

function autorisationActive() {
  return Date.now() < autoriseJusqua;
}

function dureeAutorisation() {
  return (Number(localStorage.getItem("dureeAutorisation")) || 2) * 60 * 1000;
}

function journaliser(action, resultat) {
  const liste = JSON.parse(localStorage.getItem("journalChef")) || [];
  liste.push({ quand: Date.now(), action: action, resultat: resultat });
  localStorage.setItem("journalChef", JSON.stringify(liste.slice(-200)));
}

function formatQuand(ms) {
  const d = new Date(ms);
  return String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") +
    " " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
}

function fermerAutorisation() {
  const e = document.getElementById("autoOverlay");
  if (e) e.remove();
}

function ouvrirSaisie(titre, texte, libelle, surValider, surAnnuler) {
  fermerAutorisation();
  const fond = elA("div");
  fond.id = "autoOverlay";
  const boite = elA("div", "carte auto-boite");
  boite.appendChild(elA("h2", "", titre));
  boite.appendChild(elA("p", "petit", texte));

  const champ = elA("input");
  champ.type = "password";
  champ.setAttribute("inputmode", "numeric");
  champ.setAttribute("autocomplete", "off");
  champ.maxLength = 6;
  champ.placeholder = "Code";

  const message = elA("div", "petit");
  message.style.cssText = "color:#d93025; min-height:18px;";

  function valider() {
    const code = champ.value.trim();
    champ.value = "";
    if (code === "") return;
    surValider(code, function (m) { message.textContent = m; });
  }
  champ.onkeydown = function (evenement) {
    if (evenement.key === "Enter") valider();
  };

  boite.appendChild(champ);
  boite.appendChild(message);
  boite.appendChild(btnA(libelle, "gros espace", valider));
  boite.appendChild(btnA("Annuler", "gros gris espace", function () {
    fermerAutorisation();
    if (surAnnuler) surAnnuler();
  }));
  fond.appendChild(boite);
  document.body.appendChild(fond);
  champ.focus();
}

function verifierChef(code) {
  const jusqua = Number(localStorage.getItem("bloqueChefJusqua")) || 0;
  if (Date.now() < jusqua) {
    const reste = Math.ceil((jusqua - Date.now()) / 1000);
    return { ok: false, message: "Trop d'essais. Réessaie dans " + reste + " secondes." };
  }
  if (hacher("chef-" + code) === localStorage.getItem("pinChef")) {
    localStorage.removeItem("essaisChef");
    return { ok: true };
  }
  const essais = (Number(localStorage.getItem("essaisChef")) || 0) + 1;
  if (essais >= 3) {
    localStorage.setItem("bloqueChefJusqua", String(Date.now() + 30000));
    localStorage.removeItem("essaisChef");
    return { ok: false, message: "Code incorrect. Réessaie dans 30 secondes.", bloque: true };
  }
  localStorage.setItem("essaisChef", String(essais));
  return { ok: false, message: "Code incorrect. Il reste " + (3 - essais) + " essai(s)." };
}

function demanderAutorisation(raison, continuer) {
  if (!chefCodeDefini()) {
    continuer();
    return;
  }
  if (autorisationActive()) {
    journaliser(raison, "autorisé (session du chef)");
    continuer();
    return;
  }
  ouvrirSaisie(
    "Autorisation du chef",
    "Action : " + raison + ". Le chef doit entrer son code.",
    "Autoriser",
    function (code, montrer) {
      const r = verifierChef(code);
      if (!r.ok) {
        montrer(r.message);
        journaliser(raison, r.bloque ? "refusé (3 codes faux)" : "code incorrect");
        return;
      }
      autoriseJusqua = Date.now() + dureeAutorisation();
      journaliser(raison, "autorisé");
      fermerAutorisation();
      majBandeauChef();
      continuer();
    },
    function () {
      journaliser(raison, "annulé");
    }
  );
}

function pageActive() {
  return PAGES.find(function (p) {
    const e = document.getElementById("page-" + p);
    return e && e.classList.contains("active");
  });
}

function surFinAutorisation() {
  if (chefCodeDefini() && PAGES_PROTEGEES.indexOf(pageActive()) !== -1) {
    allerAAvantAutorisation("caisse");
  }
}

function texteBandeau() {
  const reste = Math.max(0, Math.ceil((autoriseJusqua - Date.now()) / 1000));
  return "🔓 Autorisation du chef : " + Math.floor(reste / 60) + " min " +
    String(reste % 60).padStart(2, "0") + " s · touche ici pour terminer";
}

function majBandeauChef() {
  const b = document.getElementById("bandeauChef");
  if (!b) return;
  clearInterval(minuteurBandeau);
  if (!autorisationActive()) {
    b.style.display = "none";
    return;
  }
  b.style.display = "block";
  b.textContent = texteBandeau();
  minuteurBandeau = setInterval(function () {
    if (!autorisationActive()) {
      clearInterval(minuteurBandeau);
      b.style.display = "none";
      surFinAutorisation();
      return;
    }
    b.textContent = texteBandeau();
  }, 1000);
}

Object.keys(PROTEGEES).forEach(function (nom) {
  const original = window[nom];
  if (typeof original !== "function") return;
  window[nom] = function () {
    const contexte = this;
    const arguments_ = arguments;
    demanderAutorisation(PROTEGEES[nom], function () {
      original.apply(contexte, arguments_);
    });
  };
});

const allerAAvantAutorisation = allerA;
allerA = function (nom) {
  if (chefCodeDefini() && PAGES_PROTEGEES.indexOf(nom) !== -1 && !autorisationActive()) {
    demanderAutorisation("Ouvrir l'onglet " + NOMS_PAGES[nom], function () {
      allerAAvantAutorisation(nom);
    });
    return;
  }
  allerAAvantAutorisation(nom);
};

const ouvrirVerrouAvantAutorisation = ouvrirVerrou;
ouvrirVerrou = function (mode, message) {
  autoriseJusqua = 0;
  fermerAutorisation();
  majBandeauChef();
  ouvrirVerrouAvantAutorisation(mode, message);
};

function definirCodeChef() {
  ouvrirSaisie(
    "Code du chef",
    "Choisis un code de 4 à 6 chiffres, différent du code d'ouverture de l'app. Ne le donne pas aux travailleurs.",
    "Continuer",
    function (premier, montrer) {
      if (!/^[0-9]{4,6}$/.test(premier)) {
        montrer("Le code doit avoir 4 à 6 chiffres.");
        return;
      }
      if (typeof codeHache === "string" && hacher(premier) === codeHache) {
        montrer("Choisis un code différent du code d'ouverture.");
        return;
      }
      ouvrirSaisie("Confirmer le code", "Retape le même code.", "Enregistrer", function (second, montrer2) {
        if (second !== premier) {
          montrer2("Les deux codes sont différents.");
          return;
        }
        localStorage.setItem("pinChef", hacher("chef-" + second));
        autoriseJusqua = Date.now() + dureeAutorisation();
        journaliser("Code du chef défini ou changé", "autorisé");
        fermerAutorisation();
        majBandeauChef();
        majCarteChef();
        alert("Code du chef enregistré. Garde-le pour toi : s'il est oublié, il ne peut pas être retrouvé.");
      });
    }
  );
}

function chercherCarte(titre) {
  let trouvee = null;
  document.querySelectorAll("#page-reglages .carte").forEach(function (c) {
    const h = c.querySelector("h2");
    if (h && h.textContent === titre) trouvee = c;
  });
  return trouvee;
}

function majCarteChef() {
  const etat = document.getElementById("etatChef");
  if (!etat) return;
  const actif = chefCodeDefini();
  etat.textContent = actif ? "Protection activée" : "Protection désactivée (tout le monde peut tout modifier)";
  etat.style.color = actif ? "#1a8f3c" : "#b45309";
  document.getElementById("btnDefinirChef").textContent = actif ? "Changer le code du chef" : "Créer le code du chef";
  document.getElementById("btnRetirerChef").style.display = actif ? "block" : "none";

  const liste = document.getElementById("journalChef");
  liste.innerHTML = "";
  const entrees = (JSON.parse(localStorage.getItem("journalChef")) || []).slice(-30).reverse();
  if (entrees.length === 0) liste.appendChild(elA("li", "", "Aucune opération pour le moment."));
  entrees.forEach(function (e) {
    liste.appendChild(elA("li", "", formatQuand(e.quand) + " · " + e.action + " · " + e.resultat));
  });
}

function creerCarteChef() {
  const page = document.getElementById("page-reglages");
  const carte = elA("div", "carte");
  carte.appendChild(elA("h2", "", "Protection du chef"));

  const etat = elA("div");
  etat.id = "etatChef";
  etat.style.fontWeight = "bold";
  carte.appendChild(etat);
  carte.appendChild(elA("div", "petit",
    "Avec un code du chef, les travailleurs ne peuvent plus modifier le stock, annuler ou supprimer des ventes, " +
    "ni ouvrir Mois, Dépenses et Réglages, sans que le chef entre son code. " +
    "Les travailleurs utilisent le code d'ouverture de l'app."));

  const etiquette = elA("label", "", "Durée de l'autorisation après le code du chef");
  etiquette.style.marginTop = "12px";
  const duree = elA("select");
  [["1", "1 minute"], ["2", "2 minutes"], ["5", "5 minutes"], ["10", "10 minutes"]].forEach(function (o) {
    const opt = elA("option", "", o[1]);
    opt.value = o[0];
    duree.appendChild(opt);
  });
  duree.value = String(Number(localStorage.getItem("dureeAutorisation")) || 2);
  duree.onchange = function () {
    localStorage.setItem("dureeAutorisation", duree.value);
  };

  const definir = btnA("", "gros espace", function () {
    if (chefCodeDefini()) {
      demanderAutorisation("Changer le code du chef", definirCodeChef);
    } else {
      definirCodeChef();
    }
  });
  definir.id = "btnDefinirChef";

  const retirer = btnA("Désactiver la protection", "gros gris espace", function () {
    demanderAutorisation("Désactiver la protection", function () {
      localStorage.removeItem("pinChef");
      autoriseJusqua = 0;
      majBandeauChef();
      majCarteChef();
    });
  });
  retirer.id = "btnRetirerChef";

  const titreJournal = elA("h2", "", "Journal de sécurité");
  titreJournal.style.marginTop = "16px";
  const liste = elA("ul");
  liste.id = "journalChef";

  carte.appendChild(etiquette);
  carte.appendChild(duree);
  carte.appendChild(definir);
  carte.appendChild(retirer);
  carte.appendChild(titreJournal);
  carte.appendChild(liste);

  const apres = chercherCarte("Sécurité") || chercherCarte("Mon commerce");
  if (apres) {
    apres.parentNode.insertBefore(carte, apres.nextSibling);
  } else {
    page.insertBefore(carte, page.firstChild);
  }
}

function creerBandeauChef() {
  const b = elA("div");
  b.id = "bandeauChef";
  b.onclick = function () {
    autoriseJusqua = 0;
    majBandeauChef();
    surFinAutorisation();
  };
  const entete = document.querySelector(".entete");
  entete.parentNode.insertBefore(b, entete.nextSibling);
}

const afficherAvantChef = afficher;
afficher = function () {
  afficherAvantChef();
  majCarteChef();
};

creerBandeauChef();
creerCarteChef();
majCarteChef();

// fin de autorisation.js
