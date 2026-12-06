# Clarimail

Application web de tri intelligent des e-mails (Gmail, et Outlook redirigé vers Gmail) : discussions regroupées par contact et par catégorie, documents et factures extraits, échéances, spam, réponses et nouveaux mails rédigés par l'IA.

**Application en ligne :** https://mathhansmet-collab.github.io/clarimail/

## Organisation du dépôt

| Dossier | Contenu |
|---|---|
| `/` (racine) | Version publiée par GitHub Pages : `index.html` (tout-en-un), manifeste et icônes |
| `src/` | Code source de l'application (React + Tailwind + lucide-react + Supabase) |
| `script/` | Script Google Apps Script (tri automatique avec l'IA Groq, réponses, envoi, spam, pièces jointes) — version générique, à personnaliser |
| `supabase/` | Schéma de la base Supabase (tables, sécurité, fonction d'import, stockage) |

## Reconstruire l'application

```bash
cd src
npm install
npm run build   # régénère ../index.html
```

## Fonctionnement

- **Supabase** stocke les contacts, mails nettoyés, documents, échéances et pièces jointes (accès protégé par connexion).
- **Google Apps Script** (gratuit) relève Gmail chaque minute (toutes les 10 s quand l'appli est ouverte), fait trier chaque mail par l'IA **Groq** (gratuite) et l'envoie dans Supabase. Il sert aussi l'appli pour répondre, transférer, envoyer, gérer le spam et récupérer les pièces jointes.
- Les clés secrètes (Supabase `sb_secret_…`, Groq `gsk_…`) sont rangées uniquement dans les *Propriétés du script* Google, jamais dans ce dépôt.
