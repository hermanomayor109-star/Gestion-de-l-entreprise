function hacher(code) {
  const texte = "caisse-" + code;
  let h = 5381;
  for (let i = 0; i < texte.length; i++) {
    h = ((h << 5) + h + texte.charCodeAt(i)) | 0;
  }
  return String(h);
}

function messageVerrou(texte) {
  document.getElementById("verrouMessage").textContent = texte;
}

function estVerrouille() {
  return document.getElementById("verrou").style.display === "flex";
}

function ouvrirVerrou(mode, message) {
  modeVerrou = mode;
  document.getElementById("verrou").style.display = "flex";
  document.getElementById("codeSaisi").value = "";
  document.getElementById("boutonAnnuler").style.display = enChangement ? "block" : "none";
  messageVerrou(message);
  clearTimeout(minuteur);
  document.getElementById("codeSaisi").focus();
}

function verrouiller() {
  enChangement = false;
  if (!codeHache) {
    ouvrirVerrou("creation", "Crée ton code secret (4 à 6 chiffres)");
  } else {
    ouvrirVerrou("saisie", "Entre ton code secret");
  }
}

function deverrouiller() {
  enChangement = false;
  document.getElementById("verrou").style.display = "none";
  document.getElementById("codeSaisi").value = "";
  relancerMinuteur();
}

function changerCode() {
  enChangement = true;
  if (codeHache) {
    ouvrirVerrou("ancien", "Entre ton code actuel");
  } else {
    ouvrirVerrou("creation", "Crée ton code secret (4 à 6 chiffres)");
  }
}

function relancerMinuteur() {
  clearTimeout(minuteur);
  if (!codeHache) return;
  minuteur = setTimeout(verrouiller, DELAI_INACTIVITE);
}

["click", "touchstart", "keydown"].forEach(function (nom) {
  document.addEventListener(nom, function () {
    if (!estVerrouille()) relancerMinuteur();
  });
});

function verifierCode(code) {
  const jusqua = Number(localStorage.getItem("bloqueJusqua")) || 0;
  if (Date.now() < jusqua) {
    const reste = Math.ceil((jusqua - Date.now()) / 1000);
    messageVerrou("Trop d'essais. Réessaie dans " + reste + " secondes.");
    return false;
  }
  if (hacher(code) === codeHache) {
    localStorage.removeItem("essais");
    return true;
  }
  let essais = (Number(localStorage.getItem("essais")) || 0) + 1;
  if (essais >= 3) {
    localStorage.setItem("bloqueJusqua", String(Date.now() + 30000));
    localStorage.removeItem("essais");
    messageVerrou("Code incorrect. Réessaie dans 30 secondes.");
  } else {
    localStorage.setItem("essais", String(essais));
    messageVerrou("Code incorrect. Il reste " + (3 - essais) + " essai(s).");
  }
  return false;
}

function validerCode() {
  const champ = document.getElementById("codeSaisi");
  const code = champ.value.trim();
  champ.value = "";
  if (code === "") return;

  if (modeVerrou === "saisie") {
    if (verifierCode(code)) deverrouiller();
    return;
  }

  if (modeVerrou === "ancien") {
    if (verifierCode(code)) {
      modeVerrou = "creation";
      messageVerrou("Entre ton nouveau code (4 à 6 chiffres)");
    }
    return;
  }

  if (modeVerrou === "creation") {
    if (!/^[0-9]{4,6}$/.test(code)) {
      messageVerrou("Le code doit avoir 4 à 6 chiffres.");
      return;
    }
    premierCode = code;
    modeVerrou = "confirmation";
    messageVerrou("Retape le même code pour confirmer");
    return;
  }

  if (modeVerrou === "confirmation") {
    if (code !== premierCode) {
      premierCode = "";
      modeVerrou = "creation";
      messageVerrou("Les deux codes sont différents. Entre ton code (4 à 6 chiffres).");
      return;
    }
    codeHache = hacher(code);
    localStorage.setItem("pin", codeHache);
    premierCode = "";
    deverrouiller();
  }
}

// fin de verrou.js
