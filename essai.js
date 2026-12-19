const ESSAI_JOURS = 7;

etatLicence = function () {
  if (!licenceConfiguree()) return { etat: "libre" };
  const maintenant = Date.now();
  const l = lireLicence();
  if (l.vu && maintenant < l.vu - JOUR) return { etat: "horloge" };
  if (!l.fin && !l.debutEssai) {
    l.debutEssai = maintenant;
    l.fin = maintenant + ESSAI_JOURS * JOUR;
    l.essai = true;
  }
  l.vu = Math.max(l.vu || 0, maintenant);
  ecrireLicence(l);
  if (!l.fin) return { etat: "aucune" };
  if (maintenant > l.fin) return { etat: "expire", fin: l.fin, essai: !!l.essai };
  return {
    etat: "actif", fin: l.fin, jours: Math.ceil((l.fin - maintenant) / JOUR), essai: !!l.essai
  };
};

texteEtat = function (e) {
  if (e.etat === "libre") return "Vérification d'abonnement non activée (mode libre).";
  if (e.etat === "actif" && e.essai) {
    return "Essai gratuit · " + e.jours + " jour(s) restant(s) (jusqu'au " + dateFr(e.fin) + ").";
  }
  if (e.etat === "actif") {
    return "Actif jusqu'au " + dateFr(e.fin) + " · " + e.jours + " jour(s) restant(s).";
  }
  if (e.etat === "expire" && e.essai) return "Essai gratuit terminé le " + dateFr(e.fin) + ".";
  if (e.etat === "expire") return "Expiré le " + dateFr(e.fin) + ".";
  if (e.etat === "horloge") return "Heure du téléphone à corriger.";
  return "Aucun abonnement actif.";
};

majBandeau = function (e) {
  const b = document.getElementById("licenceBandeau");
  if (!b) return;
  if (e.etat === "actif" && e.essai) {
    b.textContent = "Essai gratuit : " + e.jours + " jour(s) restant(s). Touche ici pour activer un abonnement.";
    b.style.background = "#1565c0";
    b.style.display = "block";
  } else if (e.etat === "actif" && e.jours <= 7) {
    b.textContent = "Abonnement : " + e.jours + " jour(s) restant(s). Touche ici pour renouveler.";
    b.style.background = "";
    b.style.display = "block";
  } else {
    b.style.display = "none";
  }
};

const activerCodeAvantEssai = activerCode;
activerCode = async function (brut) {
  const resultat = await activerCodeAvantEssai(brut);
  if (resultat.ok) {
    const l = lireLicence();
    l.essai = false;
    ecrireLicence(l);
  }
  return resultat;
};

const ouvrirMurAvantEssai = ouvrirMur;
ouvrirMur = function (etat, fermable) {
  ouvrirMurAvantEssai(etat, fermable);
  const l = lireLicence();
  if (!l.essai) return;
  const p = document.querySelector("#licenceMur p");
  if (!p) return;
  if (etat === "expire") {
    p.textContent = "Ton essai gratuit de " + ESSAI_JOURS + " jours est terminé. Pour continuer à utiliser Ma Caisse, active un abonnement : " +
      PRIX_TEXTE + ". Tes données restent sur ce téléphone.";
  } else if (etat === "actif") {
    p.textContent = "Essai gratuit jusqu'au " + dateFr(l.fin) + ". Pour continuer ensuite, active un abonnement : " +
      PRIX_TEXTE + ".";
  }
};

verifierLicence();

// fin de essai.js
