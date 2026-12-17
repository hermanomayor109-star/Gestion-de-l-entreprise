const SUPPORT_WHATSAPP = "243968761807";

const LOGO = `<svg class="lv-logo" viewBox="0 0 96 96" width="76" height="76"><defs><linearGradient id="lvg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2fb457"/><stop offset="1" stop-color="#0f7a3a"/></linearGradient></defs><rect width="96" height="96" rx="22" fill="url(#lvg)"/><rect x="22" y="32" width="52" height="38" rx="8" fill="none" stroke="#fff" stroke-width="5"/><path d="M26 32 L58 24 Q62 23 62 27 V32" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><rect x="54" y="46" width="22" height="14" rx="6" fill="#fff"/><circle cx="62" cy="53" r="3" fill="#1a8f3c"/></svg>`;
const SHIELD = `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#1a8f3c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/></svg>`;
const BOLT = `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#1a8f3c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/></svg>`;
const PHONE = `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#1a8f3c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2" width="10" height="20" rx="2"/><line x1="11" y1="18" x2="13" y2="18"/></svg>`;
const CADENAS = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#6b7685" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>`;
const OEIL = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>`;
const FLECHE = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
const WA = `<svg viewBox="0 0 32 32" width="36" height="36"><path d="M16 5a11 11 0 0 0-9.5 16.5L5 27l5.700-1.500A11 11 0 1 0 16 5z" fill="none" stroke="#fff" stroke-width="2.200"/><path d="M12 11c0 5 4 9 9 9l1.500-2.500-3-1.500-1 1c-1.500-.5-3-2-3.500-3.500l1-1-1.500-3z" fill="#fff"/></svg>`;

const styleVerrou = document.createElement("style");
styleVerrou.textContent = `
#verrou { overflow-y: auto; align-items: flex-start; padding: 0; background: radial-gradient(circle at 10% 8%, #e6f5ea 0, rgba(230,245,234,0) 45%), radial-gradient(circle at 95% 98%, #e1ebfb 0, rgba(225,235,251,0) 45%), #f6f8fa; }
.lv-page { width: 100%; max-width: 420px; margin: auto; padding: 20px 16px 28px; box-sizing: border-box; text-align: center; }
.lv-illustration { width: 100%; max-width: 360px; height: auto; display: block; margin: 0 auto 4px; }
.lv-logo { display: block; margin: 8px auto 6px; }
.lv-marque { font-size: 40px; font-weight: 800; color: #1c2a3d; }
.lv-marque span { color: #1a8f3c; text-decoration: underline; text-decoration-thickness: 3px; text-underline-offset: 6px; }
.lv-slogan { color: #4a5565; font-size: 14px; line-height: 1.45; margin: 10px auto 18px; max-width: 340px; }
.lv-badges { display: flex; justify-content: space-between; margin-bottom: 20px; }
.lv-badge { flex: 1; font-size: 12px; color: #4a5565; }
.lv-rond { width: 48px; height: 48px; border-radius: 50%; background: #dff3e5; margin: 0 auto 6px; display: flex; align-items: center; justify-content: center; }
.lv-carte { background: rgba(255,255,255,0.94); border-radius: 20px; box-shadow: 0 6px 24px rgba(20,60,40,0.10); padding: 20px; margin-bottom: 16px; text-align: left; }
.lv-entete { display: flex; align-items: center; gap: 14px; margin-bottom: 16px; }
.lv-cadenas { width: 64px; height: 64px; border-radius: 50%; background: #dff3e5; display: flex; align-items: center; justify-content: center; font-size: 30px; flex: none; }
.lv-texte { min-width: 0; }
#verrou h1 { font-size: 28px; margin: 0; color: #1c2a3d; word-break: break-word; }
.lv-bienvenue { color: #1a8f3c; font-weight: bold; font-size: 18px; margin-top: 2px; }
#verrouMessage { color: #6b7685; font-size: 14px; margin-top: 2px; }
#verrouMessage.lv-erreur { color: #d93025; }
.lv-champ { position: relative; margin-bottom: 14px; }
#verrou #codeSaisi { width: 100%; box-sizing: border-box; margin: 0; padding: 16px 52px; font-size: 20px; letter-spacing: 4px; text-align: center; border: 1px solid #d5dbe1; border-radius: 14px; background: #fff; color: #1c2a3d; }
#verrou #codeSaisi::placeholder { letter-spacing: 0; color: #9aa5b1; }
.lv-champ .lv-gauche { position: absolute; left: 16px; top: 50%; transform: translateY(-50%); line-height: 0; }
.lv-champ .lv-oeil { position: absolute; right: 6px; top: 50%; transform: translateY(-50%); background: none; padding: 10px; color: #6b7685; line-height: 0; }
.lv-valider { width: 100%; display: flex; align-items: center; padding: 16px 20px; font-size: 20px; font-weight: bold; border-radius: 14px; color: #fff; background: linear-gradient(90deg, #1f9d45, #12703a); box-shadow: 0 6px 14px rgba(26,143,60,0.35); }
.lv-valider span { flex: 1; text-align: center; }
.lv-lien { display: block; margin: 10px auto 0; background: none; color: #6b7685; text-decoration: underline; font-size: 15px; padding: 8px; }
.lv-contact { display: flex; align-items: center; gap: 16px; text-decoration: none; color: #1c2a3d; }
.lv-wa { width: 64px; height: 64px; border-radius: 50%; background: #25d366; display: flex; align-items: center; justify-content: center; flex: none; }
.lv-contact small { display: block; color: #4a5565; font-size: 15px; }
.lv-contact strong { display: block; font-size: 22px; }
.lv-numero { display: block; color: #1a8f3c; font-size: 20px; font-weight: bold; }
#oubliOverlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; z-index: 1100; background: rgba(0,0,0,0.55); display: flex; align-items: center; justify-content: center; padding: 16px; }
.lv-oubli { width: 100%; max-width: 380px; margin: 0; }
.lv-oubli h2 { margin-top: 0; }
.lv-oubli p { color: #4a5565; font-size: 14px; line-height: 1.45; }
body.sombre #verrou { background: #10151a; }
body.sombre .lv-marque, body.sombre #verrou h1, body.sombre .lv-contact { color: #e8ecef; }
body.sombre .lv-slogan, body.sombre .lv-badge, body.sombre #verrouMessage, body.sombre .lv-contact small, body.sombre .lv-oubli p { color: #9aa7b2; }
body.sombre .lv-carte { background: #1b2229; box-shadow: none; }
body.sombre #verrou #codeSaisi { background: #10151a; color: #e8ecef; border-color: #3a4650; }
body.sombre .lv-rond, body.sombre .lv-cadenas { background: #1f3a2a; }
`;
document.head.appendChild(styleVerrou);

function supportValide() {
  return /^[0-9]{9,15}$/.test(SUPPORT_WHATSAPP);
}

function numeroSupportAffiche() {
  return "+" + SUPPORT_WHATSAPP.slice(0, 3) + " " +
    SUPPORT_WHATSAPP.slice(3).replace(/(\d{3})(?=\d)/g, "$1 ");
}

function adresseSupport() {
  return "https://wa.me/" + SUPPORT_WHATSAPP + "?text=" +
    encodeURIComponent("Bonjour, j'ai besoin d'aide avec Ma Caisse.");
}

function carteSupport() {
  if (!supportValide()) return "";
  return `<a class="lv-carte lv-contact" href="${adresseSupport()}" target="_blank" rel="noopener"><div class="lv-wa">${WA}</div><div><small>Contactez-nous sur</small><strong>WhatsApp :</strong><span class="lv-numero">${numeroSupportAffiche()}</span></div></a>`;
}

function majNomVerrou() {
  const nom = localStorage.getItem("nomCommerce") || "Ma caisse";
  document.querySelector("#verrou h1").textContent = nom;
}

function fermerOubli() {
  const e = document.getElementById("oubliOverlay");
  if (e) e.remove();
}

function toutEffacerDepuisVerrou() {
  const reponse = prompt(
    "ATTENTION : cela efface le code, les produits, les ventes et tous les réglages de ce téléphone. " +
    "Si tu as une sauvegarde (fichier), tu pourras la restaurer ensuite. Tape EFFACER pour confirmer :"
  );
  if (reponse !== "EFFACER") return;
  localStorage.clear();
  location.reload();
}

function boutonOubli(texte, classe, action) {
  const b = document.createElement("button");
  b.textContent = texte;
  b.className = classe;
  b.style.marginTop = "10px";
  b.onclick = action;
  return b;
}

function ouvrirOubli() {
  fermerOubli();
  const fond = document.createElement("div");
  fond.id = "oubliOverlay";
  const boite = document.createElement("div");
  boite.className = "lv-carte lv-oubli";

  const titre = document.createElement("h2");
  titre.textContent = "Code oublié ?";
  const p1 = document.createElement("p");
  p1.textContent = "Ton code est enregistré uniquement sur ce téléphone : il ne peut pas être retrouvé.";
  const p2 = document.createElement("p");
  p2.textContent = "Si tu as une sauvegarde, tu pourras la restaurer après avoir tout effacé. Sinon, tes données de ce téléphone seront perdues.";

  boite.appendChild(titre);
  boite.appendChild(p1);
  boite.appendChild(p2);
  if (supportValide()) {
    boite.appendChild(boutonOubli("Contacter l'assistance sur WhatsApp", "gros wa", function () {
      window.open(adresseSupport(), "_blank");
    }));
  }
  boite.appendChild(boutonOubli("Tout effacer et recommencer", "gros rouge", toutEffacerDepuisVerrou));
  boite.appendChild(boutonOubli("Annuler", "gros gris", fermerOubli));
  fond.appendChild(boite);
  document.body.appendChild(fond);
}

function construireVerrou() {
  const verrou = document.getElementById("verrou");
  const ancienMessage = document.getElementById("verrouMessage").textContent;

  verrou.innerHTML = `
<div class="lv-page">
  <img class="lv-illustration" src="illustration.png" alt="" onerror="this.style.display='none'">
  ${LOGO}
  <div class="lv-marque">Ma <span>Caisse</span></div>
  <p class="lv-slogan">Ma Caisse - Gérez vos affaires et votre entreprise, simplement et en toute sécurité, depuis iPhone, Android, web ou ordinateur.</p>
  <div class="lv-badges">
    <div class="lv-badge"><div class="lv-rond">${SHIELD}</div>Sécurisé</div>
    <div class="lv-badge"><div class="lv-rond">${BOLT}</div>Simple &amp; rapide</div>
    <div class="lv-badge"><div class="lv-rond">${PHONE}</div>100% Mobile et PC</div>
  </div>
  <div class="lv-carte">
    <div class="lv-entete">
      <div class="lv-cadenas">🔒</div>
      <div class="lv-texte">
        <h1></h1>
        <div class="lv-bienvenue">Bienvenue</div>
        <div id="verrouMessage"></div>
      </div>
    </div>
    <div class="lv-champ">
      <span class="lv-gauche">${CADENAS}</span>
      <input id="codeSaisi" type="password" inputmode="numeric" maxlength="6" placeholder="Code" autocomplete="off">
      <button type="button" id="oeilCode" class="lv-oeil" aria-label="Afficher le code">${OEIL}</button>
    </div>
    <button type="button" id="boutonValider" class="lv-valider"><span>Valider</span>${FLECHE}</button>
    <button type="button" id="boutonAnnuler" class="gros gris espace" style="display:none">Annuler</button>
    <button type="button" id="lienOubli" class="lv-lien">Code oublié ?</button>
  </div>
  ${carteSupport()}
</div>`;

  document.getElementById("boutonValider").onclick = validerCode;
  document.getElementById("boutonAnnuler").onclick = deverrouiller;
  document.getElementById("lienOubli").onclick = ouvrirOubli;
  document.getElementById("oeilCode").onclick = function () {
    const champ = document.getElementById("codeSaisi");
    champ.type = champ.type === "password" ? "text" : "password";
  };
  document.getElementById("codeSaisi").onkeydown = function (evenement) {
    if (evenement.key === "Enter") validerCode();
  };

  majNomVerrou();
  messageVerrou(ancienMessage);
  if (estVerrouille()) document.getElementById("codeSaisi").focus();
}

messageVerrou = function (texte) {
  const e = document.getElementById("verrouMessage");
  e.textContent = texte;
  e.className = /incorrect|Trop d'essais|différents|doit avoir/.test(texte) ? "lv-erreur" : "";
};

const ouvrirVerrouAvantDesign = ouvrirVerrou;
ouvrirVerrou = function (mode, message) {
  ouvrirVerrouAvantDesign(mode, message);
  document.getElementById("codeSaisi").type = "password";
};

const appliquerNomAvantDesign = appliquerNom;
appliquerNom = function () {
  appliquerNomAvantDesign();
  majNomVerrou();
};

construireVerrou();

// fin de ecranverrou.js
