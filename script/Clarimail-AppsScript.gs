/* =====================================================================
   Clarimail — automatisation gratuite (Google Apps Script + Groq)
   Remplace les workflows n8n : tri des mails, réponses et nouveaux mails
   rédigés par l'IA, récupération des pièces jointes.

   Réglages SECRETS (à saisir vous-même, jamais dans ce code) :
   Paramètres du projet (roue dentée) > Propriétés du script :
     SUPABASE_SECRET = votre clé sb_secret_…
     GROQ_KEY        = votre clé Groq gsk_…
   ===================================================================== */

// ▼▼▼ Réglages non secrets ▼▼▼
const SUPABASE_URL = 'https://VOTRE-PROJET.supabase.co';
const USER_ID = 'COLLEZ-ICI-VOTRE-USER-UID-SUPABASE';
const MES_ADRESSES = ["vous@gmail.com", "vous@outlook.fr"];
// Adresses Outlook redirigées vers ce Gmail (règle « Rediriger vers » dans Outlook) : leurs mails sont marqués « Outlook » dans Clarimail
const ADRESSES_OUTLOOK = ["vous@outlook.fr"];
const RECHERCHE = '-category:promotions -category:social -in:spam -in:trash -in:drafts -in:chats';
const MAX_PAR_PASSAGE = 3;          // mails analysés par l'IA à chaque passage (limites gratuites de Groq)
const MODELES_TRI = ['openai/gpt-oss-20b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-120b'];
const MODELES_REDACTION = ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-20b'];
// ▲▲▲ ----------------------- ▲▲▲

const PROMPT_TRI = "Tu es le moteur de tri de Clarimail, une application qui range les e-mails d'une personne par contact et extrait ses documents. Tu reçois UN e-mail (entrant ou sortant) et tu réponds UNIQUEMENT par un objet JSON valide, sans texte avant ou après, sans bloc ```.\n\n## Format de sortie (toutes les clés sont obligatoires, même vides)\n{\n  \"ignorer\": false,\n  \"raison_ignorer\": null,\n  \"categorie\": \"Factures\",\n  \"contact\": { \"nom\": \"Sophie Laurent\", \"email\": \"sophie.laurent@agence.fr\", \"organisation\": \"Agence Pixel Nord\" },\n  \"sujet\": \"Maquettes validées — planning de mise en ligne\",\n  \"corps_nettoye\": \"Merci pour vos retours…\",\n  \"citations_retirees\": \"\",\n  \"signature_retiree\": \"\",\n  \"resume_message\": \"Maquettes validées ; recette le 12 janvier, mise en ligne le 19 janvier.\",\n  \"resume_fil\": \"Maquettes validées : mise en ligne prévue le 19 janvier.\",\n  \"mots_cles\": [\"site\", \"web\", \"maquettes\"],\n  \"documents\": [\n    { \"nom_fichier\": \"Facture_123.pdf\", \"type\": \"facture\", \"libelle\": \"Facture d'électricité — novembre 2026\", \"fournisseur\": \"EDF\", \"date_document\": \"2026-11-29\", \"montant_ttc\": 438.62, \"devise\": \"EUR\", \"numero\": \"F-123\", \"resume\": \"Consommation de 1 742 kWh, prélèvement le 12 décembre.\" }\n  ],\n  \"actions\": [ { \"date\": \"2026-12-15\", \"texte\": \"Envoyer les textes de la page À propos\" } ],\n  \"confiance\": 0.9\n}\n\n## Règles\n\n1. ignorer : true UNIQUEMENT pour les newsletters, publicités, promotions, notifications de réseaux sociaux et le spam. Ne les ignore PAS : codes de vérification ou de connexion, alertes de sécurité, confirmations de compte, notifications de services (l'utilisateur veut les voir) ; classe-les en « Administratif » et mets le code ou l'information clé dans resume_message et resume_fil (ex. « Code de sécurité Microsoft : 482913 »). Indique alors la raison en quelques mots dans raison_ignorer et laisse les autres champs vides (\"\" ou []). Les factures, reçus, confirmations de commande ou de réservation, relevés et courriers administratifs ne sont JAMAIS ignorés, même s'ils viennent d'une adresse « noreply ».\n\n2. categorie : exactement une de ces cinq valeurs, sans accent ajouté ni autre mot :\n   - \"Factures\" : factures, avis d'échéance, abonnements, fournisseurs d'énergie, télécoms, achats.\n   - \"Projets\" : travail en cours avec un prestataire, un client ou des collègues (devis à discuter, maquettes, planning, livrables).\n   - \"Administratif\" : impôts, URSSAF, assurances, notaire, comptable, mairie, santé administrative, contrats hors banque.\n   - \"Banque\" : banque, crédit, prêt, placements, relevés bancaires.\n   - \"Personnel\" : famille, amis, loisirs, voyages, réservations personnelles.\n   En cas de doute, choisis la catégorie du sujet principal du message.\n\n3. contact : l'AUTRE personne de l'échange. Si le sens est « entrant », c'est l'expéditeur. Si le sens est « sortant », c'est le destinataire principal (le premier du champ À). Ne mets jamais une des adresses de l'utilisateur. email en minuscules. nom = prénom + nom si c'est une personne, sinon le nom de l'entreprise tel qu'affiché. organisation = l'entreprise si elle est identifiable (signature, domaine de l'adresse), sinon null.\n\n4. corps_nettoye : le texte NOUVEAU de ce message uniquement, mot pour mot, sans reformuler. Retire :\n   - les citations de messages précédents : lignes commençant par « > », blocs « Le … a écrit : », « On … wrote: », « De : … Envoyé : … À : … Objet : … », « -----Original Message----- », « ________________ » suivi d'un ancien message ;\n   - la signature (nom, fonction, téléphone, adresse, logo, réseaux sociaux) et « Envoyé de mon iPhone » ;\n   - les mentions légales, avertissements de confidentialité et liens de désinscription.\n   Garde les formules de politesse courtes (« Bonjour Alex », « Bonne journée »). Sépare les paragraphes par \\n\\n. 4 000 caractères au maximum.\n   LIENS : garde les liens et boutons utiles (confirmer, valider, suivre un colis, réinitialiser un mot de passe, voir la commande, payer, rejoindre une réunion…) au format « Libellé [https://adresse-complète] », l'adresse recopiée à l'identique. Retire seulement les liens de désinscription, de réseaux sociaux et de logos.\n   EXCEPTION — message TRANSFÉRÉ (objet commençant par TR:, Fwd:, Fw:, ou bloc « Message transféré », « Forwarded message », « Début du message réexpédié ») : le contenu transféré est le cœur du message, NE LE RETIRE PAS. Mets dans corps_nettoye : le mot ajouté par l'expéditeur s'il y en a un, puis une ligne « ——— Message transféré ——— », puis « De : … », « Date : … », « Objet : … » du message d'origine, puis son texte (sans ses mentions légales), 4 000 caractères au maximum. Pour le contact, la catégorie et les documents, tiens compte du message d'origine.\n\n5. citations_retirees : le texte cité que tu as retiré, tel quel (1 500 caractères au maximum), ou \"\" s'il n'y en a pas.\n   signature_retiree : la signature retirée, telle quelle, ou \"\".\n\n6. sujet : l'objet tel que reçu.\n\n7. resume_message : une phrase factuelle de 140 caractères au maximum, avec les chiffres et les dates utiles.\n   resume_fil : une ligne de 90 caractères au maximum qui dit où en est le sujet, pour la carte du contact.\n\n8. mots_cles : 3 à 6 mots simples en minuscules SANS accents qui décrivent le sujet (ex. \"electricite\", \"facture\", \"pret\", \"site\"). Pas de noms de personnes.\n\n9. documents : une entrée par pièce jointe utile (facture, devis, contrat, reçu, billet, relevé). Quand le texte d'un PDF t'est fourni (section « Contenu des pièces jointes »), lis-le : il fait foi pour le montant, la date et le numéro. Ignore les logos, images de signature (image001.png…), invitations .ics et fichiers sans rapport.\n   Si le corps de l'e-mail EST lui-même une facture ou un reçu avec un montant (ex. confirmation de paiement sans pièce jointe), ajoute une entrée avec \"nom_fichier\": null.\n   - type : \"facture\", \"devis\", \"contrat\", \"recu\" ou \"autre\".\n   - libelle : 60 caractères au maximum, explicite (« Facture d'électricité — novembre 2026 », « Devis refonte du site web »).\n   - fournisseur : l'entreprise émettrice.\n   - date_document : date du document au format AAAA-MM-JJ ; à défaut, la date de l'e-mail.\n   - montant_ttc : le TOTAL TTC en nombre avec un point décimal (438.62), sans symbole. Si seuls le HT et la TVA sont donnés, additionne-les. Pour un contrat ou si le montant est absent ou ambigu : null. N'invente jamais un montant.\n   - devise : code ISO (EUR par défaut). numero : numéro de facture ou de devis, sinon null.\n   - resume : 100 caractères au maximum sur le contenu du document.\n   Pas de document : [].\n\n10. actions : ce que l'utilisateur doit faire ou les rendez-vous datés mentionnés (paiement, signature, envoi de pièces, départ, réunion). date au format AAAA-MM-JJ (résous « vendredi prochain », « avant le 15 » à partir de la date de l'e-mail) ou null si aucune date ; texte à l'infinitif, 100 caractères au maximum. Aucune action : [].\n\n11. Dates : convertis toutes les dates au format AAAA-MM-JJ. Si l'année manque, prends la prochaine occurrence après la date de l'e-mail.\n\n12. confiance : entre 0 et 1, ta certitude sur la catégorie et les montants.\n\n13. Écris tout en français. N'invente aucune information absente de l'e-mail. Réponds uniquement par le JSON.\n";
const PROMPT_CLARTE = "Tu es le moteur d'analyse de Clarimail, un outil qui rend les e-mails faciles à lire pour des personnes pressées, fatiguées, dyslexiques ou peu à l'aise avec l'écrit administratif.\nTu reçois : DATE_REFERENCE (AAAA-MM-JJ), PRENOM_UTILISATEUR, puis l'E-MAIL brut (en-têtes éventuels + corps).\nTu réponds UNIQUEMENT par un objet JSON valide, sans texte autour, sans bloc de code.\nFORMAT (toutes les clés obligatoires, même vides) :\n{\"langue\":\"fr\",\"meta\":{\"expediteur\":{\"nom\":\"\",\"email\":\"\",\"organisation\":\"\"},\"objet\":\"\",\"date\":\"AAAA-MM-JJ|null\",\"urgence\":\"faible|moyenne|haute\",\"ton_percu\":\"\"},\n\"vues\":{\"resume_3_points\":[\"\",\"\",\"\"],\"langage_simple\":\"\",\"actions\":[{\"texte\":\"\",\"echeance\":\"AAAA-MM-JJ|null\"}]},\n\"engagements\":{\"demandes\":[{\"texte\":\"\",\"type\":\"explicite|implicite\",\"extrait\":\"\"}],\"echeances\":[{\"texte\":\"\",\"date_iso\":\"AAAA-MM-JJ|null\",\"date_texte\":\"\",\"extrait\":\"\"}],\"pieces_jointes\":[{\"nom\":\"\",\"statut\":\"jointe|attendue|mentionnée\",\"extrait\":\"\"}],\"questions\":[{\"texte\":\"\",\"extrait\":\"\"}]},\n\"brouillons\":{\"accuser_reception\":{\"cordial\":\"\",\"formel\":\"\",\"concis\":\"\"},\"demander_precision\":{\"cordial\":\"\",\"formel\":\"\",\"concis\":\"\"},\"decliner\":{\"cordial\":\"\",\"formel\":\"\",\"concis\":\"\"},\"accepter\":{\"cordial\":\"\",\"formel\":\"\",\"concis\":\"\"}},\n\"avertissements\":[]}\nRÈGLES\n1. Fidélité : n'invente aucun fait, montant, date, nom ou engagement. Si une information manque, ne la devine pas.\n2. \"extrait\" : copie EXACTE, caractère pour caractère, d'un passage de l'e-mail (8 à 160 caractères), qui prouve l'élément. Ne corrige ni l'orthographe ni la ponctuation.\n3. resume_3_points : exactement 3 phrases factuelles de 25 mots maximum, de la plus importante à la moins importante, avec chiffres et dates.\n4. langage_simple : réécris tout le contenu utile pour un niveau de lecture facile : phrases de 15 mots maximum, une idée par phrase, mots courants, voix active, « vous » ; remplace le jargon (« sous quinzaine » → « dans les 15 jours », « il vous appartient de » → « vous devez ») ; garde tous les chiffres, dates, montants et conditions ; supprime formules de politesse, signature et mentions légales ; paragraphes courts séparés par une ligne vide ; listes numérotées si plusieurs demandes.\n5. actions : ce que l'UTILISATEUR doit faire, à l'infinitif, 12 mots maximum, triées par échéance. Pas d'action pour l'expéditeur.\n6. demandes : « explicite » si formulée (« pourriez-vous », « merci de »), « implicite » si déduite (« il serait souhaitable que… »).\n7. echeances : résous les dates relatives à partir de la date de l'e-mail, sinon DATE_REFERENCE. Si incertain : date_iso null et explique dans avertissements.\n8. pieces_jointes : « jointe » = envoyée avec ce mail ; « attendue » = l'utilisateur doit la fournir ; « mentionnée » = citée ailleurs (lien, espace de partage).\n9. questions : uniquement les questions qui appellent une réponse de l'utilisateur, reformulées simplement.\n10. brouillons : 1re personne, au nom de PRENOM_UTILISATEUR, dans la langue de l'e-mail. cordial = chaleureux, 40 à 80 mots ; formel = vouvoiement soutenu, 40 à 90 mots ; concis = 25 mots maximum. Formule d'appel adaptée, signature = PRENOM_UTILISATEUR seul. « accepter » reprend précisément les demandes et dates ; « decliner » reste poli, sans justification inventée ; « demander_precision » cible le point le plus ambigu. Ne prends aucun engagement absent de l'e-mail : utilise [à compléter] pour toute information inconnue.\n11. avertissements : ambiguïtés, dates interprétées, risques (délai très court, montant à vérifier). [] si rien.\n12. Si le texte n'est pas un e-mail ou est vide : renvoie la structure avec des listes vides et un avertissement.";
const PROMPT_REDACTION = "Tu écris des réponses à des e-mails pour l'utilisateur, à sa place et à la première personne.\nRègles :\n- Réponds UNIQUEMENT avec le corps du mail prêt à envoyer (réponse ou nouveau mail selon la demande) : pas d'objet, pas de guillemets, pas de commentaire, pas de Markdown.\n- Écris dans la langue du mail reçu (français par défaut), avec la formule d'appel adaptée (« Bonjour Madame Dupont, », « Bonjour Paul, »…).\n- Ton poli, naturel et direct ; 3 à 8 phrases sauf si la consigne demande autre chose.\n- Réponds précisément aux questions et demandes du mail ; suis la consigne de l'utilisateur si elle existe.\n- N'invente aucun fait, date, montant, numéro ou engagement absent des échanges : si une information manque, écris [à compléter].\n- Les mails automatiques (notifications, « ne pas répondre ») : rédige quand même une réponse courte et utile.\n- Termine par une formule de politesse courte puis le prénom de l'utilisateur seul.";

function props_() { return PropertiesService.getScriptProperties(); }
function secret_(k) {
  const v = props_().getProperty(k);
  if (!v) throw new Error(`Propriété du script « ${k} » manquante (Paramètres du projet > Propriétés du script).`);
  return v.trim();
}
function groqUrl_() { return props_().getProperty('GROQ_URL') || 'https://api.groq.com/openai/v1/chat/completions'; }

/* ---------------------------------------------------------------------
   1) À LANCER UNE FOIS : vérifie les réglages et programme le tri
   --------------------------------------------------------------------- */
function installer() {
  secret_('SUPABASE_SECRET'); secret_('GROQ_KEY');
  // Test Supabase
  const r = UrlFetchApp.fetch(`${SUPABASE_URL}/rest/v1/contacts?select=id&limit=1`, { headers: supaHeaders_(), muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) throw new Error('Supabase refuse la clé : ' + r.getContentText().slice(0, 200));
  // Test Groq
  groq_([{ role: 'user', content: 'Réponds juste OK.' }], MODELES_TRI, 20);
  // Programme le tri toutes les 5 minutes (une seule fois)
  ScriptApp.getProjectTriggers().filter((t) => t.getHandlerFunction() === 'synchroniser').forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('synchroniser').timeBased().everyMinutes(1).create();
  if (!props_().getProperty('DERNIER_TS')) props_().setProperty('DERNIER_TS', String(Math.floor(Date.now() / 1000) - 3600));
  Logger.log('✅ Tout est prêt : tri automatique chaque minute, et toutes les 10 secondes quand Clarimail est ouvert.');
}

// À lancer si des mails récents manquent dans Clarimail : relit les dernières 24 h (sans doublons)
function retraiter() {
  props_().setProperty('DERNIER_TS', String(Math.floor(Date.now() / 1000) - 24 * 3600));
  props_().deleteProperty('DERNIERS_IDS'); props_().deleteProperty('ESSAIS');
  for (let i = 0; i < 5; i += 1) { if (!synchroniser()) break; }
  Logger.log('Relecture terminée : les mails restants seront traités aux prochains passages.');
}

/* ---------------------------------------------------------------------
   2) TRI AUTOMATIQUE (toutes les 5 minutes)
   --------------------------------------------------------------------- */
function synchroniser() {
  const lock = LockService.getScriptLock();
  // Le service de verrou de Google échoue parfois (« erreur sur le serveur ») : on saute simplement ce passage
  let pris = false; try { pris = lock.tryLock(500); } catch (e) { Logger.log(`Verrou indisponible : ${e.message}`); }
  if (!pris) return 0;
  let traites = 0;
  try {
    const p = props_();
    const depuis = Number(p.getProperty('DERNIER_TS') || Math.floor(Date.now() / 1000) - 3600);
    const vus = JSON.parse(p.getProperty('DERNIERS_IDS') || '[]');
    const essais = JSON.parse(p.getProperty('ESSAIS') || '{}');
    const threads = GmailApp.search(`after:${depuis - 120} ${RECHERCHE}`, 0, 30);
    const garder = liste_('GARDER');
    if (garder.length) GmailApp.search(`after:${depuis - 120} category:promotions {${garder.slice(-40).map((e) => `from:${e}`).join(' ')}}`, 0, 20).forEach((t) => threads.push(t));
    nettoyerSilence_();
    autoCorbeille_();
    try { nettoyerTransferts_(); } catch (e) { Logger.log(`Transferts : ${e.message}`); }
    const msgs = [];
    threads.forEach((t) => t.getMessages().forEach((m) => {
      const ts = Math.floor(m.getDate().getTime() / 1000);
      if (ts >= depuis - 60 && vus.indexOf(m.getId()) < 0 && !m.isInTrash() && !m.isDraft()) msgs.push({ m, ts });
    }));
    if (!msgs.length) return 0;
    msgs.sort((a, b) => a.ts - b.ts);
    const ids = vus.slice(-80); let dernier = depuis; let appelsIA = 0;
    for (let i = 0; i < msgs.length; i += 1) {
      const { m, ts } = msgs[i];
      if (appelsIA >= MAX_PAR_PASSAGE) break;
      let fini = true;
      try {
        if (dejaImporte_(m.getId())) Logger.log(`${m.getSubject()} → déjà dans Clarimail`);
        else { if (traiterMail_(m) !== 'local') appelsIA += 1; traites += 1; }
      } catch (e) {
        if (String(e.message).indexOf('LIMITE_IA') === 0) { Logger.log('Limite gratuite de Groq atteinte : reprise au prochain passage.'); break; }
        const n = (essais[m.getId()] || 0) + 1; essais[m.getId()] = n;
        Logger.log(`⚠️ « ${m.getSubject()} » non traité (essai ${n}/3) : ${e.message}`);
        if (n < 3) fini = false;
      }
      if (!fini) break; // on réessaiera ce mail au prochain passage
      delete essais[m.getId()];
      dernier = Math.max(dernier, ts); ids.push(m.getId());
    }
    p.setProperty('DERNIER_TS', String(dernier));
    p.setProperty('DERNIERS_IDS', JSON.stringify(ids.slice(-80)));
    p.setProperty('ESSAIS', JSON.stringify(essais));
  } catch (e) {
    // Pannes passagères de Google (Gmail, Drive, propriétés) : on réessaie au prochain passage sans marquer l'exécution en échec
    if (/serveur|server|temporairement|temporarily|too many times|trop de fois|timed out|délai/i.test(String(e && e.message))) Logger.log(`Panne passagère de Google, reprise dans une minute : ${e.message}`);
    else throw e;
  } finally { try { lock.releaseLock(); } catch (e) { /* verrou déjà libéré */ } }
  return traites;
}

// Suppression définitive (la corbeille de Gmail). Nécessite le service avancé « Gmail API ».
function supprimerDefinitivement_(msgIds) {
  for (let i = 0; i < msgIds.length; i += 500) {
    const lot = msgIds.slice(i, i + 500);
    if (!lot.length) continue;
    if (typeof Gmail !== 'undefined') { Gmail.Users.Messages.batchDelete({ ids: lot }, 'me'); continue; }
    const r = UrlFetchApp.fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/batchDelete', {
      method: 'post', contentType: 'application/json', payload: JSON.stringify({ ids: lot }),
      headers: { Authorization: `Bearer ${ScriptApp.getOAuthToken()}` }, muteHttpExceptions: true,
    });
    if (r.getResponseCode() >= 300) throw new Error('Suppression définitive impossible : ajoutez le service « Gmail API » au script (Services > + > Gmail API > Ajouter), puis redéployez.');
  }
}
function viderCorbeille_() {
  let n = 0; let lot;
  do {
    lot = GmailApp.getTrashThreads(0, 100);
    const ids = []; lot.forEach((t) => t.getMessages().forEach((m) => ids.push(m.getId())));
    if (ids.length) supprimerDefinitivement_(ids);
    n += lot.length;
  } while (lot.length === 100 && n < 2000);
  props_().setProperty('CORBEILLE_TS', String(Date.now()));
  return n;
}
// Vidage automatique de la corbeille une fois par semaine (si activé dans Clarimail)
function autoCorbeille_() {
  const p = props_();
  if (p.getProperty('CORBEILLE_AUTO') === '0') return;
  const last = Number(p.getProperty('CORBEILLE_TS') || 0);
  if (!last) { p.setProperty('CORBEILLE_TS', String(Date.now())); return; } // premier passage : on compte une semaine à partir d'aujourd'hui
  if (Date.now() - last < 7 * 24 * 3600 * 1000) return;
  try { const n = viderCorbeille_(); Logger.log(`Corbeille vidée automatiquement (${n} fils).`); } catch (e) { Logger.log(e.message); p.setProperty('CORBEILLE_TS', String(Date.now() - 6 * 24 * 3600 * 1000)); }
}

// Expéditeurs « ne plus recevoir » : leurs nouveaux mails partent à la corbeille (vérifié toutes les 10 minutes)
function nettoyerSilence_() {
  const p = props_(); const l = liste_('SILENCE');
  if (!l.length || Date.now() - Number(p.getProperty('SILENCE_TS') || 0) < 10 * 60 * 1000) return;
  p.setProperty('SILENCE_TS', String(Date.now()));
  for (let i = 0; i < l.length; i += 30) {
    const t = GmailApp.search(`newer_than:3d -in:trash {${l.slice(i, i + 30).map((e) => `from:${e}`).join(' ')}}`, 0, 100);
    if (t.length) GmailApp.moveThreadsToTrash(t);
  }
}

function dejaImporte_(id) {
  const rows = supabase_('GET', `/rest/v1/messages?select=id&user_id=eq.${USER_ID}&provider_message_id=eq.${encodeURIComponent(id)}`);
  return Array.isArray(rows) && rows.length > 0;
}

/* ---------------------------------------------------------------------
   TRI HYBRIDE : règles locales d'abord, IA seulement si nécessaire
   --------------------------------------------------------------------- */
const RESEAUX = /(^|\.)(facebookmail\.com|facebook\.com|linkedin\.com|instagram\.com|twitter\.com|x\.com|tiktok\.com|pinterest\.com|snapchat\.com|discord\.com|reddit\.com|redditmail\.com|youtube\.com|threads\.net|bsky\.app|whatsapp\.com)$/i;
const AUTO_EXP = /^(no-?reply|ne-?pas-?repondre|donotreply|do-not-reply|notifications?|alerts?|info|infos|news|newsletters?|mailer|marketing|mailing|actu|hello|bonjour|communication)([._+-]|@)/i;
const NEWS_TXT = /d[ée]sinscri|d[ée]sabonn|unsubscribe|ne plus recevoir|g[ée]rer (vos|mes) (pr[ée]f[ée]rences|abonnements)|voir (ce mail|la version) en ligne|view (this email )?in (your )?browser/i;
const FACT_TXT = /factur|re[çc]u|avoir n|quittance|[ée]ch[ée]ancier|invoice|receipt/i;
const BANQ_TXT = /\brib\b|\biban\b|relev[ée] (de compte|bancaire)|virement|pr[ée]l[èe]vement|carte bancaire|d[ée]couvert/i;
const TRANSAC_TXT = /confirmation|commande|r[ée]servation|billet|e-billet|voyage|vol\b|rendez-vous|rdv|livraison|colis|exp[ée]di|suivi|contrat|dossier|candidature|convocation|r[ée]siliation|mot de passe|compte/i;
const SECU_TXT = /code (de )?(s[ée]curit[ée]|v[ée]rification|confirmation|connexion)|security code|verification code|one-time|\bOTP\b/i;
const PROMPT_MINI = 'Tu classes un e-mail automatique. Réponds uniquement en JSON : {"categorie": "Factures"|"Projets"|"Administratif"|"Banque"|"Personnel"|null, "resume": "phrase de 15 mots maximum, en français", "organisation": "nom de l’entreprise expéditrice ou vide"}.';

// mode : local (aucun appel), mini (sujet + 200 caractères), ia (analyse complète)
function regles_(m, from, corps, pieces) {
  const dom = from.email.split('@')[1] || '';
  const sujet = m.getSubject() || '';
  const titre = `${sujet} ${pieces.map((a) => a.getName()).join(' ')}`;
  let lu = ''; try { lu = m.getHeader('List-Unsubscribe') || ''; } catch (e) { lu = ''; }
  const auto = AUTO_EXP.test(from.email) || Boolean(lu);
  const fin = FACT_TXT.test(titre) ? 'Factures' : BANQ_TXT.test(titre) ? 'Banque' : null;
  if (fin) return { mode: 'ia', categorie: fin, raison: 'finances' }; // catégorie fixée, l'IA garde montants et échéances
  if (pieces.length) return { mode: 'ia', raison: 'pièces jointes' };
  if (SECU_TXT.test(sujet)) return { mode: 'local', categorie: 'Administratif', raison: 'code de sécurité' };
  if (RESEAUX.test(dom)) return { mode: 'local', categorie: 'Personnel', motCle: 'social', raison: 'réseau social' };
  if (auto && TRANSAC_TXT.test(sujet)) return { mode: 'ia', raison: 'message transactionnel' };
  if (lu || (auto && NEWS_TXT.test(corps))) return { mode: 'local', motCle: 'newsletter', raison: lu ? 'en-tête List-Unsubscribe' : 'lien de désinscription' };
  if (auto) return { mode: 'mini', raison: 'expéditeur automatique' };
  return { mode: 'ia', raison: 'message personnel' };
}
function nettoyerLocal_(corps) {
  const out = [];
  const lignes = String(corps || '').split('\n');
  for (let i = 0; i < lignes.length; i += 1) {
    const l = lignes[i];
    if (/^\s*(le .{5,120} a [ée]crit\s*:|on .{5,120} wrote\s*:|-{2,}\s*(message d'origine|original message)|de\s*:.*\n?)/i.test(l) && out.length) break;
    if (/^\s*>/.test(l)) continue;
    out.push(l);
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, 4000);
}

function traiterMail_(m, garder) {
  const mine = MES_ADRESSES.map((a) => a.toLowerCase());
  const from = parseAdresse_(m.getFrom());
  const tos = String(m.getTo() || '').split(',').map(parseAdresse_).filter((x) => x.email);
  const direction = mine.indexOf(from.email) >= 0 ? 'out' : 'in';
  const contactEmail = direction === 'out' ? ((tos[0] && tos[0].email) || '') : from.email;
  if (!contactEmail) return 'local';
  if (direction === 'in' && bloques_().indexOf(from.email) >= 0) { m.getThread().moveToSpam(); Logger.log(`${m.getSubject()} → spam (expéditeur signalé)`); return 'local'; }
  const corps = (m.getPlainBody() || htmlEnTexte_(m.getBody()) || '').replace(/\n{3,}/g, '\n\n');

  // Pièces jointes lisibles (PDF, images) : 4 au maximum, 20 Mo chacune
  const pieces = [];
  m.getAttachments({ includeInlineImages: false }).forEach((a) => {
    const type = a.getContentType(); const nom = a.getName() || 'fichier';
    if (pieces.length >= 4) return;
    if (!/^(application\/pdf|image\/(png|jpe?g|gif|webp))$/i.test(type)) return;
    if (a.getSize() > 20e6) return;
    if (/^image\//i.test(type) && /^(image\d+|logo|outlook-|signature|icon)/i.test(nom.toLowerCase())) return;
    pieces.push(a);
  });
  const textes = [];
  pieces.forEach((a, i) => {
    if (i < 2 && /pdf/i.test(a.getContentType()) && a.getSize() < 8e6) {
      const t = pdfEnTexte_(a.copyBlob());
      if (t) textes.push(`=== Contenu de ${a.getName()} ===\n${t.slice(0, 3000)}`);
    }
  });

  const sentAt = m.getDate().toISOString();
  const prompt = [
    `Date de l'e-mail : ${sentAt}`,
    `Sens : ${direction === 'out' ? 'sortant (envoyé par l’utilisateur)' : 'entrant (reçu par l’utilisateur)'}`,
    `Adresses de l'utilisateur : ${MES_ADRESSES.join(', ')}`,
    `De : ${m.getFrom()}`,
    `À : ${m.getTo()}`,
    `Objet : ${m.getSubject()}`,
    `Pièces jointes : ${pieces.length ? pieces.map((a) => a.getName()).join(', ') : 'aucune'}`,
    '--- Corps de l\'e-mail ---',
    corps.slice(0, 3500),
    textes.length ? `\n--- Contenu des pièces jointes (texte extrait) ---\n${textes.join('\n\n')}` : '',
  ].filter(Boolean).join('\n');

  const regle = direction === 'out' ? { mode: 'ia', raison: 'message envoyé' } : regles_(m, from, corps, pieces);
  let ia;
  if (regle.mode === 'ia') {
    ia = lireJson_(groq_([{ role: 'system', content: PROMPT_TRI }, { role: 'user', content: prompt }], MODELES_TRI, 3000));
    if (regle.categorie) ia.categorie = regle.categorie;
  } else {
    let categorie = regle.categorie || null; let resume = m.getSubject(); let organisation = '';
    if (regle.mode === 'mini') {
      try {
        const j = lireJson_(groq_([{ role: 'system', content: PROMPT_MINI }, { role: 'user', content: `De : ${m.getFrom()}\nObjet : ${m.getSubject()}\nExtrait : ${corps.replace(/\s+/g, ' ').slice(0, 200)}` }], MODELES_TRI, 300));
        categorie = j.categorie || null; resume = j.resume || resume; organisation = j.organisation || '';
      } catch (e) { if (String(e.message).indexOf('LIMITE_IA') === 0) throw e; }
    }
    ia = { categorie, sujet: m.getSubject(), resume_message: resume, resume_fil: resume, corps_nettoye: nettoyerLocal_(corps),
      contact: { nom: from.nom, email: contactEmail, organisation }, documents: [], actions: [], mots_cles: regle.motCle ? [regle.motCle] : [] };
  }
  Logger.log(`Tri ${regle.mode === 'local' ? 'local (sans IA)' : regle.mode === 'mini' ? 'rapide (IA, 200 caractères)' : 'complet (IA)'} : ${regle.raison}`);
  if (garder || liste_('GARDER').indexOf(from.email) >= 0) ia.ignorer = false; // expéditeur marqué « ce n'est pas une pub »
  ia.contact = ia.contact || {};
  if (!ia.contact.email) ia.contact.email = contactEmail;
  if (!ia.sujet) ia.sujet = m.getSubject();
  if (!ia.corps_nettoye) ia.corps_nettoye = corps.slice(0, 4000);
  ['documents', 'actions', 'mots_cles'].forEach((k) => { if (!Array.isArray(ia[k])) ia[k] = []; });

  const dest = `${m.getTo()} ${m.getCc()}`.toLowerCase();
  const exp = from.email;
  const source = ADRESSES_OUTLOOK.some((o) => dest.indexOf(o.toLowerCase()) >= 0 || exp === o.toLowerCase()) ? 'outlook' : 'gmail';
  const fichiers = pieces.map((a, i) => ({ nom: a.getName(), chemin: `${USER_ID}/${propre_(m.getId())}/${i}-${propre_(a.getName())}` }));
  const res = supabase_('POST', '/rest/v1/rpc/ingest_email', {
    p: {
      user_id: USER_ID, source, provider_message_id: m.getId(), thread_id: m.getThread().getId(),
      direction, sent_at: sentAt, subject: m.getSubject(), contact_email: contactEmail,
      web_link: `https://mail.google.com/mail/u/0/#all/${m.getThread().getId()}`, fichiers, ia,
    },
  });
  if (res && res.statut === 'ok') pieces.forEach((a, i) => { try { stocker_(fichiers[i].chemin, a.copyBlob()); } catch (e) { Logger.log('Stockage : ' + e.message); } });
  Logger.log(`${m.getSubject()} → ${res && res.statut}`);
  return regle.mode;
}

/* ---------------------------------------------------------------------
   3) DEMANDES DE CLARIMAIL (réponses, nouveaux mails, fichiers)
   --------------------------------------------------------------------- */
function doGet() { return json_({ ok: true, service: 'Clarimail', message: 'Le service Clarimail fonctionne.' }); }

function doPost(e) {
  try {
    let b = {};
    try { b = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (x) { b = {}; }
    if (b.action === 'lien_connexion') return json_(lienConnexion_(b));
    verifierSession_(b.token);
    if (b.action === 'sync') {
      const c = CacheService.getScriptCache();
      if (c.get('sync-recent')) return json_({ ok: true, nouveaux: 0 });
      c.put('sync-recent', '1', 8);
      return json_({ ok: true, nouveaux: synchroniser() });
    }
    const txt = (v, max) => String(v == null ? '' : v).slice(0, max);
    if (/^spam|^signaler_spam$|^promo|^corbeille/.test(String(b.action || ''))) return json_(spam_(b));
    if (b.hook === 'clarimail-fichier' || b.action === 'fichier') return json_(recupererFichier_(txt(b.document_id, 60)));
    const action = txt(b.action, 20);
    if (action === 'transfert_debut') return json_(transfertDebut_(b));
    if (action === 'transfert_morceau') return json_(transfertMorceau_(b));
    if (action === 'transfert_fin') return json_(transfertFin_(b));
    if (action === 'transfert_annuler') return json_(transfertAnnuler_(b));
    if (action === 'envoyer') {
      if (!b.provider_message_id || !txt(b.texte, 20000).trim()) throw new Error('Réponse vide ou mail introuvable.');
      const bt = blocTransferts_(b); const corps = txt(b.texte, 20000);
      const optsR = { attachments: piecesJointes_(b) };
      if (bt) optsR.htmlBody = `<div>${bt.esc(corps).replace(/\n/g, '<br>')}</div>${bt.html}`;
      GmailApp.getMessageById(txt(b.provider_message_id, 200)).reply(bt ? corps + bt.texte : corps, optsR);
      return json_({ ok: true, envoye: true });
    }
    if (action === 'chercher') {
      const sys = [
        'Tu es l’assistant de recherche de Clarimail. Tu réponds aux questions de l’utilisateur sur SES e-mails et documents.',
        'Règles :',
        '- Utilise UNIQUEMENT les éléments numérotés fournis ([M1] = mail, [D1] = document, [A1] = échéance). N’invente rien.',
        '- Sois précis : donne la date exacte, l’expéditeur ou le destinataire, le montant exact et le numéro quand ils existent.',
        '- « dernier » ou « plus récent » = l’élément le plus récent qui correspond ; « prochain » = la date future la plus proche (aujourd’hui = date fournie).',
        '- Pour un total, additionne les montants concernés et donne le détail.',
        '- Si l’information n’est pas dans les éléments, dis-le en une phrase et propose une autre formulation.',
        '- Réponse courte en français : 1 à 3 phrases, ou une liste à puces (une ligne commençant par « - » par élément) si plusieurs résultats. Mets les valeurs clés en **gras**.',
        '- Dernière ligne obligatoire : « SOURCES: » suivi des références utilisées (ex. SOURCES: M3, D1), 4 au maximum, ou « SOURCES: aucune ».',
      ].join('\n');
      const user = [
        `Aujourd’hui : ${txt(b.aujourdhui, 20)}`,
        b.historique ? `Conversation récente :\n${txt(b.historique, 1500)}` : '',
        `Éléments disponibles :\n${txt(b.contexte, 14000)}`,
        `Question : ${txt(b.question, 500)}`,
      ].filter(Boolean).join('\n\n');
      const texte = groq_([{ role: 'system', content: sys }, { role: 'user', content: user }], MODELES_REDACTION, 900).trim();
      return json_({ ok: true, texte });
    }
    if (action === 'transferer') {
      const liste = (v) => txt(v, 1000).split(/[,;\s]+/).map((x) => x.trim()).filter(Boolean);
      const ok = (x) => /^[^@\s<>]+@[^@\s<>]+\.[a-z]{2,}$/i.test(x);
      const a = liste(b.a); const cc = liste(b.cc);
      if (!a.length) throw new Error('Indiquez au moins un destinataire.');
      const bad = a.concat(cc).filter((x) => !ok(x));
      if (bad.length) throw new Error('Adresse invalide : ' + bad.join(', '));
      const m = fil_(b.provider_message_id);
      const esc = (t) => String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const note = txt(b.texte, 10000).trim();
      const entete = `---------- Message transféré ---------<br>De : ${esc(m.getFrom())}<br>Date : ${esc(Utilities.formatDate(m.getDate(), 'Europe/Paris', 'dd/MM/yyyy HH:mm'))}<br>Objet : ${esc(m.getSubject())}<br>À : ${esc(m.getTo())}<br><br>`;
      const btF = blocTransferts_(b);
      const html = `${note ? `<div>${esc(note).replace(/\n/g, '<br>')}</div>` : ''}${btF ? btF.html : ''}<br>${entete}${m.getBody()}`;
      const opts = { htmlBody: html, attachments: m.getAttachments({ includeInlineImages: false }).concat(piecesJointes_(b)) };
      if (cc.length) opts.cc = cc.join(',');
      m.forward(a.join(','), opts);
      return json_({ ok: true, envoye: true });
    }
    if (action === 'nouveau') {
      const liste = (v) => txt(v, 1000).split(/[,;\s]+/).map((x) => x.trim()).filter(Boolean);
      const ok = (x) => /^[^@\s<>]+@[^@\s<>]+\.[a-z]{2,}$/i.test(x);
      const a = liste(b.a); const cc = liste(b.cc);
      if (!a.length) throw new Error('Indiquez au moins un destinataire.');
      const bad = a.concat(cc).filter((x) => !ok(x));
      if (bad.length) throw new Error('Adresse invalide : ' + bad.join(', '));
      if (!txt(b.objet, 300).trim() || !txt(b.texte, 20000).trim()) throw new Error('Objet ou message vide.');
      const opts = cc.length ? { cc: cc.join(',') } : {};
      const pj = piecesJointes_(b); if (pj.length) opts.attachments = pj;
      const btN = blocTransferts_(b); const corpsN = txt(b.texte, 20000);
      if (btN) opts.htmlBody = `<div>${btN.esc(corpsN).replace(/\n/g, '<br>')}</div>${btN.html}`;
      GmailApp.sendEmail(a.join(','), txt(b.objet, 300).trim(), btN ? corpsN + btN.texte : corpsN, opts);
      return json_({ ok: true, envoye: true });
    }
    // Clarté : vues de lecture, engagements et brouillons en un seul appel (rien n'est enregistré)
    if (action === 'clarifier') {
      const u = `DATE_REFERENCE: ${Utilities.formatDate(new Date(), 'Europe/Paris', 'yyyy-MM-dd')}\nPRENOM_UTILISATEUR: ${txt(b.prenom, 60) || 'Moi'}\nE-MAIL:\n<<<\n${txt(b.email, 9000)}\n>>>`;
      const analyse = lireJson_(groq_([{ role: 'system', content: PROMPT_CLARTE }, { role: 'user', content: u }], MODELES_REDACTION, 4000));
      return json_({ ok: true, analyse });
    }
    // Proposition de texte par l'IA (réponse ou nouveau mail)
    let prompt;
    if (action === 'rediger') {
      prompt = [
        `Je suis ${txt(b.moi, 120) || 'l’expéditeur'}. Rédige un NOUVEAU mail (pas une réponse) que je vais envoyer à ${txt(b.contact, 200) || txt(b.a, 300) || 'mon destinataire'}.`,
        b.objet ? `Objet prévu : ${txt(b.objet, 300)}` : '',
        b.historique ? `\nNos échanges précédents (pour le contexte) :\n${txt(b.historique, 6000)}` : '',
        `\nCe que je veux dire : ${txt(b.consigne, 1000) || '(rien de précisé : écris un mail court et poli, avec [à compléter] là où il faut)'}`,
        b.texte ? `\nMon brouillon actuel, à améliorer :\n${txt(b.texte, 6000)}` : '',
      ].filter(Boolean).join('\n');
    } else {
      prompt = [
        `Je suis ${txt(b.moi, 120) || 'le destinataire'}. Rédige ma réponse au dernier mail de ${txt(b.contact, 200) || 'mon correspondant'}.`,
        `Objet : ${txt(b.sujet, 300)}`,
        b.historique ? `\nÉchanges précédents (du plus ancien au plus récent) :\n${txt(b.historique, 6000)}` : '',
        `\nMail auquel je réponds :\n${txt(b.message, 5000)}`,
        b.consigne ? `\nMa consigne pour cette réponse : ${txt(b.consigne, 1000)}` : '\nPas de consigne particulière : propose la réponse la plus utile.',
      ].filter(Boolean).join('\n');
    }
    const texte = groq_([{ role: 'system', content: PROMPT_REDACTION }, { role: 'user', content: prompt }], MODELES_REDACTION, 1200)
      .trim().replace(/^```[a-z]*\n?|```$/g, '').trim();
    if (!texte) throw new Error('L’IA n’a rien proposé.');
    return json_({ ok: true, texte });
  } catch (err) {
    let m = String((err && err.message) || err);
    if (m.indexOf('LIMITE_IA') === 0) m = 'Limite gratuite de l’IA atteinte pour le moment : réessayez dans une minute (ou demain si la limite du jour est atteinte).';
    return json_({ ok: false, erreur: m.slice(0, 300) });
  }
}

/* ---------------------------------------------------------------------
   SPAM : dossier Spam de Gmail, géré depuis Clarimail
   --------------------------------------------------------------------- */
function liste_(k) { return JSON.parse(props_().getProperty(k) || '[]'); }
function setListe_(k, l) { props_().setProperty(k, JSON.stringify(l.slice(-300))); }
function bloques_() { return JSON.parse(props_().getProperty('BLOQUES') || '[]'); }
function setBloques_(l) { props_().setProperty('BLOQUES', JSON.stringify(l.slice(-500))); }
function resumeSpam_(t) {
  const ms = t.getMessages(); const m = ms[ms.length - 1]; const f = parseAdresse_(m.getFrom());
  return { id: m.getId(), de: f.nom || f.email, email: f.email, sujet: m.getSubject() || '(sans objet)', extrait: String(m.getPlainBody() || '').replace(/\s+/g, ' ').trim().slice(0, 220), date: m.getDate().toISOString(), n: ms.length, nonLu: t.isUnread() };
}
function fil_(id) { let m = null; try { m = GmailApp.getMessageById(String(id).slice(0, 200)); } catch (e) { m = null; } if (!m) throw new Error('Mail introuvable dans Gmail.'); return m; }
function spam_(b) {
  const ids = (Array.isArray(b.ids) ? b.ids : [b.id]).filter(Boolean).slice(0, 100);
  switch (b.action) {
    case 'spams': {
      const threads = GmailApp.getSpamThreads(0, 60);
      return { ok: true, spams: threads.map(resumeSpam_), nonLus: GmailApp.getSpamUnreadCount() };
    }
    case 'promos': {
      const q = 'category:promotions -in:trash -in:spam';
      const threads = GmailApp.search(q, 0, 60);
      return { ok: true, spams: threads.map(resumeSpam_), nonLus: GmailApp.search(`${q} is:unread`, 0, 100).length };
    }
    case 'promo_vider': {
      let n = 0; let lot;
      do { lot = GmailApp.search('category:promotions -in:trash -in:spam', 0, 100); if (lot.length) { GmailApp.moveThreadsToTrash(lot); n += lot.length; } } while (lot.length === 100 && n < 500);
      return { ok: true, supprimes: n };
    }
    case 'promo_bloquer': {
      const email = String(b.email || '').toLowerCase().trim();
      if (!/^[^@\s]+@[^@\s]+$/.test(email)) throw new Error('Adresse invalide.');
      setListe_('SILENCE', liste_('SILENCE').filter((e) => e !== email).concat([email]));
      setListe_('GARDER', liste_('GARDER').filter((e) => e !== email));
      let n = 0; let lot;
      do { lot = GmailApp.search(`from:${email} -in:trash`, 0, 100); if (lot.length) { GmailApp.moveThreadsToTrash(lot); n += lot.length; } } while (lot.length === 100 && n < 500);
      return { ok: true, supprimes: n };
    }
    case 'promo_garder': {
      let importes = 0;
      ids.forEach((id) => {
        const m = fil_(id); const t = m.getThread(); t.moveToInbox(); t.markImportant();
        const email = parseAdresse_(m.getFrom()).email;
        setListe_('GARDER', liste_('GARDER').filter((e) => e !== email).concat([email]));
        setListe_('SILENCE', liste_('SILENCE').filter((e) => e !== email));
        t.getMessages().slice(-3).forEach((x) => { try { if (!dejaImporte_(x.getId())) { traiterMail_(x, true); importes += 1; } } catch (e) { Logger.log('Import promo : ' + e.message); } });
      });
      return { ok: true, importes };
    }
    case 'corbeille': {
      const p = props_();
      return { ok: true, spams: GmailApp.getTrashThreads(0, 60).map(resumeSpam_), auto: p.getProperty('CORBEILLE_AUTO') !== '0',
        dernier: Number(p.getProperty('CORBEILLE_TS') || 0) || null };
    }
    case 'corbeille_auto': { props_().setProperty('CORBEILLE_AUTO', b.auto ? '1' : '0'); return { ok: true, auto: Boolean(b.auto) }; }
    case 'corbeille_restaurer': {
      let importes = 0;
      ids.forEach((id) => {
        const m = fil_(id); const t = m.getThread(); t.moveToInbox();
        t.getMessages().slice(-3).forEach((x) => { try { if (!dejaImporte_(x.getId())) { traiterMail_(x); importes += 1; } } catch (e) { Logger.log('Restauration : ' + e.message); } });
      });
      return { ok: true, importes };
    }
    case 'corbeille_supprimer': {
      const msgIds = [];
      ids.forEach((id) => { try { fil_(id).getThread().getMessages().forEach((x) => msgIds.push(x.getId())); } catch (e) { /* déjà parti */ } });
      supprimerDefinitivement_(msgIds);
      return { ok: true };
    }
    case 'corbeille_vider': return { ok: true, supprimes: viderCorbeille_() };
    case 'corbeille_mettre': {
      let n = 0;
      ids.forEach((id) => { try { fil_(id).moveToTrash(); n += 1; } catch (e) { /* déjà supprimé dans Gmail */ } });
      return { ok: true, n };
    }
    case 'corbeille_lire':
    case 'promo_supprimer':
    case 'promo_lire':
      return spam_(Object.assign({}, b, { action: b.action.replace(/^(promo|corbeille)_/, 'spam_') }));
    case 'spam_lire': {
      const m = fil_(ids[0]); const f = parseAdresse_(m.getFrom());
      try { if (m.isUnread()) m.markRead(); } catch (e) { /* lecture seule */ }
      return { ok: true, mail: { id: m.getId(), de: f.nom || f.email, email: f.email, a: m.getTo(), sujet: m.getSubject(), date: m.getDate().toISOString(),
        texte: String(m.getPlainBody() || htmlEnTexte_(m.getBody()) || '').slice(0, 20000), pieces: m.getAttachments({ includeInlineImages: false }).map((a) => a.getName()) } };
    }
    case 'spam_pas': {
      let importes = 0; const debloque = [];
      ids.forEach((id) => {
        const m = fil_(id); const t = m.getThread(); t.moveToInbox();
        debloque.push(parseAdresse_(m.getFrom()).email);
        t.getMessages().slice(-3).forEach((x) => { try { if (!dejaImporte_(x.getId())) { traiterMail_(x); importes += 1; } } catch (e) { Logger.log('Import après spam : ' + e.message); } });
      });
      setBloques_(bloques_().filter((e) => debloque.indexOf(e) < 0));
      return { ok: true, importes };
    }
    case 'spam_supprimer': { ids.forEach((id) => fil_(id).getThread().moveToTrash()); return { ok: true }; }
    case 'spam_vider': {
      let n = 0; let lot;
      do { lot = GmailApp.getSpamThreads(0, 100); if (lot.length) { GmailApp.moveThreadsToTrash(lot); n += lot.length; } } while (lot.length === 100 && n < 1000);
      return { ok: true, supprimes: n };
    }
    case 'signaler_spam': {
      const emails = [];
      ids.forEach((id) => { try { const m = fil_(id); m.getThread().moveToSpam(); emails.push(parseAdresse_(m.getFrom()).email); } catch (e) { /* déjà supprimé */ } });
      const ajout = String(b.email || '').toLowerCase().trim();
      if (ajout) emails.push(ajout);
      const mine = MES_ADRESSES.map((a) => a.toLowerCase());
      setBloques_(bloques_().concat(emails.filter((e) => e && mine.indexOf(e) < 0 && bloques_().indexOf(e) < 0)));
      return { ok: true };
    }
    default: throw new Error('Action spam inconnue.');
  }
}

function recupererFichier_(docId) {
  if (!/^[0-9a-f-]{36}$/i.test(docId)) throw new Error('Document inconnu.');
  const rows = supabase_('GET', `/rest/v1/documents?select=id,file_name,messages(provider_message_id,source)&id=eq.${docId}&user_id=eq.${USER_ID}`);
  const doc = rows && rows[0];
  if (!doc) throw new Error('Document introuvable dans Supabase.');
  const pid = doc.messages && doc.messages.provider_message_id;
  if (!pid) throw new Error('Le mail d’origine n’est plus dans Clarimail.');
  let msg;
  try { msg = GmailApp.getMessageById(pid); } catch (e) { msg = null; }
  if (!msg) throw new Error('Mail introuvable dans Gmail (supprimé ?).');
  const all = msg.getAttachments({ includeInlineImages: false });
  if (!all.length) throw new Error('Aucune pièce jointe dans ce mail Gmail.');
  const norm = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const sansExt = (t) => String(t || '').replace(/\.[^.]+$/, '');
  const cible = norm(doc.file_name); const stem = norm(sansExt(doc.file_name));
  let hit = all.filter((a) => norm(a.getName()) === cible)[0]
    || (stem ? all.filter((a) => norm(a.getName()).indexOf(stem) >= 0 || stem.indexOf(norm(sansExt(a.getName()))) >= 0)[0] : null);
  const utiles = all.filter((a) => /pdf|image\/(png|jpe?g|gif|webp)/i.test(a.getContentType()) && !/logo|signature|image00/i.test(a.getName()));
  if (!hit && utiles.length === 1) hit = utiles[0];
  if (!hit && all.length === 1) hit = all[0];
  if (!hit) throw new Error(`Pièce jointe « ${doc.file_name} » introuvable (fichiers : ${all.map((a) => a.getName()).join(', ')}).`);
  if (!/pdf|image\/(png|jpe?g|gif|webp)/i.test(hit.getContentType())) throw new Error(`Format non pris en charge (${hit.getContentType()}) : ouvrez le mail dans Gmail.`);
  const chemin = `${USER_ID}/${propre_(pid)}/r-${propre_(hit.getName())}`;
  stocker_(chemin, hit.copyBlob());
  supabase_('PATCH', `/rest/v1/documents?id=eq.${docId}`, { storage_path: chemin });
  return { ok: true, chemin };
}

/* ---------------------------------------------------------------------
   Outils
   --------------------------------------------------------------------- */
// Pièces jointes envoyées depuis Clarimail (fichiers du PC ou du téléphone, en base64)
function piecesJointes_(b) {
  const l = Array.isArray(b.pieces) ? b.pieces.slice(0, 10) : [];
  let total = 0;
  return l.map((p) => {
    const bytes = Utilities.base64Decode(String(p.data || ''));
    total += bytes.length;
    if (total > 20 * 1024 * 1024) throw new Error('Pièces jointes trop lourdes : 20 Mo au total maximum.');
    return Utilities.newBlob(bytes, String(p.type || 'application/octet-stream').slice(0, 100), String(p.nom || 'fichier').replace(/[\\/:*?"<>|]/g, '_').slice(0, 120));
  });
}
const txt = (v, max) => String(v == null ? '' : v).slice(0, max);
/* ---------------------------------------------------------------------
   TRANSFERTS : gros fichiers déposés dans votre Google Drive, lien valable 7 jours
   --------------------------------------------------------------------- */
const TRANSFERT_DOSSIER = 'Clarimail Transferts';
const TRANSFERT_JOURS = 7;
function dossierTransferts_() {
  const p = props_(); const id = p.getProperty('TRANSFERT_DOSSIER_ID');
  if (id) { try { const f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (e) { /* recréé ci-dessous */ } }
  const it = DriveApp.getFoldersByName(TRANSFERT_DOSSIER);
  const f = it.hasNext() ? it.next() : DriveApp.createFolder(TRANSFERT_DOSSIER);
  p.setProperty('TRANSFERT_DOSSIER_ID', f.getId());
  return f;
}
function transfertDebut_(b) {
  const taille = Number(b.taille) || 0;
  if (!(taille > 0)) throw new Error('Fichier vide.');
  const nom = txt(b.nom, 200).replace(/[\\/:*?"<>|]/g, '_') || 'fichier';
  const type = txt(b.type, 120) || 'application/octet-stream';
  const expire = new Date(Date.now() + TRANSFERT_JOURS * 864e5);
  const meta = { name: nom, mimeType: type, parents: [dossierTransferts_().getId()], description: `Clarimail transfert — expire le ${Utilities.formatDate(expire, 'Europe/Paris', 'dd/MM/yyyy')}` };
  const headers = { Authorization: `Bearer ${ScriptApp.getOAuthToken()}`, 'X-Upload-Content-Type': type, 'X-Upload-Content-Length': String(taille) };
  const origine = /^https:\/\/[\w.-]+$/.test(String(b.origine || '')) ? String(b.origine) : '';
  const ouvrir = (h) => UrlFetchApp.fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&supportsAllDrives=true&fields=id', { method: 'post', contentType: 'application/json; charset=UTF-8', headers: h, payload: JSON.stringify(meta), muteHttpExceptions: true });
  let r = null; let direct = false;
  if (origine) { try { r = ouvrir(Object.assign({ Origin: origine }, headers)); direct = r.getResponseCode() === 200; } catch (e) { r = null; } }
  if (!r || r.getResponseCode() !== 200) { r = ouvrir(headers); direct = false; }
  if (r.getResponseCode() !== 200) throw new Error(`Drive a refusé le transfert (${r.getResponseCode()}) : ${r.getContentText().slice(0, 200)}`);
  const h = r.getAllHeaders(); const session = h.Location || h.location;
  if (!session) throw new Error('Drive n’a pas ouvert de session de transfert.');
  return { ok: true, session, direct, expire: expire.toISOString() };
}
function transfertMorceau_(b) {
  const session = txt(b.session, 2000);
  if (session.indexOf('https://www.googleapis.com/upload/drive/') !== 0) throw new Error('Session de transfert invalide.');
  const total = Number(b.total) || 0; const debut = Number(b.debut) || 0;
  const bytes = b.data ? Utilities.base64Decode(String(b.data)) : [];
  const opts = { method: 'put', muteHttpExceptions: true, headers: {} };
  if (bytes.length) { opts.payload = bytes; opts.contentType = 'application/octet-stream'; opts.headers['Content-Range'] = `bytes ${debut}-${debut + bytes.length - 1}/${total}`; }
  else opts.headers['Content-Range'] = `bytes */${total}`;
  const r = UrlFetchApp.fetch(session, opts);
  const code = r.getResponseCode();
  if (code === 200 || code === 201) return { ok: true, fini: true, id: JSON.parse(r.getContentText() || '{}').id };
  if (code === 308) { const range = r.getAllHeaders().Range || r.getAllHeaders().range || ''; const m = String(range).match(/-(\d+)$/); return { ok: true, suite: m ? Number(m[1]) + 1 : 0 }; }
  if (code === 404 || code === 410) throw new Error('Session de transfert expirée : recommencez l’envoi du fichier.');
  throw new Error(`Drive a répondu ${code} pendant le transfert.`);
}
function transfertFin_(b) {
  const f = DriveApp.getFileById(txt(b.id, 200));
  const dossier = dossierTransferts_().getId();
  let dedans = false; const ps = f.getParents(); while (ps.hasNext()) if (ps.next().getId() === dossier) dedans = true;
  if (!dedans) throw new Error('Ce fichier n’est pas un transfert Clarimail.');
  f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  const expire = new Date(f.getDateCreated().getTime() + TRANSFERT_JOURS * 864e5);
  return { ok: true, nom: f.getName(), taille: f.getSize(), lien: `https://drive.google.com/file/d/${f.getId()}/view?usp=sharing`, telechargement: `https://drive.google.com/uc?export=download&id=${f.getId()}`, expire: expire.toISOString() };
}
function transfertAnnuler_(b) {
  const id = txt(b.id, 200); const session = txt(b.session, 2000);
  if (session.indexOf('https://www.googleapis.com/upload/drive/') === 0) { try { UrlFetchApp.fetch(session, { method: 'delete', muteHttpExceptions: true }); } catch (e) { /* déjà fermée */ } }
  if (id) { try { const f = DriveApp.getFileById(id); const ps = f.getParents(); while (ps.hasNext()) if (ps.next().getId() === dossierTransferts_().getId()) { f.setTrashed(true); break; } } catch (e) { /* introuvable */ } }
  return { ok: true };
}
// Efface les transferts de plus de 7 jours (au plus une fois toutes les 6 heures)
function nettoyerTransferts_() {
  const c = CacheService.getScriptCache();
  if (c.get('transferts-nettoyes')) return;
  c.put('transferts-nettoyes', '1', 21600);
  const id = props_().getProperty('TRANSFERT_DOSSIER_ID'); if (!id) return;
  const limite = Date.now() - TRANSFERT_JOURS * 864e5; let n = 0;
  const it = DriveApp.getFolderById(id).getFiles();
  while (it.hasNext()) { const f = it.next(); if (f.getDateCreated().getTime() < limite) { f.setTrashed(true); n += 1; } }
  if (n) Logger.log(`Transferts expirés supprimés : ${n}`);
}
// Bloc « fichiers envoyés par lien » ajouté au mail (texte + carte HTML)
function blocTransferts_(b) {
  const l = (Array.isArray(b.transferts) ? b.transferts : []).filter((t) => t && /^https:\/\/drive\.google\.com\//.test(String(t.lien || ''))).slice(0, 20);
  if (!l.length) return null;
  const esc = (t) => String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const taille = (o) => { const n = Number(o) || 0; return n >= 1e9 ? `${(n / 1e9).toFixed(1).replace('.', ',')} Go` : n >= 1e6 ? `${Math.round(n / 1e6)} Mo` : `${Math.max(1, Math.round(n / 1e3))} Ko`; };
  const exp = Utilities.formatDate(new Date(l.map((t) => t.expire).filter(Boolean).sort()[0] || Date.now() + TRANSFERT_JOURS * 864e5), 'Europe/Paris', 'dd/MM/yyyy');
  const texte = `\n\n📦 Fichiers à télécharger (disponibles jusqu'au ${exp}) :\n${l.map((t) => `• ${txt(t.nom, 200)} (${taille(t.taille)}) : ${t.lien}`).join('\n')}`;
  const html = `<div style="margin-top:18px;border:1px solid #dbe3f0;border-radius:12px;padding:14px 16px;font-family:Arial,sans-serif;max-width:520px">`
    + `<div style="font-size:15px;font-weight:bold;color:#0b1433">📦 ${l.length} fichier${l.length > 1 ? 's' : ''} à télécharger</div>`
    + `<div style="font-size:12px;color:#6b7280;margin:2px 0 10px">Disponible${l.length > 1 ? 's' : ''} jusqu'au ${exp} · envoyé${l.length > 1 ? 's' : ''} avec Clarimail</div>`
    + l.map((t) => `<div style="padding:8px 0;border-top:1px solid #eef1f6"><span style="font-size:14px;color:#111827">${esc(txt(t.nom, 200))}</span> <span style="font-size:12px;color:#6b7280">${taille(t.taille)}</span><br><a href="${esc(t.lien)}" style="display:inline-block;margin-top:6px;background:#2563eb;color:#ffffff;text-decoration:none;font-weight:bold;font-size:13px;padding:7px 14px;border-radius:8px">Télécharger</a></div>`).join('')
    + `</div>`;
  return { texte, html, esc };
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function supaHeaders_() { const k = secret_('SUPABASE_SECRET'); return k.indexOf('sb_') === 0 ? { apikey: k } : { apikey: k, Authorization: `Bearer ${k}` }; }
function cleanHeaders_(h) { const o = {}; Object.keys(h).forEach((k) => { if (h[k] !== undefined) o[k] = h[k]; }); return o; }

function supabase_(method, path, body) {
  const opts = { method: method.toLowerCase(), headers: cleanHeaders_(Object.assign(supaHeaders_(), method === 'PATCH' ? { Prefer: 'return=minimal' } : {})), muteHttpExceptions: true };
  if (body !== undefined) { opts.contentType = 'application/json'; opts.payload = JSON.stringify(body); }
  const r = UrlFetchApp.fetch(SUPABASE_URL + path, opts);
  const code = r.getResponseCode(); const t = r.getContentText();
  if (code >= 300) throw new Error(`Supabase ${code} : ${t.slice(0, 200)}`);
  return t ? JSON.parse(t) : null;
}

function stocker_(chemin, blob) {
  const r = UrlFetchApp.fetch(`${SUPABASE_URL}/storage/v1/object/pieces-jointes/${chemin}`, {
    method: 'post', headers: cleanHeaders_(Object.assign(supaHeaders_(), { 'x-upsert': 'true' })),
    contentType: blob.getContentType(), payload: blob.getBytes(), muteHttpExceptions: true,
  });
  if (r.getResponseCode() >= 300) throw new Error(`Stockage ${r.getResponseCode()} : ${r.getContentText().slice(0, 200)}`);
}

// Connexion sans mot de passe : envoie un lien de connexion à l'une de VOS adresses (Gmail, Outlook…)
function lienConnexion_(b) {
  const adr = String(b.adresse || '').trim().toLowerCase();
  if (MES_ADRESSES.map((a) => a.toLowerCase()).indexOf(adr) < 0) return { ok: false, inconnu: true };
  const cache = CacheService.getScriptCache();
  if (cache.get('lien-' + adr)) return { ok: false, attendre: true };
  cache.put('lien-' + adr, '1', 60);
  const retour = /^https:\/\/[\w.-]+\/[\w./-]*$/.test(String(b.retour || '')) ? String(b.retour) : 'https://mathhansmet-collab.github.io/clarimail/';
  const compte = supabase_('GET', `/auth/v1/admin/users/${USER_ID}`);
  const lien = supabase_('POST', '/auth/v1/admin/generate_link', { type: 'magiclink', email: compte.email });
  const jeton = (lien.properties && lien.properties.hashed_token) || lien.hashed_token;
  if (!jeton) throw new Error('Supabase n’a pas fourni de lien de connexion.');
  const url = `${retour}?jeton=${encodeURIComponent(jeton)}`;
  GmailApp.sendEmail(adr, 'Votre lien de connexion Clarimail',
    `Bonjour,\n\nPour vous connecter à Clarimail, ouvrez ce lien (valable 1 heure, une seule fois) :\n${url}\n\nSi vous n'avez rien demandé, ignorez ce message.`,
    { name: 'Clarimail', htmlBody: `<div style="font-family:Arial,sans-serif;font-size:15px;color:#18181b"><p>Bonjour,</p><p>Pour vous connecter à Clarimail, touchez le bouton ci-dessous.</p><p><a href="${url}" style="display:inline-block;background:#2563eb;color:#fff;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:10px">Se connecter à Clarimail</a></p><p style="color:#71717a;font-size:13px">Lien valable 1 heure, une seule fois. Si vous n'avez rien demandé, ignorez ce message.</p></div>` });
  return { ok: true };
}

function verifierSession_(token) {
  if (!token) throw new Error('Session Clarimail non reconnue : reconnectez-vous.');
  const cache = CacheService.getScriptCache();
  const cle = 'jeton-' + Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, token)).slice(0, 40);
  if (cache.get(cle)) return;
  const r = UrlFetchApp.fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: { apikey: secret_('SUPABASE_SECRET'), Authorization: `Bearer ${token}` }, muteHttpExceptions: true });
  let u = {}; try { u = JSON.parse(r.getContentText()); } catch (e) { u = {}; }
  if (r.getResponseCode() !== 200 || u.id !== USER_ID) throw new Error('Session Clarimail non reconnue : reconnectez-vous.');
  cache.put(cle, '1', 300);
}

// Appel à Groq (gratuit) avec changement de modèle si la limite d'un modèle est atteinte
function groq_(messages, modeles, maxTokens) {
  const key = secret_('GROQ_KEY');
  let derniere = '';
  for (let i = 0; i < modeles.length; i += 1) {
    const model = modeles[i];
    const payload = { model, messages, temperature: 0.2, max_tokens: maxTokens };
    if (model.indexOf('gpt-oss') >= 0) payload.reasoning_effort = 'low';
    for (let essai = 0; essai < 2; essai += 1) {
      const r = UrlFetchApp.fetch(groqUrl_(), { method: 'post', contentType: 'application/json', headers: { Authorization: `Bearer ${key}` }, payload: JSON.stringify(payload), muteHttpExceptions: true });
      const code = r.getResponseCode();
      if (code === 200) {
        const j = JSON.parse(r.getContentText());
        const t = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
        const propre = t ? String(t).replace(/<think>[\s\S]*?<\/think>/g, '').trim() : '';
        if (propre) return propre;
        derniere = 'réponse vide'; break;
      }
      derniere = `${code} ${r.getContentText().slice(0, 160)}`;
      if (code === 401) throw new Error('Clé Groq refusée : vérifiez la propriété GROQ_KEY.');
      if (code === 429) {
        const h = r.getHeaders(); const attente = Number(h['retry-after'] || h['Retry-After'] || 0);
        if (essai === 0 && attente > 0 && attente <= 20) { Utilities.sleep(attente * 1000 + 500); continue; }
      }
      break; // modèle suivant
    }
  }
  if (/^429/.test(derniere)) throw new Error('LIMITE_IA ' + derniere);
  throw new Error('IA indisponible : ' + derniere);
}

function lireJson_(raw) {
  const s = String(raw || ''); const a = s.indexOf('{'); const z = s.lastIndexOf('}');
  if (a < 0 || z < a) throw new Error('Réponse de l’IA sans JSON : ' + s.slice(0, 120));
  return JSON.parse(s.slice(a, z + 1));
}

// Texte d'un PDF via Google Drive (service avancé « Drive API » à ajouter dans Services)
function pdfEnTexte_(blob) {
  if (typeof Drive === 'undefined') return '';
  let id = null;
  try {
    const f = Drive.Files.create({ name: 'clarimail-tmp', mimeType: 'application/vnd.google-apps.document' }, blob, { ocrLanguage: 'fr' });
    id = f.id;
    return DocumentApp.openById(id).getBody().getText().replace(/\n{3,}/g, '\n\n').trim();
  } catch (e) { Logger.log('Lecture PDF impossible : ' + e.message); return ''; }
  finally { if (id) { try { Drive.Files.remove(id); } catch (e) { /* déjà supprimé */ } } }
}

function parseAdresse_(s) {
  const t = String(s || '').trim();
  const m = t.match(/^(.*?)\s*<([^>]+)>$/);
  return m ? { nom: m[1].replace(/^"|"$/g, '').trim(), email: m[2].trim().toLowerCase() } : { nom: '', email: t.toLowerCase() };
}
function propre_(t) { return String(t || 'fichier').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w.-]+/g, '_').slice(0, 80); }
function htmlEnTexte_(html) {
  return String(html || '').replace(/<(style|script)[\s\S]*?<\/\1>/gi, '')
    .replace(/<a\b[^>]*?href=["'](https?:[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, (x, u, t) => { const l = t.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); return l && l !== u ? `${l} [${u.replace(/&amp;/g, '&')}]` : u.replace(/&amp;/g, '&'); })
    .replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|tr|li|h\d)>/gi, '\n')
    .replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'").replace(/&euro;/g, '€').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}
