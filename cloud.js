const BASE_SDK = "https://www.gstatic.com/firebasejs/13.5.1/";
const CONFIG_FIREBASE = {
  apiKey: "AIzaSyA9TvKG5nMXEkFwQJflh3DSgZm5Vz_pyaE",
  authDomain: "ma-caisse-123.firebaseapp.com",
  projectId: "ma-caisse-123",
  storageBucket: "ma-caisse-123.firebasestorage.app",
  messagingSenderId: "720539808593",
  appId: "1:720539808593:web:698cab3ee60c9c5bfed970"
};

let A = null;
let S = null;
let auth = null;
let db = null;
let utilisateur = null;
let enCours = false;
let reessayer = false;
let minuteurEnvoi = null;
let moisCloud = null;
const dernierEnvoi = {};

const sauvegarderOrigine = sauvegarder;
const changerTauxOrigine = changerTaux;
const appliquerNomOrigine = appliquerNom;

const cloud = {
  surEtat: function () {},
  surUtilisateur: function () {}
};
window.cloud = cloud;

function marquerModification() {
  localStorage.setItem("majLe", String(Date.now()));
  planifierEnvoi();
}

sauvegarder = function () {
  sauvegarderOrigine();
  marquerModification();
};

changerTaux = function () {
  changerTauxOrigine();
  marquerModification();
};

appliquerNom = function () {
  appliquerNomOrigine();
  marquerModification();
};

function planifierEnvoi() {
  if (!utilisateur) return;
  clearTimeout(minuteurEnvoi);
  minuteurEnvoi = setTimeout(synchroniser, 2000);
}

function reinitialiserEtatEnvoi() {
  Object.keys(dernierEnvoi).forEach(function (cle) { delete dernierEnvoi[cle]; });
  moisCloud = null;
}

function refDonnees(nom) {
  return S.doc(db, "users", utilisateur.uid, "donnees", nom);
}

function refVentes() {
  return S.collection(db, "users", utilisateur.uid, "ventes");
}

function heureCourte() {
  return new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
}

function avecDelai(promesse, ms) {
  return Promise.race([
    promesse,
    new Promise(function (resolve, reject) {
      setTimeout(function () { reject(new Error("delai depasse")); }, ms);
    })
  ]);
}

async function pousserVersCloud() {
  let maj = Number(localStorage.getItem("majLe")) || 0;
  if (maj === 0) {
    maj = Date.now();
    localStorage.setItem("majLe", String(maj));
  }
  const copie = JSON.parse(JSON.stringify({ produits: produits, ventes: ventes }));
  const profil = { taux: taux, nomCommerce: localStorage.getItem("nomCommerce") || "" };
  const parMois = {};
  copie.ventes.forEach(function (v) {
    const m = String(v.date).slice(0, 7);
    if (!parMois[m]) parMois[m] = [];
    parMois[m].push(v);
  });

  if (moisCloud === null) {
    const existants = await S.getDocs(refVentes());
    moisCloud = [];
    existants.forEach(function (d) { moisCloud.push(d.id); });
  }

  const lot = S.writeBatch(db);
  const nouveaux = {};

  function ecrire(cle, ref, contenu) {
    const texte = JSON.stringify(contenu);
    if (dernierEnvoi[cle] === texte) return;
    lot.set(ref, contenu);
    nouveaux[cle] = texte;
  }

  ecrire("produits", refDonnees("produits"), { liste: copie.produits });
  ecrire("profil", refDonnees("profil"), profil);
  Object.keys(parMois).forEach(function (m) {
    ecrire("ventes-" + m, S.doc(db, "users", utilisateur.uid, "ventes", m), { liste: parMois[m] });
  });
  moisCloud.forEach(function (m) {
    if (!parMois[m]) {
      lot.delete(S.doc(db, "users", utilisateur.uid, "ventes", m));
      nouveaux["ventes-" + m] = null;
    }
  });
  lot.set(refDonnees("meta"), { majLe: maj });

  await lot.commit();

  Object.keys(nouveaux).forEach(function (cle) {
    if (nouveaux[cle] === null) {
      delete dernierEnvoi[cle];
    } else {
      dernierEnvoi[cle] = nouveaux[cle];
    }
  });
  moisCloud = Object.keys(parMois);
}

async function tirerDuCloud(majCloud) {
  const reponses = await Promise.all([
    S.getDoc(refDonnees("produits")),
    S.getDoc(refDonnees("profil")),
    S.getDocs(refVentes())
  ]);
  const docProduits = reponses[0];
  const docProfil = reponses[1];
  const docsVentes = reponses[2];

  produits = docProduits.exists() ? (docProduits.data().liste || []) : [];

  const nouvelles = [];
  const mois = [];
  docsVentes.forEach(function (d) {
    mois.push(d.id);
    (d.data().liste || []).forEach(function (v) { nouvelles.push(v); });
  });
  nouvelles.sort(function (a, b) { return a.id - b.id; });
  ventes = nouvelles;

  if (docProfil.exists()) {
    const p = docProfil.data();
    if (Number(p.taux) > 0) {
      taux = Number(p.taux);
      localStorage.setItem("taux", String(taux));
    }
    localStorage.setItem("nomCommerce", p.nomCommerce || "");
  }

  sauvegarderOrigine();
  localStorage.setItem("majLe", String(majCloud));
  reinitialiserEtatEnvoi();
  moisCloud = mois;
  appliquerNomOrigine();
  afficher();
  remplirPrix();
}

async function operationSynchro() {
  const meta = await S.getDoc(refDonnees("meta"));
  const majLocale = Number(localStorage.getItem("majLe")) || 0;
  if (!meta.exists()) {
    await pousserVersCloud();
    return;
  }
  const majCloud = Number(meta.data().majLe) || 0;
  if (majCloud > majLocale) {
    await tirerDuCloud(majCloud);
  } else if (majLocale > majCloud) {
    await pousserVersCloud();
  }
}

async function synchroniser() {
  if (!utilisateur) return false;
  if (enCours) {
    reessayer = true;
    return false;
  }
  enCours = true;
  let reussi = false;
  cloud.surEtat("Synchronisation…");
  try {
    await avecDelai(operationSynchro(), 20000);
    cloud.surEtat("✔ Synchronisé à " + heureCourte());
    reussi = true;
  } catch (erreur) {
    console.log("Synchronisation impossible", erreur);
    cloud.surEtat(navigator.onLine
      ? "Non synchronisé (erreur). Nouvel essai à la prochaine modification."
      : "Hors connexion : tes données seront envoyées au retour d'internet.");
  }
  enCours = false;
  if (reessayer) {
    reessayer = false;
    planifierEnvoi();
  }
  return reussi;
}

function effacerLocal() {
  produits = [];
  ventes = [];
  taux = TAUX_DEFAUT;
  sauvegarderOrigine();
  localStorage.removeItem("taux");
  localStorage.removeItem("nomCommerce");
  localStorage.removeItem("majLe");
  reinitialiserEtatEnvoi();
  appliquerNomOrigine();
  afficher();
  remplirPrix();
}

async function apresConnexion(user) {
  utilisateur = user;
  reinitialiserEtatEnvoi();
  const uidLocal = localStorage.getItem("uidLocal");
  if (uidLocal && uidLocal !== user.uid) {
    effacerLocal();
  } else if (!uidLocal && (produits.length > 0 || ventes.length > 0)) {
    const meta = await S.getDoc(refDonnees("meta"));
    if (meta.exists()) {
      localStorage.setItem("copieAvantCompte", JSON.stringify({ produits: produits, ventes: ventes }));
      effacerLocal();
    } else if (confirm("Envoyer les produits et les ventes de ce téléphone vers ton compte " + user.email + " ?")) {
      localStorage.setItem("majLe", String(Date.now()));
    } else {
      effacerLocal();
    }
  }
  localStorage.setItem("uidLocal", user.uid);
}

cloud.synchroniser = synchroniser;

cloud.connecter = function () {
  return A.signInWithPopup(auth, new A.GoogleAuthProvider());
};

cloud.deconnecter = async function () {
  clearTimeout(minuteurEnvoi);
  let attente = 0;
  while (enCours && attente < 10) {
    await new Promise(function (resolve) { setTimeout(resolve, 500); });
    attente = attente + 1;
  }
  const reussi = await synchroniser();
  if (!reussi && !confirm("La dernière synchronisation a échoué : des données récentes pourraient être perdues. Se déconnecter quand même ?")) {
    return;
  }
  await A.signOut(auth);
  utilisateur = null;
  effacerLocal();
  localStorage.removeItem("uidLocal");
};

cloud.demarrer = async function () {
  try {
    const modules = await Promise.all([
      import(BASE_SDK + "firebase-app.js"),
      import(BASE_SDK + "firebase-auth.js"),
      import(BASE_SDK + "firebase-firestore.js")
    ]);
    A = modules[1];
    S = modules[2];
    const app = modules[0].initializeApp(CONFIG_FIREBASE);
    auth = A.getAuth(app);
    db = S.getFirestore(app);
  } catch (erreur) {
    console.log("Firebase indisponible", erreur);
    cloud.surUtilisateur({ etat: "indisponible", dejaUtilise: !!localStorage.getItem("uidLocal") });
    return;
  }

  A.onAuthStateChanged(auth, async function (user) {
    if (!user) {
      utilisateur = null;
      cloud.surUtilisateur({ etat: "deconnecte" });
      return;
    }
    try {
      await apresConnexion(user);
    } catch (erreur) {
      console.log("Erreur après connexion", erreur);
      utilisateur = user;
    }
    cloud.surUtilisateur({ etat: "connecte", email: user.email });
    synchroniser();
  });

  window.addEventListener("online", synchroniser);
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") synchroniser();
  });
};

// fin de cloud.js
