# Clarimail

Application web de tri intelligent des e-mails. Elle regroupe les discussions par contact et par catégorie, extrait les documents et factures, repère les échéances et les spams, et rédige des réponses et de nouveaux mails avec l'IA.

**Application en ligne :** https://mathhansmet-collab.github.io/clarimail/

## Fonctionnalités

### Connexion et comptes
- Connexion avec Google ou Microsoft, ou par **lien de connexion envoyé par e-mail**, utilisable avec Outlook, Orange, GMX et les autres adresses (sans Azure). Le lien est envoyé à toutes les adresses du compte.
- Mot de passe oublié, connexion directe sur tout appareil, réglages synchronisés.
- Session renouvelée avant expiration, erreurs 401 gérées, bouton « Reconnecter le compte ».
- Filtre par compte en tête de liste (Gmail, Outlook redirigé vers Gmail…).

### Boîte de réception
- Mails les plus récents en premier, non lus en gras, relève toutes les 10 s quand l'appli est ouverte.
- **Tri hybride** : règles locales d'abord, IA rapide sur les 200 premiers caractères, IA complète seulement si nécessaire.
- Tuiles de filtres rapides, bouton Réinitialiser, catégories repliables.
- Onglets **Promotions** (lecture, suppression, se désabonner, « ce n'est pas une pub »), **Spam** (relié au dossier Spam de Gmail), **Envoyés**, **Archives** et **Corbeille**. Un mail supprimé va dans la Corbeille de Clarimail et de Gmail, et la Corbeille est vidée automatiquement chaque semaine.
- Cases à cocher pour la sélection multiple, la suppression et l'archivage groupés, et l'archivage groupé des newsletters.
- Liens, boutons, adresses e-mail et numéros de téléphone cliquables dans les mails, affichés en pastilles. Les adresses postales s'ouvrent dans GPS PMR.

### Lecture et rédaction avec l'IA
- **« Lire clairement »** sur chaque mail : résumé, version en langage simple, actions à faire, engagements pris et brouillons de réponse.
- Briefing rapide calculé localement et actions rapides sur le fil ouvert.
- Répondre, transférer ou écrire un nouveau mail vers n'importe quelle adresse, avec une proposition de l'IA.
- Pièces jointes depuis le PC ou le téléphone (nouveau mail, réponse, transfert), aperçu et téléchargement des pièces reçues.
- **Documents** rangés en dossiers par société, avec recherche et assistant de recherche (IA + sources).

### Confort d'usage
- Thème clair, sombre ou automatique.
- Sur mobile : assistant en panneau glissant (bottom sheet), bouton flottant, bouton Retour. Le bouton IA rétractable garde son état.
- Raccourcis clavier : `J` / `K` (discussion suivante / précédente), `E` (archiver), `R` (répondre), `/` (rechercher), `Échap` (fermer), `?` (aide).
- Nombre de non lus dans le titre de l'onglet. Installation en PWA.

## Organisation du dépôt

| Chemin | Contenu |
|---|---|
| `index.html` | Version publiée par GitHub Pages : application complète en un seul fichier, générée par `src/build.sh` |
| `manifest.json`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` | Installation PWA |
| `src/App.jsx`, `src/main.jsx` | Code source de l'application (React 18) |
| `src/in.css`, `src/tailwind.config.js`, `src/gen_dark.py` | Styles Tailwind et génération du thème sombre |
| `src/build.sh`, `src/package.json` | Construction (Tailwind + esbuild → `../index.html`) |
| `script/Clarimail-AppsScript.gs` | Script Google Apps Script **générique**, à personnaliser |
| `supabase/clarimail-schema.sql` | Schéma Supabase : tables, sécurité, fonction d'import, stockage |

Le script personnel de Mathieu a été retiré du dépôt public et ajouté au `.gitignore`. Seule la version générique est publiée.

## Architecture, sources de données et API

- **Supabase** : authentification et stockage des tables `contacts`, `messages`, `documents` et `actions`, ainsi que des pièces jointes (Storage). La fonction `ingest_email` importe les mails et le déclencheur `after_message_delete` fait le ménage. La sécurité RLS limite chaque utilisateur à ses propres données.
- **Google Apps Script** (gratuit) : un déclencheur relève Gmail chaque minute, fait trier chaque mail par l'IA **Groq** (`api.groq.com`, gratuite) et l'envoie dans Supabase. Le script est publié comme application web (`script.google.com/macros/s/…`) et répond aux actions de l'appli : `sync`, `envoyer`, `transferer`, `nouveau`, `chercher`, `clarifier`, `rediger`, `fichier`, `lien_connexion`. Il utilise aussi l'API Gmail pour les suppressions groupées.
- **IGN Géoplateforme** (`data.geopf.fr/geocodage`) : reconnaissance des adresses postales dans les mails.
- **GPS PMR** : les adresses s'ouvrent dans https://mathhansmet-collab.github.io/GPS_PMR/.

Les clés secrètes (Supabase `sb_secret_…`, Groq `gsk_…`) sont rangées **uniquement** dans les *Propriétés du script* Google, jamais dans ce dépôt.

## Installation

1. **Supabase** : créez un projet, puis exécutez `supabase/clarimail-schema.sql` dans le SQL Editor.
2. **Google Apps Script** : créez un projet sur script.google.com, collez `script/Clarimail-AppsScript.gs`, renseignez `SUPABASE_URL` et ajoutez dans les Propriétés du script `SUPABASE_SECRET` (clé `sb_secret_…`) et `GROQ_KEY` (clé `gsk_…`). Exécutez la fonction `installer()` : elle teste Supabase et Groq puis programme la relève chaque minute. Déployez ensuite le script en application web.
3. **Appli** : à la première ouverture, indiquez l'adresse Supabase, la clé publique et l'adresse du service Apps Script. Vous pouvez aussi les intégrer au build (voir ci-dessous).

## Construire et lancer en local

```bash
cd src
npm install
npm run build        # régénère ../index.html
# Valeurs par défaut intégrées (facultatif) :
CLARIMAIL_URL=https://xxx.supabase.co CLARIMAIL_KEY=sb_publishable_… CLARIMAIL_SERVICE=https://script.google.com/macros/s/…/exec npm run build
cd .. && python3 -m http.server 8080   # puis http://localhost:8080/
```

Sans configuration, l'appli s'ouvre en **mode démo** avec des données fictives.

## Déploiement GitHub Pages

Settings → Pages → Branch : `main` / `(root)`. L'appli est servie à `https://mathhansmet-collab.github.io/clarimail/`. Le service worker du portail (dépôt `mathhansmet-collab.github.io`) met en cache ses fichiers principaux pour l'ouverture hors ligne. Pensez à reconstruire `index.html` avant chaque publication.

## Changements récents

**12/12/2026**
- Étapes 1 à 7 : bouton IA rétractable et filtre de compte, tuiles de filtres et archives, briefing local et actions rapides, raccourcis clavier, renouvellement de session et bouton Reconnecter, tri hybride, ergonomie mobile.
- « Lire clairement » : résumé, langage simple, actions, engagements et brouillons sur chaque mail.
- Cases à cocher redessinées, sélection multiple, suppression et archivage groupés.
- Adresse du service intégrée : le lien de connexion par e-mail fonctionne sur tout appareil.
- Script personnel retiré du dépôt public (ajouté au `.gitignore`).

**06/12/2026**
- Création du dépôt (application, code source, script Google, schéma Supabase), déplacé depuis le portail.
- Connexion Google / Microsoft, mot de passe oublié, lien de connexion par e-mail pour Outlook, Orange et GMX.
- Onglets Promotions et Corbeille (vidage hebdomadaire), suppression synchronisée avec Gmail.
- Pièces jointes à l'envoi, documents classés par société, liens cliquables, notifications d'erreur avec icône.
