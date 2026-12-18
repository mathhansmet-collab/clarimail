import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Mail, Users, FileText, Sparkles, RefreshCw, Search, X, ChevronLeft, Paperclip, Eye, Send,
  PanelRightClose, PanelRightOpen, Menu, Receipt, FileSignature, FileSpreadsheet, LayoutGrid, List,
  MessageSquare, CheckCircle2, Check, Package, RotateCw, Plus, ArrowUpRight, Inbox, Image as ImageIcon, History, Loader2,
  Settings, LogOut, AlertTriangle, Database, ExternalLink,
  ListChecks, Circle, Download, ArrowUpDown, ChevronDown, Trash2, MoreHorizontal, Reply, Copy, Moon, Sun, Monitor, LayoutList, Rows3, SquarePen, ShieldAlert, ShieldCheck, Forward, Phone, Globe, MapPin, Link2, Glasses, Archive, ArchiveRestore, Wallet, Newspaper, Tag, BellOff, Undo2, Folder, FolderOpen, ChevronRight, LogIn,
} from 'lucide-react';
import { createClient } from '@supabase/supabase-js';

/* =========================================================================
   Données de démonstration (fictives)
   ========================================================================= */
const DEMO_ME = { name: 'Alex Martin', gmail: 'alex.martin@gmail.com', outlook: 'a.martin@entreprise.fr' };
const ME = { ...DEMO_ME };

const DEMO_CONTACTS = [
  {
    id: 'edf', name: 'EDF Pro', email: 'service-clients@edf-pro.fr', org: 'EDF Entreprises',
    category: 'Factures', source: 'outlook', avatar: 'bg-blue-600',
    summary: 'Facture de novembre : 438,62 €, prélevée le 12 décembre.',
    keywords: ['electricite', 'energie', 'edf', 'courant', 'kwh', 'compteur', 'chauffage'],
    signature: 'Service Clients EDF Entreprises\nCe message est envoyé automatiquement, merci de ne pas y répondre.',
    keyPoints: [
      'Facture d’octobre : 401,17 € TTC, prélevée le 12 novembre.',
      'Hausse expliquée par le chauffage et la puissance souscrite de 18 kVA.',
      'Proposition : passer en heures creuses (environ 8 % d’économie) et audit énergétique gratuit.',
      'Facture de novembre : 438,62 € TTC, prélèvement le 12 décembre.',
    ],
    messages: [
      { id: 'e1', from: 'them', date: '2026-10-30T07:02', subject: 'Votre facture d’électricité d’octobre est disponible', text: 'Bonjour, votre facture d’octobre 2026 pour le site du 14 rue des Lilas est disponible dans votre espace client. Montant : 401,17 € TTC, prélevé le 12 novembre.', quoted: null, attachments: ['d2'] },
      { id: 'e2', from: 'me', date: '2026-11-03T09:41', subject: 'Hausse de consommation', text: 'Bonjour, ma facture d’octobre est nettement plus élevée qu’en septembre alors que l’activité est la même. Pouvez-vous m’expliquer cet écart ?', quoted: 'Le 30 oct. 2026 à 07:02, EDF Pro <service-clients@edf-pro.fr> a écrit :\n> Bonjour, votre facture d’octobre 2026 pour le site du 14 rue des Lilas est disponible…\n> Montant : 401,17 € TTC…' },
      { id: 'e3', from: 'them', date: '2026-11-05T14:15', subject: 'RE: Hausse de consommation', text: 'Bonjour, l’écart vient de la reprise du chauffage électrique et de votre puissance souscrite de 18 kVA. Un passage en option heures creuses vous ferait économiser environ 8 %. Nous pouvons aussi organiser un audit énergétique gratuit de votre local.', quoted: 'Le 3 nov. 2026 à 09:41, Alex Martin <a.martin@entreprise.fr> a écrit :\n> Bonjour, ma facture d’octobre est nettement plus élevée…\n>> Le 30 oct. 2026 à 07:02, EDF Pro a écrit :\n>> Bonjour, votre facture d’octobre 2026…' },
      { id: 'e4', from: 'them', date: '2026-11-29T07:05', subject: 'Votre facture d’électricité de novembre est disponible', text: 'Bonjour, votre facture de novembre 2026 est disponible. Montant : 438,62 € TTC, prélevé le 12 décembre sur votre compte professionnel.', quoted: null, attachments: ['d1'] },
    ],
  },
  {
    id: 'sophie', name: 'Sophie Laurent', email: 'sophie.laurent@agence-pixelnord.fr', org: 'Agence Pixel Nord',
    category: 'Projets', source: 'outlook', avatar: 'bg-orange-500',
    summary: 'Maquettes validées : mise en ligne du site prévue le 19 janvier.',
    keywords: ['site', 'web', 'projet web', 'refonte', 'maquette', 'agence', 'pixel', 'blog', 'acompte'],
    signature: 'Sophie Laurent\nCheffe de projet — Agence Pixel Nord\n12 quai du Wault, 59000 Lille',
    keyPoints: [
      'Devis de refonte du site vitrine + prise de rendez-vous en ligne : 6 240 € TTC, 9 semaines.',
      'Blog et SEO technique inclus ; rédaction des textes à votre charge ; hébergement conservé.',
      'Acompte de 30 % (1 872 €) facturé le 6 novembre.',
      'Maquettes validées : recette le 12 janvier, mise en ligne le 19 janvier.',
      'À faire : envoyer les textes de la page « À propos » avant le 15 décembre.',
    ],
    messages: [
      { id: 's1', from: 'them', date: '2026-10-14T10:20', subject: 'Refonte de votre site — proposition', text: 'Bonjour Alex, merci pour notre rendez-vous. Voici notre proposition pour la refonte de votre site vitrine avec un module de prise de rendez-vous en ligne : 6 240 € TTC, pour un délai de 9 semaines après signature.', quoted: null, attachments: ['d3'] },
      { id: 's2', from: 'me', date: '2026-10-15T18:32', subject: 'RE: Refonte de votre site', text: 'Merci Sophie. Deux questions : une rubrique blog est-elle prévue, et le référencement est-il compris ? Je souhaite aussi garder mon hébergement actuel.', quoted: 'Le 14 oct. 2026 à 10:20, Sophie Laurent a écrit :\n> Bonjour Alex, merci pour notre rendez-vous. Voici notre proposition…' },
      { id: 's3', from: 'them', date: '2026-10-16T09:05', subject: 'RE: RE: Refonte de votre site', text: 'Oui, le blog est inclus, ainsi que le SEO technique de base. La rédaction des articles reste de votre côté. Aucun souci pour l’hébergement. Un acompte de 30 % est demandé à la signature.', quoted: 'Le 15 oct. 2026 à 18:32, Alex Martin a écrit :\n> Merci Sophie. Deux questions…\n>> Le 14 oct. 2026 à 10:20, Sophie Laurent a écrit :\n>> Bonjour Alex…' },
      { id: 's4', from: 'them', date: '2026-11-06T11:48', subject: 'Facture d’acompte et planning', text: 'Bonne nouvelle, nous avons bien reçu le devis signé ! Vous trouverez la facture d’acompte de 1 872 €. Les premières maquettes arriveront autour du 25 novembre.', quoted: 'Le 5 nov. 2026, Alex Martin a écrit :\n> Bonjour, voici le devis signé…', attachments: ['d4'] },
      { id: 's5', from: 'them', date: '2026-12-02T16:30', subject: 'Maquettes validées — planning de mise en ligne', text: 'Merci pour vos retours : le bouton de prise de rendez-vous est plus visible et la palette est ajustée. Recette prévue le 12 janvier, mise en ligne le 19 janvier. Il me manque seulement les textes de la page « À propos », idéalement avant le 15 décembre.', quoted: 'Le 1 déc. 2026, Alex Martin a écrit :\n> C’est validé avec deux retouches…\n>> Le 25 nov. 2026, Sophie Laurent a écrit :\n>> Voici les maquettes…' },
    ],
  },
  {
    id: 'bp', name: 'Banque Populaire', email: 't.bernard@bp-agence-lille.fr', org: 'Thomas Bernard, conseiller pro',
    category: 'Banque', source: 'gmail', avatar: 'bg-red-700',
    summary: 'Contrat de prêt équipement à renvoyer signé avant le 15 décembre.',
    keywords: ['banque', 'pret', 'credit', 'emprunt', 'taux', 'equipement', 'conseiller', 'deblocage'],
    signature: 'Thomas Bernard\nConseiller clientèle professionnelle\nBanque Populaire — Agence Lille République',
    keyPoints: [
      'Prêt équipement de 25 000 € sur 5 ans au taux fixe de 4,10 %.',
      'Frais de dossier : 250 € ; remboursement anticipé sans pénalité après 12 mois.',
      'Contrat à renvoyer signé avant le 15 décembre ; fonds débloqués sous 48 h.',
    ],
    messages: [
      { id: 'b1', from: 'them', date: '2026-11-04T10:12', subject: 'Votre demande de financement', text: 'Bonjour Monsieur Martin, j’ai le plaisir de vous confirmer l’accord pour votre prêt équipement de 25 000 € sur 5 ans, au taux fixe de 4,10 %.', quoted: null },
      { id: 'b2', from: 'me', date: '2026-11-05T08:50', subject: 'RE: Votre demande de financement', text: 'Merci beaucoup ! Pouvez-vous me préciser le montant des frais de dossier et les conditions de remboursement anticipé ?', quoted: 'Le 4 nov. 2026 à 10:12, Banque Populaire a écrit :\n> Bonjour Monsieur Martin, j’ai le plaisir de vous confirmer…' },
      { id: 'b3', from: 'them', date: '2026-11-07T15:22', subject: 'Contrat de prêt à signer', text: 'Les frais de dossier s’élèvent à 250 €. Le remboursement anticipé est sans pénalité au-delà de 12 mois. Vous trouverez le contrat à me retourner signé avant le 15 décembre.', quoted: 'Le 5 nov. 2026 à 08:50, Alex Martin a écrit :\n> Merci beaucoup ! Pouvez-vous me préciser…', attachments: ['d5'] },
      { id: 'b4', from: 'me', date: '2026-11-20T19:04', subject: 'RE: Contrat de prêt à signer', text: 'Je vous renvoie le contrat signé en début de semaine prochaine. Combien de temps faut-il ensuite pour le déblocage des fonds ?', quoted: 'Le 7 nov. 2026 à 15:22, Banque Populaire a écrit :\n> Les frais de dossier s’élèvent à 250 €…' },
      { id: 'b5', from: 'them', date: '2026-11-21T09:30', subject: 'RE: RE: Contrat de prêt à signer', text: 'Les fonds sont débloqués sous 48 h ouvrées après réception du contrat signé. Bon week-end !', quoted: 'Le 20 nov. 2026 à 19:04, Alex Martin a écrit :\n> Je vous renvoie le contrat signé…' },
    ],
  },
  {
    id: 'dupont', name: 'Jean Dupont', email: 'j.dupont@cabinet-dupont-expertise.fr', org: 'Cabinet Dupont Expertise — comptable',
    category: 'Administratif', source: 'outlook', avatar: 'bg-slate-600',
    summary: 'Devis du bilan 2026 à valider, inventaire du stock attendu avant le 10 janvier.',
    keywords: ['comptable', 'comptabilite', 'tva', 'bilan', 'honoraires', 'liasse', 'inventaire', 'expert'],
    signature: 'Jean Dupont\nExpert-comptable — Cabinet Dupont Expertise\n03 20 00 00 00',
    keyPoints: [
      'TVA du 3e trimestre déclarée : 1 284 € réglés fin octobre.',
      'Facture d’honoraires du 4e trimestre : 540 € TTC.',
      'Devis du bilan annuel 2026 : 1 680 € TTC, liasse fiscale et assemblée d’approbation comprises.',
      'À fournir : inventaire du stock au 31 décembre, avant le 10 janvier.',
    ],
    messages: [
      { id: 'j1', from: 'me', date: '2026-10-20T17:10', subject: 'Pièces du 3e trimestre', text: 'Bonjour Jean, voici les relevés bancaires et les factures d’achat du 3e trimestre pour la déclaration de TVA.', quoted: null },
      { id: 'j2', from: 'them', date: '2026-10-24T11:00', subject: 'RE: Pièces du 3e trimestre', text: 'Merci Alex. La TVA du trimestre est déclarée : 1 284 € à régler avant le 31 octobre, le prélèvement est programmé.', quoted: 'Le 20 oct. 2026 à 17:10, Alex Martin a écrit :\n> Bonjour Jean, voici les relevés bancaires…' },
      { id: 'j3', from: 'them', date: '2026-11-25T09:15', subject: 'Honoraires T4 et devis bilan 2026', text: 'Bonjour, ci-joint la facture d’honoraires du 4e trimestre (540 €) ainsi que le devis pour le bilan annuel 2026 (1 680 €), à valider quand vous le pouvez.', quoted: null, attachments: ['d6', 'd9'] },
      { id: 'j4', from: 'me', date: '2026-11-27T21:02', subject: 'RE: Honoraires T4 et devis bilan 2026', text: 'C’est noté pour les honoraires. Le devis du bilan comprend-il la liasse fiscale ?', quoted: 'Le 25 nov. 2026 à 09:15, Jean Dupont a écrit :\n> Bonjour, ci-joint la facture d’honoraires…' },
      { id: 'j5', from: 'them', date: '2026-11-28T10:40', subject: 'RE: RE: Honoraires T4 et devis bilan 2026', text: 'Oui, la liasse fiscale et l’assemblée d’approbation des comptes sont comprises. J’aurai besoin de l’inventaire de votre stock au 31 décembre, avant le 10 janvier.', quoted: 'Le 27 nov. 2026 à 21:02, Alex Martin a écrit :\n> C’est noté pour les honoraires…' },
    ],
  },
  {
    id: 'sncf', name: 'SNCF Connect', email: 'confirmation@sncf-connect.com', org: 'Billets de train',
    category: 'Personnel', source: 'gmail', avatar: 'bg-teal-600',
    summary: 'Paris → Lyon le 12 décembre à 8 h 04, voiture 14, place 52.',
    keywords: ['train', 'billet', 'voyage', 'lyon', 'sncf', 'tgv', 'trajet'],
    signature: 'SNCF Connect\nMessage automatique, merci de ne pas répondre.',
    keyPoints: [
      'Aller Paris Gare de Lyon → Lyon Part-Dieu le 12 décembre, 8 h 04 – 10 h 00.',
      'Retour le 14 décembre à 18 h 30.',
      'Total payé : 128,40 € ; voiture 14, place 52.',
    ],
    messages: [
      { id: 't1', from: 'them', date: '2026-11-18T20:14', subject: 'Confirmation de votre voyage Paris → Lyon', text: 'Votre réservation est confirmée : aller le samedi 12 décembre, Paris Gare de Lyon 8 h 04 → Lyon Part-Dieu 10 h 00 ; retour le lundi 14 décembre à 18 h 30. Total : 128,40 €.', quoted: null },
      { id: 't2', from: 'them', date: '2026-11-18T20:16', subject: 'Votre e-billet et votre reçu', text: 'Votre e-billet est disponible ci-joint et dans l’application. Présentez le QR code au contrôle.', quoted: null, attachments: ['d7'] },
      { id: 't3', from: 'them', date: '2026-12-03T08:00', subject: 'Votre voyage approche', text: 'Plus que quelques jours avant votre départ pour Lyon. Votre place : voiture 14, place 52. Pensez à arriver 15 minutes avant le départ.', quoted: null },
    ],
  },
  {
    id: 'marie', name: 'Marie Lefèvre', email: 'marie.lefevre@gmail.com', org: 'Personnel',
    category: 'Personnel', source: 'gmail', avatar: 'bg-pink-500',
    summary: 'Dîner samedi soir à Lyon avec Paul ; apporter l’album photo.',
    keywords: ['marie', 'lyon', 'diner', 'week-end', 'album', 'photos', 'paul'],
    signature: 'Marie',
    keyPoints: [
      'Séjour chez Marie à Lyon du 12 au 14 décembre.',
      'Dîner samedi soir avec Paul.',
      'Apporter l’album photo de grand-mère.',
    ],
    messages: [
      { id: 'm1', from: 'them', date: '2026-11-16T19:22', subject: 'Tu passes à Lyon ?', text: 'Coucou ! Paul m’a dit que tu venais peut-être à Lyon en décembre. Tu as des dates ?', quoted: null },
      { id: 'm2', from: 'me', date: '2026-11-16T20:05', subject: 'RE: Tu passes à Lyon ?', text: 'Oui ! Du 12 au 14 décembre, j’arrive vers 10 h à Part-Dieu.', quoted: 'Le 16 nov. 2026 à 19:22, Marie Lefèvre a écrit :\n> Coucou ! Paul m’a dit que tu venais…' },
      { id: 'm3', from: 'them', date: '2026-11-17T08:40', subject: 'RE: RE: Tu passes à Lyon ?', text: 'Génial, tu dors à la maison ! On fait un dîner samedi soir avec Paul. Tu pourras apporter l’album photo de grand-mère ?', quoted: 'Le 16 nov. 2026 à 20:05, Alex Martin a écrit :\n> Oui ! Du 12 au 14 décembre…' },
      { id: 'm4', from: 'me', date: '2026-12-03T22:10', subject: 'RE: RE: RE: Tu passes à Lyon ?', text: 'C’est noté pour l’album. À samedi, j’arrive à 10 h à Part-Dieu !', quoted: 'Le 17 nov. 2026 à 08:40, Marie Lefèvre a écrit :\n> Génial, tu dors à la maison !…' },
    ],
  },
  {
    id: 'horizon', name: 'Assurance Horizon', email: 'contrats@assurance-horizon.fr', org: 'Multirisque professionnelle',
    category: 'Administratif', source: 'gmail', avatar: 'bg-violet-600',
    summary: 'Contrat multirisque pro actif ; 57 € prélevés chaque mois.',
    keywords: ['assurance', 'multirisque', 'contrat', 'cotisation', 'attestation', 'local'],
    signature: 'Service Contrats — Assurance Horizon',
    keyPoints: [
      'Contrat multirisque professionnelle pour le local, en vigueur depuis le 1er décembre.',
      'Cotisation annuelle de 684 €, mensualisée à 57 € par mois.',
      'Attestation d’assurance disponible dans l’espace client.',
    ],
    messages: [
      { id: 'a1', from: 'me', date: '2026-10-28T12:30', subject: 'Demande de devis multirisque pro', text: 'Bonjour, je souhaite assurer mon local professionnel de 45 m² (matériel, dégâts des eaux, responsabilité civile). Pouvez-vous m’adresser une proposition ?', quoted: null },
      { id: 'a2', from: 'them', date: '2026-11-12T10:00', subject: 'Votre contrat multirisque professionnelle', text: 'Bonjour, vous trouverez votre contrat : cotisation annuelle de 684 € TTC, prise d’effet le 1er décembre 2026.', quoted: 'Le 28 oct. 2026 à 12:30, Alex Martin a écrit :\n> Bonjour, je souhaite assurer mon local…', attachments: ['d8'] },
      { id: 'a3', from: 'them', date: '2026-11-30T09:00', subject: 'Attestation et échéancier', text: 'Votre contrat est actif. La cotisation est mensualisée à 57 € par mois, premier prélèvement le 5 décembre. Votre attestation est disponible dans votre espace client.', quoted: null },
    ],
  },
];

const DEMO_DOCUMENTS = [
  { id: 'd1', name: 'Facture_EDF_Pro_Novembre_2026.pdf', kind: 'pdf', type: 'Factures', contactId: 'edf', messageId: 'e4', date: '2026-11-29', amount: 438.62, label: 'Facture d’électricité — novembre 2026', aiSummary: 'Consommation de 1 742 kWh, prélèvement le 12 décembre.', lines: [['Abonnement 18 kVA', 46.2], ['Consommation 1 742 kWh', 319.32], ['Taxes et contributions', 73.1]] },
  { id: 'd2', name: 'Facture_EDF_Pro_Octobre_2026.pdf', kind: 'pdf', type: 'Factures', contactId: 'edf', messageId: 'e1', date: '2026-10-30', amount: 401.17, label: 'Facture d’électricité — octobre 2026', aiSummary: 'Consommation de 1 590 kWh, prélevée le 12 novembre.', lines: [['Abonnement 18 kVA', 46.2], ['Consommation 1 590 kWh', 291.45], ['Taxes et contributions', 63.52]] },
  { id: 'd3', name: 'Devis_Refonte_Site_PixelNord.pdf', kind: 'pdf', type: 'Devis', contactId: 'sophie', messageId: 's1', date: '2026-10-14', amount: 6240, label: 'Devis refonte du site web', aiSummary: 'Site vitrine, blog et prise de rendez-vous en ligne ; 9 semaines.', lines: [['Ateliers et arborescence', 720], ['Maquettes (10 pages)', 1800], ['Intégration + module de rendez-vous', 3240], ['SEO technique et mise en ligne', 480]] },
  { id: 'd4', name: 'Facture_Acompte_PixelNord.pdf', kind: 'pdf', type: 'Factures', contactId: 'sophie', messageId: 's4', date: '2026-11-06', amount: 1872, label: 'Facture d’acompte (30 %) — refonte du site', aiSummary: 'Acompte de 30 % sur le devis de 6 240 €.', lines: [['Acompte 30 % sur devis DV-2026-041', 1872]] },
  { id: 'd5', name: 'Contrat_Pret_Equipement_BP.pdf', kind: 'pdf', type: 'Contrats', contactId: 'bp', messageId: 'b3', date: '2026-11-07', amount: null, label: 'Contrat de prêt équipement — 25 000 €', aiSummary: '25 000 € sur 60 mois à 4,10 %, à signer avant le 15 décembre.', lines: [['Capital emprunté', 25000], ['Taux fixe', '4,10 %'], ['Durée', '60 mois'], ['Frais de dossier', 250]] },
  { id: 'd6', name: 'Facture_Honoraires_T4_Dupont.pdf', kind: 'pdf', type: 'Factures', contactId: 'dupont', messageId: 'j3', date: '2026-11-25', amount: 540, label: 'Honoraires comptables — 4e trimestre', aiSummary: 'Tenue comptable et déclaration de TVA du trimestre.', lines: [['Tenue comptable T4', 380], ['Déclaration de TVA', 70], ['TVA 20 %', 90]] },
  { id: 'd7', name: 'E-billet_Paris-Lyon.png', kind: 'image', ticket: true, type: 'Reçus', contactId: 'sncf', messageId: 't2', date: '2026-11-18', amount: 128.4, label: 'E-billet et reçu — Paris ⇄ Lyon', aiSummary: 'Aller le 12/12 à 8 h 04, retour le 14/12 à 18 h 30.', lines: [['Aller 12/12 — Paris → Lyon', 64.2], ['Retour 14/12 — Lyon → Paris', 64.2]] },
  { id: 'd8', name: 'Contrat_Multirisque_Pro_Horizon.pdf', kind: 'pdf', type: 'Contrats', contactId: 'horizon', messageId: 'a2', date: '2026-11-12', amount: null, label: 'Contrat multirisque professionnelle', aiSummary: 'Cotisation annuelle de 684 €, effet au 1er décembre 2026.', lines: [['Local assuré', '45 m²'], ['Cotisation annuelle', 684], ['Prise d’effet', '01/12/2026']] },
  { id: 'd9', name: 'Devis_Bilan_Annuel_2026_Dupont.pdf', kind: 'pdf', type: 'Devis', contactId: 'dupont', messageId: 'j3', date: '2026-11-25', amount: 1680, label: 'Devis bilan annuel 2026', aiSummary: 'Bilan, liasse fiscale et assemblée d’approbation.', lines: [['Bilan et comptes annuels', 1100], ['Liasse fiscale', 300], ['Assemblée d’approbation', 280]] },
];

const DEMO_ACTIONS = [
  { id: 'todo1', date: '2026-12-12', text: 'Départ Paris → Lyon à 8 h 04 (voiture 14, place 52)', contactId: 'sncf', messageId: 't3' },
  { id: 'todo2', date: '2026-12-12', text: 'Prélèvement EDF Pro de 438,62 €', contactId: 'edf', messageId: 'e4' },
  { id: 'todo3', date: '2026-12-15', text: 'Renvoyer le contrat de prêt signé à la Banque Populaire', contactId: 'bp', messageId: 'b3' },
  { id: 'todo4', date: '2026-12-15', text: 'Envoyer les textes de la page « À propos » à Sophie Laurent', contactId: 'sophie', messageId: 's5' },
  { id: 'todo5', date: '2027-01-10', text: 'Transmettre l’inventaire du stock au 31 décembre à Jean Dupont', contactId: 'dupont', messageId: 'j5' },
  { id: 'todo6', date: '2027-01-12', text: 'Recette du nouveau site avec l’Agence Pixel Nord', contactId: 'sophie', messageId: 's5' },
  { id: 'todo7', date: '2027-01-19', text: 'Mise en ligne du nouveau site', contactId: 'sophie', messageId: 's5' },
  { id: 'todo8', date: '2026-12-05', text: 'Vérifier le premier prélèvement de 57 € (assurance multirisque)', contactId: 'horizon', messageId: 'a3' },
  { id: 'todo9', date: '2026-10-31', text: 'Régler la TVA du 3e trimestre (1 284 €)', contactId: 'dupont', messageId: 'j2', done: true },
];

/* Démo toujours à jour : toutes les dates (champs et textes) avancent d'un nombre entier de semaines
   pour que « aujourd'hui » reste proche du 4 décembre 2026 de la démo (les jours de la semaine restent justes). */
const DEMO_REF = new Date(2026, 11, 4);
const DEMO_DECALAGE = (() => { const t = new Date(); t.setHours(0, 0, 0, 0); return Math.max(0, Math.round((t - DEMO_REF) / 864e5 / 7)) * 7; })();
const MOIS_FR = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const MOIS_ABR = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const demoJour = (d, m, y) => { const x = new Date(y == null ? (m >= 9 ? 2026 : 2027) : y, m, d); x.setDate(x.getDate() + DEMO_DECALAGE); return x; };
function decalerTexte(t) {
  if (!DEMO_DECALAGE || typeof t !== 'string') return t;
  return t
    .replace(/(\d{1,2})(er)? (janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)( \d{4})?/g, (all, d, er, mo, y) => {
      if (d === '31' && mo === 'décembre' && !y) return all; // clôture de l'exercice : date fixe
      const x = demoJour(Number(d), MOIS_FR.indexOf(mo), y ? Number(y) : null);
      return `${x.getDate() === 1 ? '1er' : x.getDate()} ${MOIS_FR[x.getMonth()]}${y ? ` ${x.getFullYear()}` : ''}`;
    })
    .replace(/(\d{1,2}) (janv\.|févr\.|avr\.|juil\.|sept\.|oct\.|nov\.|déc\.)( \d{4})?/g, (all, d, mo, y) => {
      const x = demoJour(Number(d), MOIS_ABR.indexOf(mo), y ? Number(y) : null);
      return `${x.getDate()} ${MOIS_ABR[x.getMonth()]}${y ? ` ${x.getFullYear()}` : ''}`;
    });
}
function decalerIso(v) {
  if (!DEMO_DECALAGE || typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}/.test(v)) return v;
  const [y, m, d] = v.slice(0, 10).split('-').map(Number);
  const x = new Date(y, m - 1, d + DEMO_DECALAGE);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}${v.slice(10)}`;
}
const TEXTES_DEMO = ['summary', 'text', 'quoted', 'subject', 'label', 'aiSummary', 'sujet', 'extrait', 'signature'];
function decalerDemo(list) {
  if (!DEMO_DECALAGE) return;
  list.forEach((o) => {
    Object.keys(o).forEach((k) => {
      if (k === 'date' || k === 'due') o[k] = decalerIso(o[k]);
      else if (TEXTES_DEMO.includes(k)) o[k] = decalerTexte(o[k]);
      else if (k === 'keyPoints' && Array.isArray(o[k])) o[k] = o[k].map(decalerTexte);
      else if (k === 'messages' && Array.isArray(o[k])) decalerDemo(o[k]);
    });
  });
}
[DEMO_CONTACTS, DEMO_DOCUMENTS, DEMO_ACTIONS].forEach(decalerDemo);

// Tableaux « vivants » : remplis par les données de démo ou par Supabase
const CONTACTS = [...DEMO_CONTACTS];
const DOCUMENTS = [...DEMO_DOCUMENTS];
const ACTIONS = [...DEMO_ACTIONS];

const CATEGORIES = ['Tous', 'Factures', 'Projets', 'Administratif', 'Banque', 'Personnel'];
const DOC_TYPES = ['Tous', 'Factures', 'Contrats', 'Devis', 'Reçus'];
const LIVE_SUGGESTIONS = [
  'Quelle est ma dernière facture ?',
  'Liste toutes les factures de plus de 100 €',
  'Quelles sont mes prochaines échéances ?',
];
const SUGGESTIONS = [
  'Quelle est ma dernière facture d’électricité ?',
  'Résume mes échanges avec Sophie sur le projet web',
  'Liste toutes les factures de plus de 100 €',
];

const CAT_STYLE = {
  Factures: { badge: 'bg-amber-50 text-amber-700 ring-amber-200', dot: 'bg-amber-500' },
  Projets: { badge: 'bg-blue-50 text-blue-700 ring-blue-200', dot: 'bg-blue-500' },
  Administratif: { badge: 'bg-violet-50 text-violet-700 ring-violet-200', dot: 'bg-violet-500' },
  Banque: { badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200', dot: 'bg-emerald-500' },
  Personnel: { badge: 'bg-pink-50 text-pink-700 ring-pink-200', dot: 'bg-pink-500' },
};
const DOC_STYLE = {
  Factures: { icon: Receipt, tile: 'bg-amber-50 text-amber-600', badge: 'bg-amber-50 text-amber-700 ring-amber-200', singular: 'Facture' },
  Contrats: { icon: FileSignature, tile: 'bg-violet-50 text-violet-600', badge: 'bg-violet-50 text-violet-700 ring-violet-200', singular: 'Contrat' },
  Devis: { icon: FileSpreadsheet, tile: 'bg-blue-50 text-blue-600', badge: 'bg-blue-50 text-blue-700 ring-blue-200', singular: 'Devis' },
  'Reçus': { icon: Receipt, tile: 'bg-emerald-50 text-emerald-600', badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200', singular: 'Reçu' },
  Autres: { icon: FileText, tile: 'bg-zinc-100 text-zinc-500', badge: 'bg-zinc-100 text-zinc-600 ring-zinc-200', singular: 'Document' },
};

/* =========================================================================
   Utilitaires
   ========================================================================= */
const norm = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’`]/g, "'");
const eur = (n) => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: n % 1 ? 2 : 0 });
const fmtDate = (d, o = { day: 'numeric', month: 'long', year: 'numeric' }) => new Date(d.length === 10 ? `${d}T12:00` : d).toLocaleDateString('fr-FR', o);
const fmtTime = (d) => new Date(d).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
const initials = (n) => n.split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase();
const contactById = (id) => CONTACTS.find((c) => c.id === id);
const docById = (id) => DOCUMENTS.find((d) => d.id === id);
const lastMsg = (c) => c.messages[c.messages.length - 1];
const myAddress = (c) => (c.source === 'gmail' ? ME.gmail : ME.outlook);
const pad2 = (n) => String(n).padStart(2, '0');
const isoLocal = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const todayISO = () => isoLocal(new Date());
const addDaysISO = (iso, n) => { const d = new Date(`${iso}T12:00`); d.setDate(d.getDate() + n); return isoLocal(d); };
const daysBetween = (a, b) => Math.round((new Date(`${b}T12:00`) - new Date(`${a}T12:00`)) / 864e5);
const showAmount = (d) => d.amount != null && d.type !== 'Contrats';

/* =========================================================================
   Moteur de recherche de l'assistant (analyse réelle des données)
   ========================================================================= */
const MONTHS = ['janvier', 'fevrier', 'mars', 'avril', 'mai', 'juin', 'juillet', 'aout', 'septembre', 'octobre', 'novembre', 'decembre'];
const MONTH_LABEL = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const STOP = new Set('le la les un une des de du d l a au aux et ou en pour par sur avec mes mon ma je j tu il elle on nous vous qui que quoi quel quelle quels quelles est sont ai as fait faire trouve trouver montre montrer moi donne cherche liste lister toutes tous tout dernier derniere quand combien ce cette ces dans y s n ne pas plus moins bonjour merci stp svp echanges echange resume resumer'.split(' '));
const de = (w) => (/^[aeiouyhéèê]/i.test(w) ? `d’${w}` : `de ${w}`);
const toNumber = (s) => parseFloat(s.replace(/[\s.](?=\d{3}\b)/g, '').replace(',', '.'));

function matchContact(q) {
  let best = null; let bestScore = 0;
  for (const c of CONTACTS) {
    let s = 0;
    for (const part of norm(c.name).split(/\s+/)) if (part.length > 2 && new RegExp(`\\b${part}\\b`).test(q)) s += 5;
    for (const k of c.keywords) if (q.includes(k)) s += 2;
    if (s > bestScore) { bestScore = s; best = c; }
  }
  return best;
}

/* ---------- Recherche : synonymes, racines et classement ---------- */
const SYNONYMES = [
  ['dgfip', 'impots', 'impot', 'finances publiques', 'tresor public', 'taxe', 'fisc'],
  ['prelevement', 'preleve', 'prelevera', 'debit', 'mandat sepa', 'mandat', 'echeance'],
  ['virement', 'vire', 'versement', 'verse'],
  ['remboursement', 'rembourse', 'avoir'],
  ['electricite', 'edf', 'energie', 'kwh', 'engie', 'totalenergies'],
  ['loyer', 'locataire', 'bail', 'quittance', 'polylogis'],
  ['assurance', 'mutuelle', 'cotisation', 'sinistre'],
  ['banque', 'bancaire', 'compte', 'releve', 'credit', 'pret'],
  ['colis', 'livraison', 'commande', 'expedie', 'chronopost', 'colissimo'],
  ['abonnement', 'souscription', 'renouvellement'],
  ['sante', 'ameli', 'cpam', 'secu', 'medecin'],
  ['caf', 'allocation', 'apl'],
  ['travail', 'salaire', 'paie', 'fiche de paie', 'participation', 'interessement'],
  ['train', 'sncf', 'billet', 'voyage'],
  ['code', 'verification', 'connexion', 'securite', 'mot de passe'],
];
const racine = (t) => (t.length > 6 ? t.slice(0, 6) : t);
function expandTokens(q) {
  const base = q.split(/[^a-z0-9]+/).filter((x) => x.length > 2 && !STOP.has(x));
  const groups = base.map((t) => {
    const g = new Set([t]);
    SYNONYMES.forEach((syn) => { if (syn.some((w) => w === t || (t.length > 4 && w.startsWith(racine(t))) || q.includes(w) && w.includes(' ') && w.split(' ').includes(t))) syn.forEach((w) => g.add(w)); });
    return [...g];
  });
  return { base, groups };
}
// Classe messages et documents selon la question (chaque mot de la question compte une fois)
function retrieve(q) {
  const { base, groups } = expandTokens(q);
  const score = (hay, meta) => {
    let s = 0; let hit = 0;
    groups.forEach((g, i) => {
      const t = base[i];
      const exact = hay.includes(t) ? 3 : 0;
      const root = !exact && t.length > 5 && hay.includes(racine(t)) ? 2 : 0;
      const syn = !exact && !root && g.some((w) => w !== t && hay.includes(w)) ? 1.5 : 0;
      const m = meta && g.some((w) => meta.includes(w)) ? 1 : 0;
      const v = Math.max(exact, root, syn) + m;
      if (v) hit += 1;
      s += v;
    });
    return groups.length ? s * (0.5 + hit / groups.length) : 0;
  };
  const msgs = []; const docs = [];
  for (const c of CONTACTS) for (const m of c.messages) {
    const s = score(norm(`${m.subject} ${m.summary || ''} ${m.text}`), norm(`${c.name} ${c.org} ${c.email} ${c.keywords.join(' ')}`));
    if (s) msgs.push({ c, m, s });
  }
  for (const d of DOCUMENTS) {
    const c = contactById(d.contactId) || { name: '', org: '' };
    const s = score(docHay(d), norm(`${c.name} ${c.org} ${d.folder || ''} ${DOC_STYLE[d.type].singular}`));
    if (s) docs.push({ d, s });
  }
  msgs.sort((a, b) => b.s - a.s || new Date(b.m.date) - new Date(a.m.date));
  docs.sort((a, b) => b.s - a.s || String(b.d.date).localeCompare(String(a.d.date)));
  return { base, msgs, docs };
}

function answer(raw) {
  const q = norm(raw).trim();
  if (!q) return { text: 'Posez-moi une question sur vos e-mails ou vos documents.' };
  if (/^(bonjour|salut|hello|coucou|bonsoir|merci)\b[\s!.?]*$/.test(q))
    return { text: 'Bonjour ! Je peux retrouver une facture, filtrer vos documents par montant, résumer une discussion ou lister vos échéances.' };

  const contact = matchContact(q);
  const fq = folderInQuery(q);
  const type = /\bdevis\b/.test(q) ? 'Devis' : /factur/.test(q) ? 'Factures' : /contrat/.test(q) ? 'Contrats' : /\brecus?\b|billet|justificatif/.test(q) ? 'Reçus' : /document|piece|fichier|pdf/.test(q) ? 'Tous' : null;
  const mi = MONTHS.findIndex((m) => q.includes(m));
  const month = mi >= 0 ? mi : /ce mois/.test(q) ? new Date().getMonth() : null;
  const min = q.match(/(?:plus de|superieure?s? a|au[- ]dessus de|au moins|>)\s*(\d[\d\s.]*(?:,\d+)?)/);
  const max = q.match(/(?:moins de|inferieure?s? a|en dessous de|<)\s*(\d[\d\s.]*(?:,\d+)?)/);
  const wantsLatest = /dernier|derniere|recent/.test(q);
  const wantsSum = /combien|total|depense|paye|somme/.test(q);
  const wantsSummary = /resum|synthese|point sur|ou en est|recap/.test(q);
  const wantsTodo = /a faire|dois-je|dois je|echeance|deadline|urgent|a venir|prochain|agenda|planning/.test(q);

  // 1) Résumé d'une discussion
  if (wantsSummary && contact) {
    const first = contact.messages[0]; const last = lastMsg(contact);
    return {
      text: `Voici l’essentiel de vos **${contact.messages.length} échanges avec ${contact.name}** (${fmtDate(first.date, { day: 'numeric', month: 'long' })} → ${fmtDate(last.date, { day: 'numeric', month: 'long' })}) :`,
      bullets: contact.keyPoints,
      cards: [{ kind: 'message', contactId: contact.id, messageId: last.id }],
    };
  }

  // 2) Échéances
  if (wantsTodo) {
    let list = ACTIONS.filter((a) => !a.done).sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'));
    if (contact) list = list.filter((a) => a.contactId === contact.id);
    const today = todayISO();
    if (list.some((a) => !a.date || a.date >= today)) list = list.filter((a) => !a.date || a.date >= today);
    if (!list.length) return { text: 'Je ne vois aucune échéance correspondante dans vos e-mails.' };
    return {
      text: 'Voici les prochaines échéances repérées dans vos e-mails :',
      bullets: list.map((a) => `${a.date ? fmtDate(a.date, { day: 'numeric', month: 'short' }) : 'Sans date'} — ${a.text}`),
      cards: list.slice(0, 3).map((a) => ({ kind: 'message', contactId: a.contactId, messageId: a.messageId })),
    };
  }

  // 3) Documents (type, fournisseur, mois, montants)
  if (type || min || max || (wantsSum && (contact || fq || month !== null))) {
    const t = type || 'Factures';
    let list = DOCUMENTS.filter((d) => t === 'Tous' || d.type === t);
    if (fq) list = list.filter((d) => d.folderKey === fq.key);
    else if (contact) list = list.filter((d) => d.contactId === contact.id);
    // Mots restants de la question (ex. « assurance », « novembre 2026 ») : on garde les documents qui les contiennent, si possible
    const rest = q.replace(/\b(quel(le)?s?|est|sont|ma|mon|mes|la|le|les|de|du|des|derniere?s?|recentes?|combien|total|factures?|devis|contrats?|recus?|documents?|pieces?|fichiers?|pdf|trouve|moi|liste|toutes?|tous|ai|je|paye|payes?|depense|plus|moins|que|qui|pour|chez|en|a|au|aux|et|d|l)\b/g, ' ').replace(/\d[\d\s.,]*/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !(fq && fq.key.includes(w)) && !MONTHS.includes(w));
    if (rest.length) { const narrowed = list.filter((d) => rest.every((w) => docHay(d).includes(w.length > 6 ? w.slice(0, 6) : w))); if (narrowed.length) list = narrowed; }
    if (month !== null) list = list.filter((d) => new Date(d.date).getMonth() === month);
    if (min) list = list.filter((d) => d.amount != null && d.amount > toNumber(min[1]));
    if (max) list = list.filter((d) => d.amount != null && d.amount < toNumber(max[1]));
    list.sort((a, b) => b.date.localeCompare(a.date));
    const fem = t === 'Factures';
    const word = { Factures: 'facture', Devis: 'devis', Contrats: 'contrat', 'Reçus': 'reçu', Tous: 'document' }[t];
    const plural = (n) => (n > 1 && word !== 'devis' ? `${word}s` : word);
    const scope = [
      fq ? `du dossier ${fq.name}` : contact ? de(contact.name) : '',
      month !== null ? `en ${MONTH_LABEL[month]}` : '',
      min ? `de plus de ${eur(toNumber(min[1]))}` : '',
      max ? `de moins de ${eur(toNumber(max[1]))}` : '',
    ].filter(Boolean).join(' ');
    if (!list.length) return { text: `Je n’ai trouvé ${fem ? 'aucune' : 'aucun'} ${word}${scope ? ` ${scope}` : ''} dans vos pièces jointes.` };

    if (wantsLatest) {
      const d = list[0]; const c = contactById(d.contactId);
      return {
        text: `Votre ${fem ? 'dernière' : 'dernier'} ${word}${scope ? ` ${scope}` : ''} : **${d.label}**, ${fem ? 'reçue' : 'reçu'} le ${fmtDate(d.date)}${contact ? '' : ` de la part ${de(c.name)}`}${showAmount(d) ? `, d’un montant de **${eur(d.amount)} TTC**` : ''}.`,
        cards: [{ kind: 'doc', id: d.id }],
      };
    }
    const withAmount = list.filter(showAmount);
    const total = withAmount.reduce((s, d) => s + d.amount, 0);
    return {
      text: wantsSum
        ? `Total de ${withAmount.length} ${plural(withAmount.length)}${scope ? ` ${scope}` : ''} : **${eur(total)} TTC**.`
        : `J’ai trouvé **${list.length} ${plural(list.length)}**${scope ? ` ${scope}` : ''}${withAmount.length ? `, pour un total de ${eur(total)} TTC` : ''} :`,
      bullets: list.slice(0, 12).map((d) => `${fmtDate(d.date, { day: 'numeric', month: 'short', year: 'numeric' })} — ${d.folder} · ${d.label}${d.number ? ` (n° ${d.number})` : ''}${showAmount(d) ? ` : ${eur(d.amount)}` : ''}`).concat(list.length > 12 ? [`… et ${list.length - 12} autres (voir Documents & Factures)`] : []),
      cards: list.slice(0, 4).map((d) => ({ kind: 'doc', id: d.id })),
    };
  }

  // 4) Recherche plein texte (synonymes, racines ; « dernier » = le plus récent parmi les meilleurs résultats)
  const { base, msgs } = retrieve(q);
  if (msgs.length) {
    const top = msgs[0].s;
    let strong = msgs.filter((h) => h.s >= top * 0.7);
    if (contact) { const own = strong.filter((h) => h.c.id === contact.id); if (own.length) strong = own; }
    if (/\b(dit|disent|repond|repondu|ecrit|propose|annonce|demande-t)/.test(q)) { const them = strong.filter((h) => h.m.from === 'them'); if (them.length) strong = them; }
    const wantsFigure = /heure|quand|date|montant|combien|prix|cout|numero|horaire/.test(q);
    if (wantsFigure) { const fig = strong.filter((h) => /\d/.test(h.m.text)); if (fig.length) strong = [...fig, ...strong.filter((h) => !fig.includes(h))]; }
    if (wantsLatest) strong = [...strong].sort((a, b) => new Date(b.m.date) - new Date(a.m.date));
    const { c, m } = strong[0];
    const words = base.map(racine);
    const sentences = String(m.text || m.summary || '').split(/(?<=[.!?])\s+|\n+/).filter((x) => x.trim().length > 3);
    const sentence = sentences.map((x) => [x, words.filter((t) => norm(x).includes(t)).length + (wantsFigure && /\d/.test(x) ? 1.5 : 0)]).sort((a, b) => b[1] - a[1])[0];
    const extrait = m.summary && (!sentence || sentence[1] === 0) ? m.summary : (sentence ? sentence[0] : m.subject);
    const others = strong.slice(1, 3);
    return {
      text: `${wantsLatest ? 'Le plus récent' : 'Le plus pertinent'} : **${m.subject}**, ${m.from === 'me' ? `envoyé à ${c.name}` : `reçu de ${c.name}`} le ${fmtDate(m.date, { day: 'numeric', month: 'long', year: 'numeric' })}. « ${extrait.trim().slice(0, 280)} »${others.length ? `\n${others.length > 1 ? 'Autres résultats proches' : 'Autre résultat proche'} ci-dessous.` : ''}`,
      cards: strong.slice(0, 3).map((h) => ({ kind: 'message', contactId: h.c.id, messageId: h.m.id })),
    };
  }
  if (contact) return { text: `Dernier sujet avec **${contact.name}** : ${contact.summary}`, cards: [{ kind: 'message', contactId: contact.id, messageId: lastMsg(contact).id }] };
  return { text: 'Je n’ai rien trouvé de correspondant. Essayez avec un nom de contact, un type de document (facture, devis, contrat, reçu), un montant (« plus de 200 € ») ou un mot du sujet.' };
}

/* =========================================================================
   Petits composants d'interface
   ========================================================================= */
function Badge({ label, styles }) {
  return <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md px-1.5 py-0.5 text-xs font-medium ring-1 ring-inset ${styles}`}>{label}</span>;
}
function CatBadge({ cat }) {
  const s = CAT_STYLE[cat] || { badge: 'bg-zinc-100 text-zinc-600 ring-zinc-200', dot: 'bg-zinc-400' };
  cat = cat || 'Non classé';
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-1.5 py-0.5 text-xs font-medium ring-1 ring-inset ${s.badge}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />{cat}
    </span>
  );
}
function SourceBadge({ source }) {
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-md bg-zinc-100 px-1.5 py-0.5 text-xs font-medium text-zinc-600">
      <span className={`h-1.5 w-1.5 rounded-full ${source === 'gmail' ? 'bg-red-500' : 'bg-sky-600'}`} />
      {source === 'gmail' ? 'Gmail' : 'Outlook'}
    </span>
  );
}
function Avatar({ c, size = 'h-9 w-9 text-xs' }) {
  return <div className={`grid shrink-0 place-items-center rounded-full font-semibold text-white ${size} ${c.avatar}`}>{initials(c.name)}</div>;
}
function DocTile({ d, size = 'h-10 w-10' }) {
  const s = DOC_STYLE[d.type]; const Icon = d.kind === 'image' ? ImageIcon : FileText;
  return (
    <div className={`relative grid shrink-0 place-items-center rounded-lg ${size} ${s.tile}`}>
      <Icon className="h-1/2 w-1/2" strokeWidth={1.8} />
      <span style={{ fontSize: 9 }} className="absolute -bottom-1 -right-1 rounded bg-white px-0.5 font-bold uppercase leading-tight text-zinc-500 ring-1 ring-zinc-200">{d.kind === 'image' ? 'IMG' : 'PDF'}</span>
    </div>
  );
}
function Pill({ active, onClick, children, count }) {
  return (
    <button onClick={onClick} className={`inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-sm font-medium transition-colors ${active ? 'border-zinc-900 bg-zinc-900 text-white' : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-900'}`}>
      {children}{count != null && <span className={`text-xs ${active ? 'text-zinc-300' : 'text-zinc-400'}`}>{count}</span>}
    </button>
  );
}
function Logo() {
  return (
    <div className="grid h-8 w-8 place-items-center rounded-lg bg-zinc-900 text-white">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="5" width="18" height="14" rx="3" /><path d="m3.5 7 8.5 6 8.5-6" /><path d="M8 16h4" strokeOpacity=".55" />
      </svg>
    </div>
  );
}
function Empty({ icon: Icon, title, text }) {
  return (
    <div className="grid place-items-center rounded-xl border border-dashed border-zinc-200 px-6 py-12 text-center">
      <Icon className="mb-2 h-6 w-6 text-zinc-300" />
      <div className="text-sm font-medium text-zinc-800">{title}</div>
      {text && <div className="mt-1 text-sm text-zinc-500">{text}</div>}
    </div>
  );
}

/* =========================================================================
   Barre latérale
   ========================================================================= */
/* ---------- Fils déjà lus (gardés dans ce navigateur) ---------- */
let SEEN = {};
const seenKey = () => `clarimail-vus-${ME.gmail || ME.outlook || ME.name || 'moi'}`;
const saveSeen = () => { try { localStorage.setItem(seenKey(), JSON.stringify(SEEN)); } catch (e) { /* stockage indisponible */ } };
function loadSeen(demo) {
  try { const raw = localStorage.getItem(seenKey()); if (raw) { SEEN = JSON.parse(raw) || {}; return; } } catch (e) { /* stockage indisponible */ }
  // Première visite : tout est considéré comme lu (en démo, deux fils restent « nouveaux » pour l'exemple)
  SEEN = {};
  CONTACTS.forEach((c) => { if (!(demo && (c.id === 'sophie' || c.id === 'bp'))) SEEN[c.id] = lastMsg(c).date; });
  saveSeen();
}
const isNew = (c) => { const l = lastMsg(c); const self = [ME.gmail, ME.outlook].filter(Boolean).map((x) => x.toLowerCase()).includes(String(c.email).toLowerCase()); return (l.from === 'them' || self) && (!SEEN[c.id] || new Date(l.date) > new Date(SEEN[c.id])); };
const markSeen = (c) => { if (c) { SEEN[c.id] = lastMsg(c).date; saveSeen(); } };

function Sidebar({ tab, setTab, counts, accounts, scan, onScan, onAdd, onClose, live, onConnect, onSettings, onLogout, theme, onTheme, onCompose }) {
  const dark = theme === 'dark' || (theme === 'auto' && systemDark());
  const nav = [
    { id: 'contacts', label: 'Contacts & Discussions', icon: Users, count: counts.threads, alert: counts.unread, hint: 'fils actifs' },
    { id: 'sent', label: 'Messages envoyés', icon: Send, count: counts.sent, hint: 'mails envoyés' },
    { id: 'docs', label: 'Documents & Factures', icon: FileText, count: counts.docs, hint: 'fichiers extraits' },
    { id: 'todo', label: 'À faire', icon: ListChecks, count: counts.todo, alert: counts.urgent, hint: 'échéances en cours' },
    { id: 'promo', label: 'Promotions', icon: Tag, count: counts.promo, hint: 'publicités non lues' },
    { id: 'spam', label: 'Spam', icon: ShieldAlert, count: counts.spam, hint: 'mails indésirables' },
    { id: 'trash', label: 'Corbeille', icon: Trash2, count: counts.trash, hint: 'mails supprimés' },
  ];
  return (
    <aside className="flex h-full w-60 flex-col border-r border-zinc-200 bg-zinc-50">
      <div className="flex items-center gap-2.5 px-4 pb-5 pt-5">
        <Logo />
        <div className="text-base font-semibold tracking-tight text-zinc-900">Clarimail</div>
        <button onClick={onTheme} role="switch" aria-checked={dark} aria-label="Jour / Nuit" title={dark ? 'Mode nuit — passer en mode jour' : 'Mode jour — passer en mode nuit'}
          className={`ml-auto inline-flex h-7 items-center gap-1 rounded-full border px-2 text-xs font-medium transition-colors ${dark ? 'border-blue-400 bg-blue-50 text-zinc-900' : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300'}`}>
          <span className="text-sm leading-none" aria-hidden="true">{dark ? '🌙' : '☀️'}</span>{dark ? 'Nuit' : 'Jour'}
        </button>
        {onClose && <button onClick={onClose} className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-200" aria-label="Fermer le menu"><X className="h-4 w-4" /></button>}
      </div>
      <div className="px-2 pb-3">
        <button onClick={onCompose} className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 text-sm font-medium text-white shadow-sm hover:bg-blue-700"><SquarePen className="h-4 w-4" />Nouveau message</button>
      </div>
      <nav className="space-y-1 px-2">
        {nav.map((n) => (
          <button key={n.id} onClick={() => setTab(n.id)} title={`${n.count} ${n.hint}`}
            className={`flex h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-sm transition-colors ${tab === n.id ? 'bg-white font-medium text-zinc-900 shadow-sm ring-1 ring-zinc-200' : 'text-zinc-600 hover:bg-zinc-200 hover:text-zinc-900'}`}>
            <n.icon className="h-4 w-4 shrink-0" strokeWidth={1.8} />
            <span className="truncate">{n.label}</span>
            {n.alert > 0
              ? <span className="ml-auto min-w-[1.6rem] rounded-full bg-blue-600 px-2 py-0.5 text-center text-xs font-bold tabular-nums text-white" title={n.id === 'todo' ? `${n.alert} en retard ou dans les 7 jours, ${n.count} au total` : `${n.alert} nouveau${n.alert > 1 ? 'x' : ''}, ${n.count} fils au total`}>{n.alert}</span>
              : <span className={`ml-auto min-w-[1.6rem] rounded-full px-2 py-0.5 text-center text-xs font-bold tabular-nums ${tab === n.id ? 'bg-zinc-900 text-white' : 'bg-zinc-300 text-zinc-900'}`}>{n.count}</span>}
          </button>
        ))}
      </nav>

      <div className="mt-auto p-3">
        <div className="mb-2 px-1 text-xs font-medium text-zinc-500">Messageries connectées</div>
        <div className="space-y-1.5">
          {!live && (
            <button onClick={onConnect} className="flex w-full items-center gap-2.5 rounded-lg border border-blue-300 bg-blue-50 p-2.5 text-left hover:border-blue-400">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-blue-600 text-white"><LogIn className="h-3.5 w-3.5" /></span>
              <span className="min-w-0 flex-1 leading-tight"><span className="block text-sm font-semibold text-zinc-900">Se connecter</span><span className="block truncate text-xs text-zinc-500">Voir vos vrais mails Gmail et Outlook</span></span>
            </button>
          )}
          {accounts.map((a) => (
            <div key={a.address} role={live ? undefined : 'button'} tabIndex={live ? undefined : 0} onClick={live ? undefined : onConnect} onKeyDown={live ? undefined : (e) => { if (e.key === 'Enter') onConnect(); }}
              title={live ? a.address : 'Compte de démonstration : connectez-vous pour voir vos vrais mails'}
              className={`flex items-center gap-2.5 rounded-lg border border-zinc-200 bg-white p-2.5 ${live ? '' : 'cursor-pointer opacity-80 hover:border-zinc-300 hover:opacity-100'}`}>
              <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-md text-white ${a.color}`}><Mail className="h-3.5 w-3.5" /></span>
              <div className="min-w-0 flex-1 leading-tight">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-medium text-zinc-900">{a.label}</span>
                  {scan.running && scan.current === a.address ? (
                    <span className="inline-flex items-center gap-1 text-xs text-zinc-500"><Loader2 className="h-3 w-3 animate-spin" />Scan…</span>
                  ) : live ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-1.5 text-xs font-medium text-emerald-700"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />Synchronisé</span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-1.5 text-xs font-medium text-amber-700">Démo</span>
                  )}
                </div>
                <div className="mt-0.5 truncate text-xs text-zinc-500" title={a.address}>{a.address}</div>
              </div>
            </div>
          ))}
        </div>
        {scan.running && (
          <div className="mt-2 px-1">
            <div className="h-1 overflow-hidden rounded-full bg-zinc-200"><div className="h-full rounded-full bg-zinc-900 transition-all duration-300" style={{ width: `${scan.progress}%` }} /></div>
            <div className="mt-1 truncate text-xs text-zinc-500">{scan.label}</div>
          </div>
        )}
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          <button onClick={onScan} disabled={scan.running} className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md border border-zinc-200 bg-white text-sm font-medium text-zinc-800 hover:bg-zinc-100 disabled:opacity-60">
            <RefreshCw className={`h-3.5 w-3.5 ${scan.running ? 'animate-spin' : ''}`} /> Actualiser
          </button>
          <button onClick={onAdd} className="inline-flex h-8 items-center justify-center gap-1 rounded-md text-sm font-medium text-zinc-600 hover:bg-zinc-200 hover:text-zinc-900">
            <Plus className="h-3.5 w-3.5" /> Ajouter
          </button>
        </div>
        <div className="mt-2 px-1 text-xs text-zinc-400">{scan.last}</div>
        <div className="mt-2 flex items-center gap-1 border-t border-zinc-200 pt-2">
          <button onClick={onSettings} className="inline-flex h-8 flex-1 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-zinc-600 hover:bg-zinc-200 hover:text-zinc-900">
            {live ? <Database className="h-3.5 w-3.5" /> : <Settings className="h-3.5 w-3.5" />}{live ? 'Réglages' : DEFAULT_CONFIG ? 'Réglages avancés' : 'Connecter Supabase'}
          </button>
          {live && <button onClick={onLogout} title="Se déconnecter" aria-label="Se déconnecter" className="grid h-8 w-8 place-items-center rounded-md text-zinc-500 hover:bg-zinc-200 hover:text-zinc-900"><LogOut className="h-3.5 w-3.5" /></button>}
        </div>
      </div>
    </aside>
  );
}

/* =========================================================================
   Onglet 1 — Contacts & Discussions
   ========================================================================= */
function ContactCard({ c, active, onClick, hideCat, checked, selecting, onCheck }) {
  const last = lastMsg(c);
  const fresh = isNew(c);
  return (
    <div className="group relative">
    {onCheck && (
      <label title={checked ? 'Désélectionner' : 'Sélectionner'} className={`absolute left-3.5 top-3.5 z-10 h-10 w-10 cursor-pointer transition-opacity duration-150 ${checked || selecting ? 'opacity-100' : 'opacity-0 focus-within:opacity-100 group-hover:opacity-100'}`}>
        <input type="checkbox" checked={Boolean(checked)} onChange={() => onCheck(c.id)} aria-label={`Sélectionner la discussion avec ${c.name}`} className="peer sr-only" />
        <span aria-hidden="true" className={`cm-check grid h-10 w-10 place-items-center rounded-full transition-all duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-blue-500 peer-focus-visible:ring-offset-2 ${checked ? 'cm-on bg-blue-600 text-white shadow-sm' : 'cm-unc border-2 border-dashed border-zinc-400 bg-white text-transparent hover:border-blue-500'}`}>
          <Check className="h-5 w-5" strokeWidth={3} />
        </span>
      </label>
    )}
    <button id={`card-${c.id}`} onClick={onClick} className={`w-full scroll-mt-24 rounded-xl border p-3.5 text-left transition-all ${checked ? 'border-blue-400 bg-blue-50 ring-1 ring-blue-300' : active ? 'border-blue-300 bg-blue-50 ring-1 ring-blue-200' : fresh ? 'border-blue-200 bg-white shadow-sm hover:border-blue-300' : 'border-zinc-200 bg-white hover:border-zinc-300 hover:shadow-sm'}`}>
      <div className="flex items-start gap-3">
        <Avatar c={c} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            {fresh && <span className="h-2 w-2 shrink-0 rounded-full bg-blue-600" title="Nouveau message" />}
            <span className={`truncate text-sm ${fresh ? 'font-bold text-zinc-900' : 'font-medium text-zinc-700'}`}>{c.name}</span>
            <span className={`ml-auto shrink-0 text-xs ${fresh ? 'font-semibold text-blue-600' : 'text-zinc-400'}`}>{fmtDate(last.date, { day: 'numeric', month: 'short' })}</span>
          </div>
          <div className={`truncate text-xs ${fresh ? 'font-semibold text-zinc-700' : 'text-zinc-500'}`}>{c.org}</div>
        </div>
      </div>
      <div className="mt-2.5 flex items-start gap-1.5 text-sm leading-snug text-zinc-500">
        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-500" />
        <span className={`truncate ${fresh ? 'font-bold text-zinc-900' : ''}`}>{c.summary}</span>
      </div>
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <SourceBadge source={c.source} />
        {!hideCat && <CatBadge cat={c.category} />}
        <span className="ml-auto inline-flex items-center gap-1 text-xs text-zinc-500"><MessageSquare className="h-3.5 w-3.5" />{c.messages.length}</span>
      </div>
    </button>
    </div>
  );
}

function CategoryPicker({ c, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', close); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc); };
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((v) => !v)} aria-haspopup="menu" aria-expanded={open} title="Changer la catégorie" className="inline-flex items-center gap-0.5 rounded-md hover:opacity-80">
        <CatBadge cat={c.category} /><ChevronDown className="h-3.5 w-3.5 text-zinc-400" />
      </button>
      {open && (
        <div role="menu" className="absolute left-0 top-full z-30 mt-1 w-56 rounded-lg border border-zinc-200 bg-white p-1 shadow-lg">
          <div className="px-2 pb-1 pt-1.5 text-xs text-zinc-500">Ranger ce contact dans :</div>
          {CATEGORIES.filter((k) => k !== 'Tous').map((k) => (
            <button key={k} role="menuitem" onClick={() => { setOpen(false); if (k !== c.category) onChange(c, k); }} className={`flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-sm hover:bg-zinc-100 ${k === c.category ? 'font-medium text-zinc-900' : 'text-zinc-700'}`}>
              <span className="inline-flex items-center gap-2"><span className={`h-2 w-2 rounded-full ${CAT_STYLE[k].dot}`} />{k}</span>
              {k === c.category && <CheckCircle2 className="h-4 w-4 text-zinc-900" />}
            </button>
          ))}
          <div className="mt-1 border-t border-zinc-100 px-2 pb-1 pt-1.5 text-xs text-zinc-500">Les prochains mails de ce contact garderont ce choix.</div>
        </div>
      )}
    </div>
  );
}

/* ---------- Coordonnées trouvées dans les signatures ---------- */
const STREET = /\b(rue|avenue|av\.|bd|boulevard|chemin|place|all[ée]e|impasse|route|quai|cours|square|rond-point|zac|za|zi|lieu-dit|r[ée]sidence|b[aâ]timent|bp|cs)\b/i;
function extractCoords(text) {
  const t = String(text || '').replace(/\r/g, '');
  const out = { phones: [], emails: [], sites: [], addresses: [] };
  const add = (arr, v, n = 3) => { const k = v.replace(/\s+/g, '').toLowerCase(); if (v && !arr.some((x) => x.replace(/\s+/g, '').toLowerCase() === k) && arr.length < n) arr.push(v); };
  (t.match(/(?:(?:\+|00)33[\s.-]?(?:\(0\))?\s?[1-9]|\b0[1-9])(?:[\s.-]?\d{2}){4}\b/g) || []).forEach((p) => add(out.phones, p.replace(/[.-]/g, ' ').replace(/\s+/g, ' ').trim()));
  (t.match(/\+(?!33)\d{2,3}[\s.-]?\(?\d{1,4}\)?(?:[\s.-]?\d{2,4}){2,4}/g) || []).forEach((p) => add(out.phones, p.trim()));
  (t.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g) || []).filter((e) => !/no-?reply|ne-?pas-?repondre|notification|mailer|bounce/i.test(e)).forEach((e) => add(out.emails, e.toLowerCase()));
  (t.match(/\b(?:https?:\/\/|www\.)[^\s<>()"']+/gi) || []).map((u) => u.replace(/[.,;:!?)]+$/, ''))
    .filter((u) => !/unsubscribe|desinscri|desabonn|tracking|click|utm_|\/l\/|facebook\.com\/sharer|mailchimp|list-manage|sendgrid|safelinks/i.test(u) && u.length < 80)
    .forEach((u) => add(out.sites, u.replace(/^https?:\/\//i, '').replace(/\/$/, ''), 2));
  const lines = t.split('\n').map((l) => l.trim()).filter(Boolean);
  lines.forEach((l, i) => {
    if (l.length > 120) return;
    const m = l.match(/\b(\d{5})\s+([A-ZÀ-Ÿa-zà-ÿ' -]{2,40})/);
    if (!m || /\d{6,}/.test(l.replace(/\s/g, '').replace(m[1], '')) && !STREET.test(l)) return;
    const prev = lines[i - 1] && lines[i - 1].length < 80 && (STREET.test(lines[i - 1]) || /^\d{1,4}\s*(bis|ter)?\s*,?\s+\S/i.test(lines[i - 1])) ? `${lines[i - 1]}, ` : '';
    add(out.addresses, `${prev}${l}`.replace(/\s*[-–|•]\s*(t[ée]l|tel|fax|mob|port|email|mail|www).*$/i, '').replace(/\s+/g, ' ').trim(), 2);
  });
  return out;
}
function contactCoords(c) {
  const res = { phones: [], emails: [], sites: [], addresses: [] };
  const theirs = c.messages.filter((m) => m.from === 'them').slice(-6).reverse();
  const sources = theirs.map((m) => `${m.signature || ''}\n${m.signature ? '' : String(m.text || '').split('\n').slice(-12).join('\n')}`);
  if (c.signature) sources.push(c.signature);
  sources.forEach((txt) => {
    const x = extractCoords(txt);
    Object.keys(res).forEach((k) => x[k].forEach((v) => { if (!res[k].some((y) => y.replace(/\s+/g, '').toLowerCase() === v.replace(/\s+/g, '').toLowerCase()) && res[k].length < 3) res[k].push(v); }));
  });
  res.emails = res.emails.filter((e) => e !== String(c.email).toLowerCase());
  return res;
}
// Itinéraire accessible : ouvre l'application GPS PMR sur l'adresse (géocodage IGN, gratuit)
const GPS_PMR_URL = 'https://mathhansmet-collab.github.io/GPS_PMR/';
async function ouvrirGpsPmr(adresse, nom) {
  const w = window.open('about:blank', '_blank'); // ouvert tout de suite pour ne pas être bloqué par le navigateur
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(adresse)}`;
  try {
    const q = adresse.replace(/\b(bp|cs|tsa)\s*\d+/gi, '').replace(/\bcedex\b\s*\d*/gi, '').replace(/\s+/g, ' ').trim();
    const r = await fetch(`https://data.geopf.fr/geocodage/search?q=${encodeURIComponent(q)}&limit=1`);
    const j = await r.json();
    const f = j && j.features && j.features[0];
    if (!f || (f.properties && f.properties.score < 0.4)) throw new Error('adresse introuvable');
    const [lon, lat] = f.geometry.coordinates;
    const u = `${GPS_PMR_URL}?${new URLSearchParams({ dest_lat: lat.toFixed(6), dest_lon: lon.toFixed(6), dest_name: String(nom || '').slice(0, 60), dest_addr: (f.properties.label || adresse).slice(0, 120) })}`;
    if (w) { w.opener = null; w.location.href = u; } else window.location.href = u;
    return true;
  } catch (e) {
    if (w) { w.opener = null; w.location.href = maps; } else window.open(maps, '_blank', 'noopener');
    return false;
  }
}
function Coordonnees({ c }) {
  const k = contactCoords(c);
  const items = [
    ...k.phones.map((v) => ({ icon: Phone, label: v, href: `tel:${v.replace(/[^\d+]/g, '')}`, copy: v })),
    ...k.emails.map((v) => ({ icon: Mail, label: v, href: `mailto:${v}` })),
    ...k.sites.map((v) => ({ icon: Globe, label: v.replace(/^www\./i, ''), href: `https://${v}` })),
    ...k.addresses.map((v) => ({ icon: MapPin, label: v, gps: true, href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(v)}` })),
  ];
  if (!items.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-zinc-200 px-4 py-2 text-xs" aria-label={`Coordonnées de ${c.name}`}>
      <span className="font-medium text-zinc-500">Coordonnées</span>
      {items.map((it) => (it.gps ? (
        <span key={it.href} className="inline-flex max-w-full items-center rounded-md ring-1 ring-zinc-200">
          <button onClick={() => ouvrirGpsPmr(it.label, c.org && !/@|\./.test(c.org) ? c.org : c.name)} title={`Itinéraire accessible vers ${it.label} (GPS PMR)`}
            className="inline-flex min-w-0 items-center gap-1 rounded-l-md px-1.5 py-0.5 font-medium text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-blue-600" /><span className="truncate" style={{ maxWidth: 240 }}>{it.label}</span><span className="shrink-0 rounded bg-blue-600 px-1 text-[10px] font-semibold text-white">GPS PMR</span>
          </button>
          <a href={it.href} target="_blank" rel="noreferrer" title="Ouvrir dans Google Maps" aria-label="Ouvrir dans Google Maps" className="rounded-r-md border-l border-zinc-200 px-1.5 py-0.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"><ExternalLink className="h-3.5 w-3.5" /></a>
        </span>
      ) : (
        <a key={`${it.href}`} href={it.href} target={it.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" title={it.label}
          className="inline-flex max-w-full items-center gap-1 rounded-md px-1.5 py-0.5 font-medium text-zinc-700 ring-1 ring-zinc-200 hover:bg-zinc-100 hover:text-zinc-900">
          <it.icon className="h-3.5 w-3.5 shrink-0 text-zinc-500" /><span className="truncate" style={{ maxWidth: 260 }}>{it.label}</span>
        </a>
      )))}
    </div>
  );
}

/* Liens, boutons, e-mails et téléphones cliquables dans le texte des mails */
const URL_SRC = String.raw`(?:https?:\/\/|www\.)[^\s<>"'\[\]]+[^\s<>"'\[\]().,;:!?»’]`;
const LINK_RE = new RegExp(String.raw`[<\[(]\s*(${URL_SRC})\s*[>\])]|(${URL_SRC})|([\w.+-]+@[\w-]+(?:\.[\w-]+)+)|((?<![\d\w])(?:\+33\s?|0)[1-9](?:[\s.]?\d{2}){4}(?!\d))`, 'gi');
const hrefOf = (u) => (/^www\./i.test(u) ? `https://${u}` : u);
const shortUrl = (u) => {
  try { const x = new URL(hrefOf(u)); const p = x.pathname.length > 1 ? x.pathname.replace(/\/$/, '') : ''; const s = x.hostname.replace(/^www\./, '') + p; return s.length > 48 ? `${s.slice(0, 46)}…` : s; } catch (e) { return u.length > 48 ? `${u.slice(0, 46)}…` : u; }
};
const stop = (e) => e.stopPropagation();
function LinkedLine({ line, mine, active }) {
  const out = []; let last = 0; let k = 0; let m;
  const m2 = mine ? ' cm-mine' : '';
  const a = (href, label, title, isBtn) => {
    const Ico = /^tel:/.test(href) ? Phone : /^mailto:/.test(href) ? Mail : isBtn ? ExternalLink : Link2;
    return active
      ? <a key={k++} href={href} target={/^(tel|mailto):/.test(href) ? undefined : '_blank'} rel="noopener noreferrer" title={title} onClick={stop} onKeyDown={stop} className={`cm-link${isBtn ? ' cm-btn' : ''}${m2}`}>{!isBtn && <Ico aria-hidden="true" />}<span className="cm-t">{label}</span>{isBtn && <Ico aria-hidden="true" />}</a>
      : <span key={k++} title={title} className="cm-off">{label}</span>;
  };
  LINK_RE.lastIndex = 0;
  while ((m = LINK_RE.exec(line))) {
    let before = line.slice(last, m.index);
    if (m[1]) {
      const url = m[1]; const lab = before.match(/([^\s<>\[\]()|:,.;!?][^<>\[\]()|,.;!?]{0,58}?)\s*[:\-–→»>]*\s*$/);
      const lbl = lab && /\p{L}/u.test(lab[1]) ? lab[1].trim() : '';
      if (lbl) {
        before = before.slice(0, before.length - lab[0].length);
        if (before) out.push(<React.Fragment key={k++}>{before}</React.Fragment>);
        const alone = !before.trim() && !line.slice(m.index + m[0].length).trim() && lbl.length <= 45;
        out.push(a(hrefOf(url), lbl, url, alone));
      } else {
        if (before) out.push(<React.Fragment key={k++}>{before}</React.Fragment>);
        out.push(a(hrefOf(url), shortUrl(url), url));
      }
    } else {
      if (before) out.push(<React.Fragment key={k++}>{before}</React.Fragment>);
      if (m[2]) out.push(a(hrefOf(m[2]), shortUrl(m[2]), m[2]));
      else if (m[3]) out.push(a(`mailto:${m[3]}`, m[3], `Écrire à ${m[3]}`));
      else out.push(a(`tel:${m[4].replace(/[^\d+]/g, '')}`, m[4], `Appeler ${m[4]}`));
    }
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push(<React.Fragment key={k++}>{line.slice(last)}</React.Fragment>);
  return out;
}
function Linkify({ text, mine = false, active = true }) {
  const lines = String(text || '').replace(/\[image:[^\]]*\]\s*/gi, '').split('\n');
  return lines.map((l, i) => <React.Fragment key={i}>{i > 0 && '\n'}<LinkedLine line={l} mine={mine} active={active} /></React.Fragment>);
}

const isForward = (m) => /^\s*(tr|fwd?|fw)\s*:/i.test(m.subject || '') || /message transf[ée]r[ée]|forwarded message|r[ée]exp[ée]di[ée]/i.test(m.quoted || '');
function ForwardedBlock({ text, mine }) {
  const [open, setOpen] = useState(true);
  return (
    <div className={`mt-2 rounded-lg border-l-2 px-3 py-2 text-sm ${mine ? 'border-blue-200 bg-blue-500' : 'border-zinc-300 bg-zinc-50'}`} onClick={(e) => e.stopPropagation()}>
      <button onClick={() => setOpen((v) => !v)} aria-expanded={open} className={`flex w-full items-center gap-1 text-xs font-semibold ${mine ? 'text-blue-50' : 'text-zinc-600'}`}>
        <Forward className="h-3.5 w-3.5" />Message transféré<ChevronDown className={`ml-auto h-3.5 w-3.5 transition-transform ${open ? '' : '-rotate-90'}`} />
      </button>
      {open && <p className={`mt-1 max-h-72 overflow-y-auto whitespace-pre-wrap break-words leading-relaxed ${mine ? 'text-white' : 'text-zinc-700'}`}><Linkify text={text} mine={mine} /></p>}
    </div>
  );
}

function Thread({ c, highlight, activeMsg, onBack, onAttachments, onCategory, onDeleteMessage, onDeleteThread, reply, onDownload, onNotify }) {
  const [raw, setRaw] = useState(false);
  const [replyTo, setReplyTo] = useState(null);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef(null);
  useEffect(() => {
    if (!menu) return undefined;
    const close = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenu(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [menu]);
  const filesOf = (m) => (m.attachments || []).filter(docById);
  const scroller = useRef(null);
  const quotes = c.messages.filter((m) => m.quoted).length;
  const sigs = c.messages.filter((m) => m.from === 'them').length;

  useEffect(() => { setRaw(false); setReplyTo(null); }, [c.id]);
  const lastIn = [...c.messages].reverse().find((m) => m.from === 'them') || c.messages[c.messages.length - 1];
  const replyMsg = replyTo && c.messages.find((m) => m.id === replyTo);
  const [replyInit, setReplyInit] = useState('');
  const [clarify, setClarify] = useState(null);
  const startReply = (m, init = '') => { setReplyInit(init); setReplyTo(m.id); setRaw(false); };
  useEffect(() => {
    const go = (e) => { if (!e.detail || e.detail.contactId === c.id) startReply(lastIn); };
    window.addEventListener('clarimail:repondre', go);
    return () => window.removeEventListener('clarimail:repondre', go);
  });
  useEffect(() => {
    const el = highlight ? document.getElementById(`msg-${highlight}`) : null;
    if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    else if (scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight;
  }, [c.id, highlight, raw]);

  let lastDay = '';
  return (
    <div className="flex h-full min-h-0 flex-col bg-white">
      <div className="flex items-center gap-3 border-b border-zinc-200 px-4 py-3">
        <button onClick={onBack} className="-ml-1 inline-flex shrink-0 items-center gap-0.5 rounded-md py-1.5 pl-1 pr-2 text-sm font-medium text-blue-600 hover:bg-zinc-100 xl:hidden" aria-label="Retour à la liste"><ChevronLeft className="h-5 w-5" /><span className="hidden min-[380px]:inline">Retour</span></button>
        <Avatar c={c} size="h-10 w-10 text-sm" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="truncate text-base font-semibold text-zinc-900">{c.name}</span>
            <CategoryPicker c={c} onChange={onCategory} /><SourceBadge source={c.source} />
            {c.categoryManual && <span className="text-xs text-zinc-400">classé à la main</span>}
          </div>
          <div className="truncate text-xs text-zinc-500">{c.email} · {c.org}</div>
        </div>
        {lastIn && (
          <button onClick={() => startReply(lastIn)} className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-blue-600 px-2.5 text-sm font-medium text-white hover:bg-blue-700">
            <Reply className="h-4 w-4" /><span className="hidden sm:inline">Répondre</span>
          </button>
        )}
        <div ref={menuRef} className="relative shrink-0">
          <button onClick={() => setMenu((v) => !v)} aria-haspopup="menu" aria-expanded={menu} aria-label="Plus d’actions sur cette discussion" className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"><MoreHorizontal className="h-5 w-5" /></button>
          {menu && (
            <div role="menu" className="absolute right-0 top-full z-30 mt-1 w-64 rounded-lg border border-zinc-200 bg-white p-1 shadow-lg">
              {reply && reply.newMail && (
                <button role="menuitem" onClick={() => { setMenu(false); reply.newMail(c); }} className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm text-zinc-800 hover:bg-zinc-100">
                  <SquarePen className="h-4 w-4" />Nouveau mail à {c.name}
                </button>
              )}
              {reply && reply.reportSpam && (
                <button role="menuitem" onClick={() => { setMenu(false); reply.reportSpam(c); }} className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm text-zinc-800 hover:bg-zinc-100">
                  <ShieldAlert className="h-4 w-4" />Signaler comme spam
                </button>
              )}
              {reply && reply.archive && (
                <button role="menuitem" onClick={() => { setMenu(false); reply.archive([c], !isArchived(c)); }} className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm text-zinc-800 hover:bg-zinc-100">
                  {isArchived(c) ? <><ArchiveRestore className="h-4 w-4" />Remettre dans les discussions</> : <><Archive className="h-4 w-4" />Archiver la discussion</>}
                </button>
              )}
              <button role="menuitem" onClick={() => { setMenu(false); onDeleteThread(c); }} className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm text-red-600 hover:bg-red-50">
                <Trash2 className="h-4 w-4" />Supprimer toute la discussion
              </button>
              <div className="px-2 pb-1 text-xs text-zinc-500">Retire les {c.messages.length} mail{c.messages.length > 1 ? 's' : ''} de Clarimail. Rien n’est supprimé dans Gmail.</div>
            </div>
          )}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-zinc-200 bg-zinc-50 px-4 py-2 text-xs text-zinc-600">
        <span className="inline-flex items-center gap-1.5"><Sparkles className="h-3.5 w-3.5 text-blue-500" />
          {raw ? 'Historique brut affiché' : `${quotes} citation${quotes > 1 ? 's' : ''} et ${sigs} signature${sigs > 1 ? 's' : ''} masquée${quotes + sigs > 1 ? 's' : ''}`}
        </span>
        <button onClick={() => setRaw((v) => !v)} className="ml-auto inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium text-zinc-700 ring-1 ring-zinc-200 hover:bg-white">
          <History className="h-3.5 w-3.5" />{raw ? 'Vue épurée' : 'Afficher l’historique brut'}
        </button>
      </div>

      <Coordonnees c={c} />
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto px-4 py-5">
        <div className="mx-auto max-w-2xl space-y-3">
          {c.keyPoints.length > 0 && (
            <div className="mb-5 rounded-xl border border-blue-100 bg-blue-50 p-4">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-blue-700"><Sparkles className="h-3.5 w-3.5" />Résumé IA des derniers messages</div>
              <ul className="space-y-1 text-sm text-zinc-800">
                {c.keyPoints.map((p, i) => <li key={i} className="flex gap-2"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-zinc-400" />{p}</li>)}
              </ul>
            </div>
          )}

          {raw ? c.messages.map((m) => {
            const mine = m.from === 'me';
            return (
              <div id={`msg-${m.id}`} key={m.id} className={`rounded-lg border bg-white p-4 font-mono text-xs leading-relaxed text-zinc-700 ${highlight === m.id ? 'border-amber-400 ring-2 ring-amber-200' : 'border-zinc-200'}`}>
                <div className="text-zinc-500">De : {mine ? `${ME.name} <${myAddress(c)}>` : `${c.name} <${c.email}>`}</div>
                <div className="text-zinc-500">À : {mine ? `${c.name} <${c.email}>` : `${ME.name} <${myAddress(c)}>`}</div>
                <div className="text-zinc-500">Date : {fmtDate(m.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })} {fmtTime(m.date)}</div>
                <div className="mb-3 text-zinc-500">Objet : {m.subject}</div>
                <p className="whitespace-pre-wrap break-words"><Linkify text={m.text} /></p>
                <p className="mt-3 whitespace-pre-wrap text-zinc-400">--{'\n'}{mine ? (m.signature || ME.name) : (m.signature || c.signature || '—')}</p>
                {m.quoted && <p className="mt-3 whitespace-pre-wrap break-words border-l-2 border-zinc-200 pl-2 text-zinc-400"><Linkify text={m.quoted} /></p>}
                {m.attachments && <p className="mt-3 text-zinc-500">Pièces jointes : {m.attachments.map((id) => docById(id)?.name).filter(Boolean).join(', ')}</p>}
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-sans text-xs font-medium">
                  {m.webLink && <a href={m.webLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-blue-600 hover:underline"><ExternalLink className="h-3 w-3" />Ouvrir l’original dans {c.source === 'gmail' ? 'Gmail' : 'Outlook'}</a>}
                  {!mine && <button onClick={() => startReply(m)} className="inline-flex items-center gap-1 text-blue-600 hover:underline"><Reply className="h-3 w-3" />Répondre</button>}
                  {reply && reply.canForward && reply.canForward(m) && <button onClick={() => reply.forward(c, m)} className="inline-flex items-center gap-1 text-zinc-700 hover:underline"><Forward className="h-3 w-3" />Transférer</button>}
                  {filesOf(m).length > 0 && <button onClick={() => onAttachments(filesOf(m), filesOf(m)[0], m.id)} className="inline-flex items-center gap-1 text-zinc-700 hover:underline"><Eye className="h-3 w-3" />Aperçu des pièces jointes</button>}
                  {filesOf(m).length > 0 && <button onClick={() => onDownload(filesOf(m))} className="inline-flex items-center gap-1 text-zinc-700 hover:underline"><Download className="h-3 w-3" />Télécharger</button>}
                  <button onClick={() => onDeleteMessage(c, m)} className="inline-flex items-center gap-1 text-red-600 hover:underline"><Trash2 className="h-3 w-3" />Supprimer ce mail</button>
                </div>
              </div>
            );
          }) : c.messages.map((m) => {
            const mine = m.from === 'me';
            const day = fmtDate(m.date, { weekday: 'long', day: 'numeric', month: 'long' });
            const sep = day !== lastDay; lastDay = day;
            return (
              <React.Fragment key={m.id}>
                {sep && (
                  <div className="flex items-center gap-3 pt-2 text-xs font-medium text-zinc-400">
                    <div className="h-px flex-1 bg-zinc-200" /><span>{day.charAt(0).toUpperCase() + day.slice(1)}</span><div className="h-px flex-1 bg-zinc-200" />
                  </div>
                )}
                <div id={`msg-${m.id}`} className={`flex flex-col gap-1 ${mine ? 'items-end' : 'items-start'}`}>
                  <div
                    onClick={() => { if (filesOf(m).length) onAttachments(filesOf(m), filesOf(m)[0], m.id); }}
                    onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && filesOf(m).length && e.target === e.currentTarget) { e.preventDefault(); onAttachments(filesOf(m), filesOf(m)[0], m.id); } }}
                    role={filesOf(m).length ? 'button' : undefined}
                    tabIndex={filesOf(m).length ? 0 : undefined}
                    title={filesOf(m).length ? 'Afficher la pièce jointe à droite' : undefined}
                    className={`max-w-xs rounded-2xl px-4 py-2.5 sm:max-w-md ${filesOf(m).length ? 'cursor-pointer' : ''} ${mine ? 'rounded-br-md bg-blue-600 text-white' : 'rounded-bl-md border border-zinc-200 bg-white text-zinc-900'} ${highlight === m.id ? 'ring-2 ring-amber-400 ring-offset-2' : activeMsg === m.id ? 'ring-2 ring-blue-400 ring-offset-2' : ''}`}>
                    <div className={`mb-0.5 text-xs font-medium ${mine ? 'text-blue-100' : 'text-zinc-400'}`}>{m.subject}</div>
                    <p className="whitespace-pre-line break-words text-sm leading-relaxed"><Linkify text={m.text} mine={mine} /></p>
                    {isForward(m) && m.quoted && !/message transf[ée]r[ée]/i.test(m.text) && <ForwardedBlock text={m.quoted} mine={mine} />}
                    {m.attachments && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {m.attachments.filter(docById).map((id) => (
                          <button key={id} onClick={(e) => { e.stopPropagation(); onAttachments(filesOf(m), id, m.id); }} className={`inline-flex max-w-full items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium ${mine ? 'bg-blue-500 hover:bg-blue-400' : 'bg-zinc-100 text-zinc-800 hover:bg-zinc-200'}`}>
                            <Paperclip className="h-3 w-3 shrink-0" /><span className="truncate">{docById(id).name}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    <div className={`mt-1 text-right text-xs ${mine ? 'text-blue-100' : 'text-zinc-400'}`}>{m.pending ? 'Envoyé · synchronisation…' : fmtTime(m.date)}</div>
                  </div>
                  {!m.pending && (
                    <div className="flex flex-wrap items-center gap-0.5 px-1 text-xs font-medium">
                      {!mine && reply && reply.clarify && <button onClick={() => setClarify(m)} title="Résumé, langage simple, actions et brouillons" className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-violet-700 hover:bg-violet-50"><Glasses className="h-3.5 w-3.5" />Lire clairement</button>}
                      {!mine && <button onClick={() => startReply(m)} className={`inline-flex items-center gap-1 rounded-md px-1.5 py-1 hover:bg-blue-50 ${replyTo === m.id ? 'bg-blue-50 text-blue-700' : 'text-blue-600'}`}><Reply className="h-3.5 w-3.5" />Répondre</button>}
                      {reply && reply.canForward && reply.canForward(m) && <button onClick={() => reply.forward(c, m)} className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"><Forward className="h-3.5 w-3.5" />Transférer</button>}
                      {filesOf(m).length > 0 && <button onClick={() => onDownload(filesOf(m))} className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"><Download className="h-3.5 w-3.5" />Télécharger{filesOf(m).length > 1 ? ` (${filesOf(m).length})` : ''}</button>}
                      <button onClick={() => onDeleteMessage(c, m)} aria-label={`Supprimer le mail « ${m.subject} »`} title="Retirer ce mail de Clarimail (il reste dans votre boîte)" className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-zinc-500 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-3.5 w-3.5" />Supprimer</button>
                    </div>
                  )}
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </div>
      {replyMsg && reply && <ReplyComposer key={`${replyMsg.id}-${replyInit.length}`} c={c} m={replyMsg} api={reply} initial={replyInit} onNotify={onNotify} onClose={() => { setReplyTo(null); setReplyInit(''); }} />}
      {clarify && reply && reply.clarify && <ClarityModal c={c} m={clarify} api={reply} onNotify={onNotify} onClose={() => setClarify(null)} onUseDraft={(t) => { const mm = clarify; setClarify(null); startReply(mm, t); }} />}
    </div>
  );
}

// Texte de recherche d'un contact, calculé une seule fois tant que ses messages ne changent pas
const HAY = new WeakMap();
const haystack = (c) => {
  const key = `${c.messages.length}|${c.summary}`;
  const h = HAY.get(c);
  if (h && h.key === key) return h.v;
  const v = norm(`${c.name} ${c.email} ${c.org} ${c.summary} ${c.messages.map((m) => `${m.subject} ${m.text}`).join(' ')}`);
  HAY.set(c, { key, v });
  return v;
};
const NO_CAT = 'Non classé';
const catOf = (c) => (CAT_STYLE[c.category] ? c.category : NO_CAT);
const catDot = (k) => (CAT_STYLE[k] ? CAT_STYLE[k].dot : 'bg-zinc-400');
const FOLD_KEY = 'clarimail-categories-repliees';
const readFold = () => { try { return JSON.parse(localStorage.getItem(FOLD_KEY)) || {}; } catch (e) { return {}; } };
const VIEW_KEY = 'clarimail-vue-contacts-v2'; // par défaut : les plus récents en premier

/* Archives : fil masqué jusqu'au prochain message reçu (comme Gmail). Mémorisé et synchronisé entre appareils. */
const ARCH_KEY = 'clarimail-archives';
const ARCHIVES = (() => { try { return JSON.parse(localStorage.getItem(ARCH_KEY)) || {}; } catch (e) { return {}; } })();
const saveArchives = () => { try { localStorage.setItem(ARCH_KEY, JSON.stringify(ARCHIVES)); } catch (e) { /* stockage indisponible */ } };
const isArchived = (c) => { const a = ARCHIVES[c.id]; return Boolean(a) && !(new Date(lastMsg(c).date) > new Date(a)); };
/* Filtres transverses (tuiles du haut) */
const NEWS_FROM = /(^|[._-])(no-?reply|ne-?pas-?repondre|newsletters?|news|info|infos|marketing|mailing|promo|offres?|hello|bonjour|actu|communication)([._-]|@)/i;
const NEWS_TEXT = /d[ée]sinscri|d[ée]sabonn|unsubscribe|ne (plus|souhaitez plus) recevoir|g[ée]rer (vos|mes) (pr[ée]f[ée]rences|abonnements)|voir (ce mail|la version) en ligne/i;
const FIN_TEXT = /factur|re[çc]u\b|\brib\b|paiement|pay[ée]|pr[ée]l[èe]vement|remboursement|virement|avoir\b|quittance|[ée]ch[ée]ancier|relev[ée] de compte|montant/i;
const SMART = [
  { id: 'todo', label: 'À faire', icon: ListChecks, dot: 'bg-amber-500', test: (c) => ACTIONS.some((a) => a.contactId === c.id && !a.done) },
  { id: 'pj', label: 'Pièces jointes', icon: Paperclip, dot: 'bg-zinc-500', test: (c) => c.messages.some((m) => (m.attachments || []).length) },
  { id: 'news', label: 'Newsletters', icon: Newspaper, dot: 'bg-violet-500', test: (c) => (c.keywords || []).includes('newsletter') || NEWS_FROM.test(String(c.email || '')) || c.messages.some((m) => m.from === 'them' && NEWS_TEXT.test(`${m.text || ''}\n${m.signature || ''}`)) },
  { id: 'fin', label: 'Finances', icon: Wallet, dot: 'bg-emerald-500', test: (c) => ['Factures', 'Banque'].includes(c.category) || c.messages.some((m) => FIN_TEXT.test(m.subject || '')) || DOCUMENTS.some((d) => d.contactId === c.id && ['Factures', 'Reçus'].includes(d.type)) },
];
// Raccourcis clavier : ignorés pendant la saisie, avec Ctrl/Cmd/Alt ou quand une fenêtre est ouverte
const isTyping = (t) => Boolean(t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)));
const dialogOpen = () => Boolean(document.querySelector('[role="dialog"], [role="alertdialog"]'));
function SmartTile({ f, n, active, onClick }) {
  const Icon = f.icon;
  return (
    <button onClick={onClick} aria-pressed={active} className={`flex min-w-[7.5rem] shrink-0 items-center gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors sm:min-w-0 sm:shrink ${active ? 'border-blue-600 bg-blue-600 text-white shadow-sm' : `border-zinc-200 bg-white hover:border-zinc-300 ${n ? '' : 'opacity-50'}`}`}>
      <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-md ${active ? 'bg-blue-500 text-white' : 'bg-zinc-100 text-zinc-600'}`}><Icon className="h-4 w-4" /></span>
      <span className="min-w-0"><span className={`block truncate text-xs font-medium ${active ? 'text-blue-50' : 'text-zinc-600'}`}>{f.label}</span><span className={`block text-base font-semibold leading-tight tabular-nums ${active ? 'text-white' : 'text-zinc-900'}`}>{n}</span></span>
    </button>
  );
}
function CategoryTile({ k, list, active, onClick }) {
  const fresh = list.filter(isNew).length;
  const last = list.length ? list.reduce((a, b) => (lastMsg(a).date > lastMsg(b).date ? a : b)) : null;
  return (
    <button onClick={onClick} aria-pressed={active} title={last ? `Dernier : ${last.name}` : 'Aucun fil'}
      className={`min-w-[6.5rem] shrink-0 rounded-lg border p-2 text-left sm:min-w-0 sm:shrink transition-colors ${active ? 'border-zinc-900 bg-zinc-900 text-white' : `border-zinc-200 bg-white hover:border-zinc-300 ${list.length ? '' : 'opacity-50'}`}`}>
      <div className="flex items-center gap-1.5"><span className={`h-2 w-2 shrink-0 rounded-full ${catDot(k)}`} /><span className={`truncate text-xs font-medium ${active ? 'text-white' : 'text-zinc-600'}`}>{k}</span></div>
      <div className="mt-1 flex items-baseline gap-1.5">
        <span className={`text-lg font-semibold leading-none tabular-nums ${active ? 'text-white' : 'text-zinc-900'}`}>{list.length}</span>
        {fresh > 0 && <span className={`truncate text-xs font-semibold ${active ? 'text-white' : 'text-blue-600'}`}>{fresh} nouv.</span>}
      </div>
    </button>
  );
}

const PAGE_FILS = 40;
function ContactsView({ list, query, selected, highlight, activeMsg, onSelect, onAttachments, onCategory, onDeleteMessage, onDeleteThread, onDeleteThreads, reply, onDownload, onNotify }) {
  const [cat, setCat] = useState('Tous');
  const [checked, setChecked] = useState(() => new Set());
  // Affichage progressif des longues listes (fluide sur téléphone)
  const [limit, setLimit] = useState(PAGE_FILS);
  const [more, setMore] = useState({});
  const sentinel = useRef(null);
  useEffect(() => {
    const el = sentinel.current; if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver((ents) => { if (ents.some((e) => e.isIntersecting)) setLimit((l) => l + PAGE_FILS); }, { rootMargin: '400px' });
    io.observe(el); return () => io.disconnect();
  });
  const [unread, setUnread] = useState(false);
  const [smart, setSmart] = useState(null);
  const [showArch, setShowArch] = useState(false);
  const [grouped, setGrouped] = useState(() => { try { return localStorage.getItem(VIEW_KEY) === 'categories'; } catch (e) { return false; } });
  const [fold, setFold] = useState(readFold);
  useEffect(() => { try { localStorage.setItem(VIEW_KEY, grouped ? 'categories' : 'liste'); } catch (e) { /* stockage indisponible */ } }, [grouped]);
  const toggleFold = (k) => setFold((f) => { const n = { ...f, [k]: !f[k] }; try { localStorage.setItem(FOLD_KEY, JSON.stringify(n)); } catch (e) { /* stockage indisponible */ } return n; });
  const q = norm(query);
  const archivedCount = list.filter(isArchived).length;
  const searched = list.filter((c) => (showArch ? isArchived(c) : !isArchived(c) || c.id === selected) && (!q || haystack(c).includes(q)));
  const smartF = SMART.find((f) => f.id === smart);
  const filtered = searched.filter((c) => (cat === 'Tous' || catOf(c) === cat) && (!smartF || smartF.test(c)) && (!unread || isNew(c) || c.id === selected)).sort((a, b) => lastMsg(b).date.localeCompare(lastMsg(a).date));
  const sel = selected ? list.find((c) => c.id === selected) : null;
  const keys = [...CATEGORIES.filter((k) => k !== 'Tous'), ...(searched.some((c) => catOf(c) === NO_CAT) ? [NO_CAT] : [])];
  const byCat = (k, arr) => arr.filter((c) => catOf(c) === k);
  // Sélection multiple (cases à cocher) : limitée aux fils encore affichés
  const visibleIds = new Set(filtered.map((c) => c.id));
  const picked = filtered.filter((c) => checked.has(c.id));
  const toggleCheck = (id) => setChecked((prev) => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const allChecked = filtered.length > 0 && picked.length === filtered.length;
  const toggleAll = () => setChecked(allChecked ? new Set() : new Set(filtered.map((c) => c.id)));
  const clearChecked = () => setChecked(new Set());
  useEffect(() => { if ([...checked].some((id) => !visibleIds.has(id))) setChecked((prev) => new Set([...prev].filter((id) => visibleIds.has(id)))); }); // eslint-disable-line react-hooks/exhaustive-deps
  const selecting = picked.length > 0;
  const card = (c, hideCat) => <ContactCard key={c.id} c={c} hideCat={hideCat} active={sel && sel.id === c.id} checked={checked.has(c.id)} selecting={selecting} onCheck={onDeleteThreads ? toggleCheck : null} onClick={() => (selecting ? toggleCheck(c.id) : onSelect(c.id, null))} />;
  const showGroups = grouped && cat === 'Tous' && !smart;
  const filtering = cat !== 'Tous' || unread || smart || showArch;
  const reset = () => { setCat('Tous'); setUnread(false); setSmart(null); setShowArch(false); };
  const newsRead = smart === 'news' ? filtered.filter((c) => !isNew(c) && !isArchived(c)) : [];
  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target) || dialogOpen()) return;
      const k = e.key.toLowerCase();
      const i = sel ? filtered.findIndex((c) => c.id === sel.id) : -1;
      if (k === 'j' || k === 'k') {
        e.preventDefault();
        if (!filtered.length) return;
        const n = i < 0 ? 0 : Math.max(0, Math.min(filtered.length - 1, i + (k === 'j' ? 1 : -1)));
        const c = filtered[n];
        setLimit((l) => Math.max(l, n + 10));
        onSelect(c.id, null);
        setTimeout(() => { const el = document.getElementById(`card-${c.id}`); if (el) el.scrollIntoView({ block: 'nearest' }); }, 30);
      } else if (k === 'e' && sel && reply && reply.archive) {
        e.preventDefault();
        const on = !isArchived(sel);
        const next = on ? filtered[i + 1] || filtered[i - 1] : null;
        reply.archive([sel], on);
        if (next) onSelect(next.id, null);
      } else if (k === 'x' && sel && onDeleteThreads) {
        e.preventDefault(); toggleCheck(sel.id);
      } else if (k === 'escape' && checked.size) {
        clearChecked();
      } else if (k === 'r' && sel) {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('clarimail:repondre', { detail: { contactId: sel.id } }));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="flex h-full min-h-0 min-w-0">
      <div className={`min-h-0 w-full flex-col xl:flex xl:w-96 xl:shrink-0 xl:border-r xl:border-zinc-200 ${sel ? 'hidden' : 'flex'}`}>
        <div className="px-4 pb-3 pt-4">
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <h1 className="text-xl font-semibold tracking-tight text-zinc-900">Contacts & Discussions</h1>
              <p className="text-sm text-zinc-500">{searched.reduce((s, c) => s + c.messages.length, 0)} e-mails regroupés en {searched.length} fils</p>
            </div>
            <div className="flex shrink-0 rounded-lg border border-zinc-200 bg-white p-0.5" role="group" aria-label="Affichage">
              <button onClick={() => setGrouped(true)} aria-pressed={grouped} title="Regrouper par catégorie" className={`grid h-7 w-7 place-items-center rounded-md ${grouped ? 'bg-zinc-900 text-white' : 'text-zinc-500 hover:text-zinc-900'}`}><Rows3 className="h-4 w-4" /></button>
              <button onClick={() => setGrouped(false)} aria-pressed={!grouped} title="Liste chronologique" className={`grid h-7 w-7 place-items-center rounded-md ${!grouped ? 'bg-zinc-900 text-white' : 'text-zinc-500 hover:text-zinc-900'}`}><LayoutList className="h-4 w-4" /></button>
            </div>
          </div>
          <div role="group" aria-label="Filtres rapides" className="-mx-4 mt-3 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0">
            {SMART.map((f) => <SmartTile key={f.id} f={f} n={searched.filter(f.test).length} active={smart === f.id} onClick={() => setSmart(smart === f.id ? null : f.id)} />)}
          </div>
          <div className="-mx-4 mt-1.5 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:pb-0">
            {keys.map((k) => <CategoryTile key={k} k={k} list={byCat(k, searched)} active={cat === k} onClick={() => setCat(cat === k ? 'Tous' : k)} />)}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <Pill active={unread} onClick={() => setUnread((v) => !v)} count={searched.filter(isNew).length}><span className="h-1.5 w-1.5 rounded-full bg-blue-600" />Non lus</Pill>
            {(archivedCount > 0 || showArch) && <Pill active={showArch} onClick={() => setShowArch((v) => !v)} count={archivedCount}><Archive className="h-3.5 w-3.5" />Archivés</Pill>}
            {filtering && <button onClick={reset} className="inline-flex h-8 items-center gap-1 rounded-full border border-zinc-300 bg-white px-3 text-sm font-semibold text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900"><X className="h-3.5 w-3.5" />Réinitialiser</button>}
          </div>
          {smart === 'news' && reply && reply.archive && (
            <button onClick={() => reply.archive(newsRead, true)} disabled={!newsRead.length} className="mt-2 inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-violet-600 text-sm font-semibold text-white hover:bg-violet-700 disabled:bg-zinc-200 disabled:text-zinc-500">
              🧹 {newsRead.length ? `Archiver toutes les newsletters lues (${newsRead.length})` : 'Aucune newsletter lue à archiver'}
            </button>
          )}
        </div>
        {selecting && (
          <div role="toolbar" aria-label="Actions sur la sélection" className="flex shrink-0 flex-wrap items-center gap-2 border-y border-blue-200 bg-blue-50 px-4 py-2">
            <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 text-sm font-semibold text-zinc-800">
              <input type="checkbox" checked={allChecked} ref={(el) => { if (el) el.indeterminate = !allChecked && selecting; }} onChange={toggleAll} className="h-5 w-5 accent-blue-600" />
              {picked.length} sélectionnée{picked.length > 1 ? 's' : ''}
            </label>
            <div className="ml-auto flex flex-wrap items-center gap-1.5">
              {reply && reply.archive && <button onClick={() => { reply.archive(picked, true); clearChecked(); }} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 text-sm font-semibold text-zinc-700 hover:bg-zinc-50"><Archive className="h-4 w-4" /><span className="hidden sm:inline">Archiver</span></button>}
              <button onClick={() => onDeleteThreads(picked, clearChecked)} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-red-600 px-3 text-sm font-semibold text-white hover:bg-red-700"><Trash2 className="h-4 w-4" />Supprimer</button>
              <button onClick={clearChecked} aria-label="Annuler la sélection" className="grid h-9 w-9 place-items-center rounded-lg text-zinc-600 hover:bg-white"><X className="h-4 w-4" /></button>
            </div>
          </div>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-24 md:pb-6">
          {showGroups ? keys.map((k) => {
            const items = byCat(k, filtered);
            if (!items.length) return null;
            const open = !fold[k] || items.some((c) => sel && c.id === sel.id);
            const fresh = items.filter(isNew).length;
            return (
              <section key={k} className="mb-2">
                <button onClick={() => toggleFold(k)} aria-expanded={open} className="sticky top-0 z-10 flex w-full items-center gap-2 bg-white py-2 text-left">
                  <span className={`h-2.5 w-2.5 rounded-full ${catDot(k)}`} />
                  <span className="text-sm font-semibold text-zinc-900">{k}</span>
                  <span className="text-xs text-zinc-500">{items.length} fil{items.length > 1 ? 's' : ''}</span>
                  {fresh > 0 && <span className="rounded-full bg-blue-600 px-1.5 text-xs font-semibold text-white">{fresh}</span>}
                  <span className="h-px flex-1 bg-zinc-200" />
                  <ChevronDown className={`h-4 w-4 text-zinc-400 transition-transform ${open ? '' : '-rotate-90'}`} />
                </button>
                {open && <div className="space-y-2">{(more[k] ? items : items.slice(0, PAGE_FILS)).map((c) => card(c, true))}
                  {!more[k] && items.length > PAGE_FILS && <button onClick={() => setMore((m) => ({ ...m, [k]: true }))} className="w-full rounded-lg py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50">Afficher les {items.length - PAGE_FILS} autres fils</button>}</div>}
              </section>
            );
          }) : <div className="space-y-2">{filtered.slice(0, limit).map((c) => card(c, cat !== 'Tous'))}
            {filtered.length > limit && <div ref={sentinel} className="py-3 text-center text-xs text-zinc-400">Chargement…</div>}</div>}
          {!filtered.length && <Empty icon={Inbox} title={showArch ? 'Aucun fil archivé' : unread ? 'Tout est lu' : 'Aucun fil trouvé'} text={showArch ? 'Les fils archivés réapparaissent dès qu’un nouveau message arrive.' : unread ? 'Aucun nouveau message depuis votre dernière visite.' : 'Changez de filtre ou de messagerie, ou modifiez la recherche.'} />}
        </div>
      </div>
      <div className={`min-h-0 min-w-0 flex-1 ${sel ? 'block' : 'hidden xl:block'}`}>
        {sel ? <Thread c={sel} highlight={highlight} activeMsg={activeMsg} onBack={() => onSelect(null, null)} onAttachments={onAttachments} onCategory={onCategory} onDeleteMessage={onDeleteMessage} onDeleteThread={onDeleteThread} reply={reply} onDownload={onDownload} onNotify={onNotify} /> : (
          <div className="grid h-full place-items-center p-8 text-center">
            <div>
              <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-xl bg-zinc-100 text-zinc-400"><MessageSquare className="h-6 w-6" /></div>
              <div className="text-sm font-medium text-zinc-900">Sélectionnez un contact</div>
              <div className="mt-1 text-sm text-zinc-500">La discussion s’affiche ici, sans citations ni signatures.</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================================================
   Onglet 2 — Documents & Factures
   ========================================================================= */
const PERIODS = [
  ['all', 'Toutes les dates'],
  ['month', 'Ce mois-ci'],
  ['last', 'Le mois dernier'],
  ['3m', '3 derniers mois'],
  ['year', 'Cette année'],
  ['lastyear', 'L’année dernière'],
];
function inPeriod(iso, period) {
  if (period === 'all') return true;
  const t = new Date(); const y = t.getFullYear(); const m = t.getMonth();
  const d = new Date(`${iso}T12:00`);
  if (period === 'month') return d.getFullYear() === y && d.getMonth() === m;
  if (period === 'last') { const p = new Date(y, m - 1, 1); return d.getFullYear() === p.getFullYear() && d.getMonth() === p.getMonth(); }
  if (period === '3m') return iso >= addDaysISO(todayISO(), -92);
  if (period === 'year') return d.getFullYear() === y;
  if (period === 'lastyear') return d.getFullYear() === y - 1;
  return true;
}
const SORTS = { date: (a, b) => a.date.localeCompare(b.date), amount: (a, b) => (a.amount ?? -1) - (b.amount ?? -1), sender: (a, b) => contactById(a.contactId).name.localeCompare(contactById(b.contactId).name, 'fr') };

function toCsv(docs) {
  const cell = (v) => { const t = v == null ? '' : String(v); return /[";\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
  const head = ['Date', 'Dossier', 'Expéditeur', 'Fichier', 'Fichier d’origine', 'Type', 'Libellé', 'Numéro', 'Montant TTC', 'Devise'];
  const rows = docs.map((d) => [
    fmtDate(d.date, { day: '2-digit', month: '2-digit', year: 'numeric' }), d.folder || '', contactById(d.contactId).name, d.name, d.original || '', DOC_STYLE[d.type].singular, d.label,
    d.number || '', showAmount(d) ? d.amount.toFixed(2).replace('.', ',') : '', d.currency || 'EUR',
  ]);
  return '\ufeff' + [head, ...rows].map((r) => r.map(cell).join(';')).join('\r\n');
}

function DocsView({ list, query, onPreview, onOpenThread, onNotify, onDownload, live, bulk, onFetchMissing }) {
  const [type, setType] = useState('Tous');
  const [view, setView] = useState('folders');
  const [folder, setFolder] = useState(null);
  const [period, setPeriod] = useState('all');
  const [sort, setSort] = useState({ key: 'date', dir: -1 });
  const q = norm(query);
  const inFolder = (d) => !folder || d.folderKey === folder;
  const searched = list.filter((d) => inPeriod(d.date, period) && inFolder(d) && docMatches(d, q));
  const filtered = searched.filter((d) => type === 'Tous' || d.type === type).sort((a, b) => sort.dir * SORTS[sort.key](a, b) || b.date.localeCompare(a.date));
  const sortBy = (key) => setSort((s) => (s.key === key ? { key, dir: -s.dir } : { key, dir: key === 'sender' ? 1 : -1 }));
  const SortHead = ({ k, label, right }) => (
    <th className={`whitespace-nowrap px-3 py-2.5 font-medium ${right ? 'text-right' : ''}`} aria-sort={sort.key === k ? (sort.dir > 0 ? 'ascending' : 'descending') : 'none'}>
      <button onClick={() => sortBy(k)} className={`inline-flex items-center gap-1 hover:text-zinc-900 ${sort.key === k ? 'text-zinc-900' : ''}`}>{label}<ArrowUpDown className="h-3 w-3" /></button>
    </th>
  );
  const exportCsv = async () => {
    if (!filtered.length) return;
    const csv = toCsv(filtered);
    const name = `clarimail-documents-${todayISO()}.csv`;
    const framed = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
    if (!framed) {
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      onNotify(`${filtered.length} documents exportés dans ${name}`);
      return;
    }
    // Page affichée dans claude.ai : le fichier passe par la fonction de téléchargement de la plateforme
    const dl = window.claude && typeof window.claude.use === 'function' ? await window.claude.use('downloads') : null;
    if (dl) {
      try { await dl.save({ filename: name, data: csv }); onNotify(`${filtered.length} documents exportés dans ${name}`); return; }
      catch (e) { if (e && e.code === 'declined') return; }
    }
    try { await navigator.clipboard.writeText(csv); onNotify('Téléchargement indisponible ici : CSV copié, collez-le dans Excel ou Numbers'); }
    catch (e) { onNotify('Export impossible dans cette page'); }
  };
  const invoices = filtered.filter((d) => d.type === 'Factures');
  const total = invoices.reduce((s, d) => s + d.amount, 0);
  const folderName = folder ? ((FOLDER_LIST.find((f) => f.key === folder) || {}).name || '') : '';
  const showFolders = view === 'folders' && !folder && !q;
  const folders = useMemo(() => {
    const m = {};
    list.filter((d) => inPeriod(d.date, period) && (type === 'Tous' || d.type === type)).forEach((d) => {
      const f = m[d.folderKey] || (m[d.folderKey] = { key: d.folderKey, name: d.folder, docs: [], total: 0, last: '' });
      f.docs.push(d); if (d.type === 'Factures' && showAmount(d)) f.total += d.amount; if (d.date > f.last) f.last = d.date;
    });
    return Object.values(m).sort((a, b) => b.last.localeCompare(a.last));
  }, [list, period, type, list.length]);
  const listView = view === 'folders' ? 'grid' : view;

  const Actions = ({ d, nowrap }) => (
    <div className={`flex gap-1.5 ${nowrap ? 'flex-nowrap whitespace-nowrap' : 'flex-wrap'}`}>
      <button onClick={() => onPreview(d.id)} className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 text-sm font-medium text-zinc-800 hover:bg-zinc-50"><Eye className="h-3.5 w-3.5" />Aperçu</button>
      <button onClick={() => onDownload([d.id])} title={`Télécharger ${d.name}`} aria-label={`Télécharger ${d.name}`} className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"><Download className="h-3.5 w-3.5" /></button>
      <button onClick={() => onOpenThread(d)} className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-sm font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"><MessageSquare className="h-3.5 w-3.5" />Voir la discussion</button>
    </div>
  );

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-6xl px-4 pb-10 pt-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-1.5 text-xl font-semibold tracking-tight text-zinc-900">
              {folder ? <><button onClick={() => setFolder(null)} className="text-zinc-500 hover:text-zinc-900 hover:underline">Documents & Factures</button><ChevronRight className="h-4 w-4 text-zinc-400" /><FolderOpen className="h-5 w-5 text-amber-500" /><span className="truncate">{folderName}</span></> : 'Documents & Factures'}
            </h1>
            <p className="text-sm text-zinc-500">{showFolders ? `${folders.length} dossier${folders.length > 1 ? 's' : ''} (un par société) · ${list.length} pièces jointes` : `${searched.length} pièce${searched.length > 1 ? 's' : ''} jointe${searched.length > 1 ? 's' : ''}${q ? ' trouvée' + (searched.length > 1 ? 's' : '') : ' extraites et classées par l’IA'}${folder ? ' dans ce dossier' : ''}`}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="doc-period">Période</label>
            <select id="doc-period" value={period} onChange={(e) => setPeriod(e.target.value)} className="h-8 rounded-lg border border-zinc-200 bg-white px-2 text-sm text-zinc-800 outline-none focus:ring-2 focus:ring-zinc-200">
              {PERIODS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            {listView === 'grid' && !showFolders && (
              <>
                <label className="sr-only" htmlFor="doc-sort">Trier par</label>
                <select id="doc-sort" value={`${sort.key}:${sort.dir}`} onChange={(e) => { const [key, dir] = e.target.value.split(':'); setSort({ key, dir: Number(dir) }); }} className="h-8 rounded-lg border border-zinc-200 bg-white px-2 text-sm text-zinc-800 outline-none focus:ring-2 focus:ring-zinc-200">
                  <option value="date:-1">Plus récents</option><option value="date:1">Plus anciens</option>
                  <option value="amount:-1">Montant décroissant</option><option value="amount:1">Montant croissant</option>
                  <option value="sender:1">Expéditeur A → Z</option>
                </select>
              </>
            )}
            <div className="flex rounded-lg border border-zinc-200 bg-white p-0.5">
              {[['folders', Folder, 'Dossiers'], ['grid', LayoutGrid, 'Grille'], ['table', List, 'Tableau']].map(([v, Icon, l]) => (
                <button key={v} onClick={() => { setView(v); if (v !== 'folders') setFolder(null); }} className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-sm font-medium ${view === v ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-500 hover:text-zinc-900'}`}><Icon className="h-3.5 w-3.5" />{l}</button>
              ))}
            </div>
            {live && list.some((d) => !d.storagePath) && (
              <button onClick={() => onFetchMissing(list)} disabled={Boolean(bulk)} title="Va chercher dans Gmail les fichiers des mails importés avant l’activation du stockage" className="inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-zinc-700 ring-1 ring-zinc-200 hover:bg-zinc-100 disabled:opacity-70">
                {bulk ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
                {bulk ? `Récupération ${bulk.done + 1}/${bulk.total}…` : `Récupérer les fichiers depuis Gmail (${list.filter((d) => !d.storagePath).length})`}
              </button>
            )}
            <button onClick={exportCsv} disabled={!filtered.length} className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-zinc-900 px-3 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-40"><Download className="h-3.5 w-3.5" />Exporter pour le comptable</button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-white text-amber-600 ring-1 ring-zinc-200"><Receipt className="h-5 w-5" /></div>
          <div>
            <div className="text-xs font-medium text-zinc-500">Total affiché</div>
            <div className="text-2xl font-semibold tabular-nums tracking-tight text-zinc-900">{eur(total)} <span className="text-sm font-normal text-zinc-500">TTC</span></div>
          </div>
          <div className="text-sm text-zinc-500">{invoices.length} facture{invoices.length > 1 ? 's' : ''} · {PERIODS.find(([v]) => v === period)[1].toLowerCase()}{type !== 'Tous' && type !== 'Factures' ? ' (les factures ne sont pas dans ce filtre)' : ''}</div>
        </div>

        <div className="mt-4 flex gap-1.5 overflow-x-auto pb-1">
          {DOC_TYPES.map((t) => <Pill key={t} active={type === t} onClick={() => setType(t)} count={t === 'Tous' ? searched.length : searched.filter((d) => d.type === t).length}>{t}</Pill>)}
        </div>

        {showFolders ? (
          !folders.length ? <div className="mt-4"><Empty icon={Folder} title="Aucun dossier" text="Aucune pièce jointe ne correspond à ces filtres." /></div> : (
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {folders.map((f) => {
                const types = [...new Set(f.docs.map((d) => d.type))];
                return (
                  <button key={f.key} onClick={() => setFolder(f.key)} className="flex flex-col rounded-xl border border-zinc-200 bg-white p-4 text-left transition-shadow hover:border-zinc-300 hover:shadow-sm">
                    <div className="flex items-start gap-3">
                      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-amber-50 text-amber-500"><Folder className="h-5 w-5 fill-current" /></div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold text-zinc-900" title={f.name}>{f.name}</div>
                        <div className="text-xs text-zinc-500">{f.docs.length} document{f.docs.length > 1 ? 's' : ''} · dernier le {fmtDate(f.last, { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                      </div>
                      <ChevronRight className="mt-2 h-4 w-4 shrink-0 text-zinc-400" />
                    </div>
                    <div className="mt-3 flex items-end justify-between gap-2">
                      <div className="flex flex-wrap gap-1">{types.map((t) => <Badge key={t} label={DOC_STYLE[t].singular} styles={DOC_STYLE[t].badge} />)}</div>
                      {f.total > 0 && <div className="shrink-0 text-right"><div className="text-[11px] text-zinc-500">Factures</div><div className="text-sm font-semibold tabular-nums text-zinc-900">{eur(f.total)}</div></div>}
                    </div>
                  </button>
                );
              })}
            </div>
          )
        ) : !filtered.length ? <div className="mt-4"><Empty icon={FileText} title="Aucun document" text={q ? `Aucun document ne contient « ${query} »${folder ? ' dans ce dossier' : ''}.` : 'Aucune pièce jointe ne correspond à ces filtres.'} /></div> : listView === 'grid' ? (
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 2xl:grid-cols-3">
            {filtered.map((d) => {
              const c = contactById(d.contactId);
              return (
                <div key={d.id} className="flex flex-col rounded-xl border border-zinc-200 bg-white p-4 transition-shadow hover:shadow-sm">
                  <div className="flex items-start gap-3">
                    <DocTile d={d} />
                    <div className="min-w-0 flex-1">
                      <div className="line-clamp-3 break-words text-sm font-semibold leading-snug text-zinc-900" title={`${d.name}\nFichier d’origine : ${d.original || d.name}`}>{d.name}</div>
                      {d.original && d.original !== d.name && <div className="truncate text-xs text-zinc-400" title={d.original}>Reçu sous : {d.original}</div>}
                      <div className="mt-0.5 flex items-center gap-1 text-xs text-zinc-500"><Sparkles className="h-3 w-3 shrink-0 text-blue-500" /><span className="truncate">{d.aiSummary}</span></div>
                    </div>
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-y-1.5 text-sm">
                    {!folder && <><dt className="text-zinc-500">Dossier</dt><dd className="truncate text-right"><button onClick={() => { setFolder(d.folderKey); setView('folders'); }} className="inline-flex max-w-full items-center gap-1 font-medium text-zinc-900 hover:underline"><Folder className="h-3.5 w-3.5 shrink-0 fill-current text-amber-500" /><span className="truncate">{d.folder}</span></button></dd></>}
                    <dt className="text-zinc-500">Expéditeur</dt><dd className="truncate text-right text-zinc-900">{c.name}</dd>
                    <dt className="text-zinc-500">Date</dt><dd className="text-right text-zinc-900">{fmtDate(d.date, { day: 'numeric', month: 'short', year: 'numeric' })}</dd>
                    <dt className="text-zinc-500">Catégorie IA</dt><dd className="text-right"><Badge label={DOC_STYLE[d.type].singular} styles={DOC_STYLE[d.type].badge} /></dd>
                    <dt className="text-zinc-500">Montant TTC</dt><dd className="text-right font-semibold tabular-nums text-zinc-900">{showAmount(d) ? eur(d.amount) : '—'}</dd>
                  </dl>
                  <div className="mt-4 border-t border-zinc-100 pt-3"><Actions d={d} /></div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-xl border border-zinc-200 bg-white">
            <table className="w-full text-sm" style={{ minWidth: 1100 }}>
              <thead><tr className="border-b border-zinc-200 text-left text-xs text-zinc-500">
                <th className="px-4 py-2.5 font-medium">Fichier</th><th className="px-3 py-2.5 font-medium">Dossier</th><SortHead k="sender" label="Expéditeur" /><SortHead k="date" label="Date" />
                <th className="whitespace-nowrap px-3 py-2.5 font-medium">Catégorie IA</th><SortHead k="amount" label="Montant TTC" right /><th className="px-4 py-2.5" />
              </tr></thead>
              <tbody>
                {filtered.map((d) => (
                  <tr key={d.id} className="border-b border-zinc-100 last:border-0 hover:bg-zinc-50">
                    <td className="px-4 py-2.5"><div className="flex items-center gap-3"><DocTile d={d} size="h-8 w-8" /><span className="max-w-sm truncate font-medium text-zinc-900" title={`${d.name}\nFichier d’origine : ${d.original || d.name}`}>{d.name}</span></div></td>
                    <td className="whitespace-nowrap px-3 py-2.5"><button onClick={() => { setFolder(d.folderKey); setView('folders'); }} className="inline-flex items-center gap-1 text-zinc-700 hover:underline"><Folder className="h-3.5 w-3.5 fill-current text-amber-500" />{d.folder}</button></td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-zinc-600">{contactById(d.contactId).name}</td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-zinc-600">{fmtDate(d.date, { day: '2-digit', month: '2-digit', year: 'numeric' })}</td>
                    <td className="px-3 py-2.5"><Badge label={DOC_STYLE[d.type].singular} styles={DOC_STYLE[d.type].badge} /></td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-right font-medium tabular-nums text-zinc-900">{showAmount(d) ? eur(d.amount) : '—'}</td>
                    <td className="px-4 py-2.5"><div className="flex justify-end"><Actions d={d} nowrap /></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================================================
   Onglet 3 — À faire (échéances repérées par l'IA)
   ========================================================================= */
function whenLabel(iso) {
  const n = daysBetween(todayISO(), iso);
  if (n === 0) return 'Aujourd’hui';
  if (n === 1) return 'Demain';
  if (n === -1) return 'Hier';
  if (n < 0) return `Il y a ${-n} j`;
  if (n < 7) return `Dans ${n} j`;
  return fmtDate(iso, { day: 'numeric', month: 'short' });
}

function TodoRow({ a, onToggle, onOpen }) {
  const c = contactById(a.contactId);
  const late = !a.done && a.date && a.date < todayISO();
  return (
    <li className="flex items-start gap-3 px-4 py-3">
      <button onClick={() => onToggle(a)} role="checkbox" aria-checked={Boolean(a.done)} aria-label={a.done ? 'Marquer comme à faire' : 'Marquer comme fait'}
        className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full ${a.done ? 'text-emerald-600' : 'text-zinc-300 hover:text-zinc-500'}`}>
        {a.done ? <CheckCircle2 className="h-5 w-5" /> : <Circle className="h-5 w-5" />}
      </button>
      <div className="min-w-0 flex-1">
        <div className={`text-sm ${a.done ? 'text-zinc-400 line-through' : 'text-zinc-900'}`}>{a.text}</div>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500">
          {c && <span className="inline-flex items-center gap-1.5"><Avatar c={c} size="h-4 w-4 text-[8px]" />{c.name}</span>}
          {a.date && <span title={fmtDate(a.date)} className={late ? 'font-semibold text-red-600' : ''}>· {whenLabel(a.date)}{daysBetween(todayISO(), a.date) >= 7 || daysBetween(todayISO(), a.date) < -1 ? '' : ` (${fmtDate(a.date, { day: 'numeric', month: 'short' })})`}</span>}
        </div>
      </div>
      {c && a.messageId && (
        <button onClick={() => onOpen(a.contactId, a.messageId)} className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md px-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900">
          <Mail className="h-3.5 w-3.5" /><span className="hidden sm:inline">Voir le mail</span>
        </button>
      )}
    </li>
  );
}

function TodoView({ list, query, onToggle, onOpen }) {
  const [showDone, setShowDone] = useState(false);
  const q = norm(query);
  const today = todayISO(); const week = addDaysISO(today, 7);
  const shown = list.filter((a) => !q || norm(`${a.text} ${contactById(a.contactId)?.name || ''}`).includes(q));
  const byDate = (x, y) => (x.date || '9999').localeCompare(y.date || '9999');
  const pending = shown.filter((a) => !a.done).sort(byDate);
  const done = shown.filter((a) => a.done).sort((x, y) => byDate(y, x));
  const groups = [
    ['late', 'En retard', pending.filter((a) => a.date && a.date < today), 'text-red-700'],
    ['week', 'Dans les 7 prochains jours', pending.filter((a) => a.date && a.date >= today && a.date <= week), 'text-zinc-900'],
    ['later', 'Plus tard', pending.filter((a) => a.date && a.date > week), 'text-zinc-900'],
    ['nodate', 'Sans date', pending.filter((a) => !a.date), 'text-zinc-900'],
  ].filter((g) => g[2].length);
  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-3xl px-4 pb-10 pt-4">
        <h1 className="text-xl font-semibold tracking-tight text-zinc-900">À faire</h1>
        <p className="text-sm text-zinc-500">{pending.length} échéance{pending.length > 1 ? 's' : ''} repérée{pending.length > 1 ? 's' : ''} par l’IA dans vos e-mails : paiements, signatures, envois, rendez-vous.</p>
        {!pending.length && <div className="mt-5"><Empty icon={CheckCircle2} title="Rien à faire pour l’instant" text={q ? 'Aucune échéance ne correspond à la recherche.' : 'Les prochaines échéances apparaîtront ici dès qu’un mail en mentionnera.'} /></div>}
        {groups.map(([id, label, items, tone]) => (
          <section key={id} className="mt-5" aria-labelledby={`todo-${id}`}>
            <h2 id={`todo-${id}`} className={`mb-2 flex items-center gap-2 text-sm font-semibold ${tone}`}>{label}<span className="rounded-full bg-zinc-100 px-1.5 text-xs font-medium text-zinc-600">{items.length}</span></h2>
            <ul className="divide-y divide-zinc-100 rounded-xl border border-zinc-200 bg-white">
              {items.map((a) => <TodoRow key={a.id} a={a} onToggle={onToggle} onOpen={onOpen} />)}
            </ul>
          </section>
        ))}
        {done.length > 0 && (
          <section className="mt-6">
            <button onClick={() => setShowDone((v) => !v)} aria-expanded={showDone} className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 hover:text-zinc-900">
              <ChevronDown className={`h-4 w-4 transition-transform ${showDone ? '' : '-rotate-90'}`} />Terminées ({done.length})
            </button>
            {showDone && (
              <ul className="mt-2 divide-y divide-zinc-100 rounded-xl border border-zinc-200 bg-white">
                {done.map((a) => <TodoRow key={a.id} a={a} onToggle={onToggle} onOpen={onOpen} />)}
              </ul>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

function QrCode() {
  const cells = Array.from({ length: 21 * 21 }, (_, i) => {
    const x = i % 21; const y = Math.floor(i / 21);
    const finder = (fx, fy) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7 && (x === fx || x === fx + 6 || y === fy || y === fy + 6 || (x > fx + 1 && x < fx + 5 && y > fy + 1 && y < fy + 5));
    if (finder(0, 0) || finder(14, 0) || finder(0, 14)) return true;
    if ((x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12)) return false;
    return ((x * 7 + y * 13 + x * y) % 5) < 2;
  });
  return (
    <div className="grid h-28 w-28 bg-white p-1" style={{ gridTemplateColumns: 'repeat(21, 1fr)' }}>
      {cells.map((on, i) => <div key={i} className={on ? 'bg-zinc-900' : ''} />)}
    </div>
  );
}

/* ---------- Aperçu d'une pièce jointe : le vrai fichier si stocké, sinon la fiche extraite ---------- */
let fileUrlGetter = null; // défini par l'application en mode connecté
let fileDownloadGetter = null; // idem, lien qui force le téléchargement
let openN8nPrompt = null; // ouvre la fenêtre « adresse du service » (Apps Script ou n8n)
// Adresse du service d'automatisation : script Google (…/exec) gardé tel quel, n8n réduit à son domaine
const serviceUrl = (v) => {
  try {
    const t = String(v || '').trim();
    const x = new URL(/^https?:\/\//i.test(t) ? t : `https://${t}`);
    if (x.protocol !== 'https:' || !x.hostname.includes('.')) return '';
    if (/script\.google(usercontent)?\.com$/.test(x.hostname)) return /\/macros\/s\/[^/]+\/(exec|dev)$/.test(x.pathname) ? `${x.origin}${x.pathname}` : '';
    return x.origin;
  } catch (e) { return ''; }
};
const isAppsScript = (u) => /script\.google\.com\/macros\//.test(String(u || ''));
let fileFetcher = null; // récupère dans Gmail un fichier pas encore stocké (workflow n8n « Clarimail - Fichiers »)
const fetchFailed = new Map(); // document -> message d'erreur (évite de redemander en boucle)
async function ensureStored(d) {
  if (d.storagePath) return d.storagePath;
  if (!fileFetcher) throw new Error('adresse de votre service Clarimail à indiquer dans Réglages');
  const chemin = await fileFetcher(d);
  d.storagePath = chemin;
  fetchFailed.delete(d.id);
  return chemin;
}

/* ---------- Noms de fichiers parlants ---------- */
// « scan.pdf » devient « 2026-11-29 Facture EDF - électricité novembre 2026 - 438,62 EUR.pdf »
Object.assign(DEMO_DOCUMENTS.find((d) => d.id === 'd5') || {}, { supplier: 'Banque Populaire' });
Object.assign(DEMO_DOCUMENTS.find((d) => d.id === 'd7') || {}, { supplier: 'SNCF Connect' });
Object.assign(DEMO_DOCUMENTS.find((d) => d.id === 'd8') || {}, { supplier: 'Assurance Horizon' });
Object.assign(DEMO_DOCUMENTS.find((d) => d.id === 'd6') || {}, { supplier: 'Cabinet Dupont' });
Object.assign(DEMO_DOCUMENTS.find((d) => d.id === 'd9') || {}, { supplier: 'Cabinet Dupont' });
Object.assign(DEMO_DOCUMENTS.find((d) => d.id === 'd3') || {}, { supplier: 'Agence Pixel Nord' });
Object.assign(DEMO_DOCUMENTS.find((d) => d.id === 'd4') || {}, { supplier: 'Agence Pixel Nord' });
const nameSafe = (t) => String(t || '').replace(/\s+%/g, '%').replace(/[^\p{L}\p{N} .,_()%-]/gu, ' ').replace(/\s+/g, ' ').trim();
const TYPE_WORDS = /^\s*(e-?billets?(\s+et\s+re[çc]us?)?|factures?|devis|contrats?|re[çc]us?|documents?|pi[èe]ces?\s+jointes?)\b\s*(d['’]\s*|de\s+la\s+|de\s+l['’]\s*|de\s+|du\s+|des\s+|pour\s+)?/i;
function docOrg(d) {
  if (d.supplier) return d.supplier;
  const c = contactById(d.contactId);
  if (!c) return '';
  if (c.name && !c.name.includes('@')) return c.name;
  const dom = (c.email.split('@')[1] || c.org || '').split('.');
  return dom.length > 1 ? dom.slice(0, -1).join('.') : dom[0];
}
function smartName(d) {
  const orig = d.original || d.name || '';
  const ext = (orig.match(/\.([a-z0-9]{2,4})$/i) || [null, d.kind === 'image' ? 'jpg' : 'pdf'])[1].toLowerCase();
  const type = (DOC_STYLE[d.type] || DOC_STYLE.Autres).singular;
  const org = nameSafe(docOrg(d)).slice(0, 40);
  let detail = nameSafe(String(d.rawLabel !== undefined ? d.rawLabel : (d.label || '')).replace(/\.[a-z0-9]{2,4}$/i, '').replace(TYPE_WORDS, ''));
  if (org && detail.toLowerCase().includes(org.toLowerCase())) detail = nameSafe(detail.replace(new RegExp(org.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'ig'), ''));
  if (detail.length > 48) detail = `${detail.slice(0, 48).replace(/\s+\S*$/, '')}…`.replace('…', '');
  if (!detail && d.number) detail = `n ${nameSafe(d.number)}`;
  const amount = showAmount(d) ? `${d.amount.toLocaleString('fr-FR', { minimumFractionDigits: d.amount % 1 ? 2 : 0, maximumFractionDigits: 2 }).replace(/\s/g, '')} ${d.currency || 'EUR'}` : '';
  const head = [d.date, type, org].filter(Boolean).join(' ');
  const base = [head, detail, amount].filter(Boolean).join(' - ');
  return base ? `${base}.${ext}` : orig;
}
function renameDocs() {
  DOCUMENTS.forEach((d) => { if (!d.original) d.original = d.name; d.name = smartName(d); });
  assignFolders();
}

/* ---------- Dossiers par société ---------- */
const LEGAL_WORDS = /\b(sas|sasu|sa|sarl|eurl|sci|snc|gmbh|ltd|limited|inc|llc|plc|bv|srl|spa|ag|co|company|corp|corporation|groupe?|holding|france|europe|ireland|international|services?|service client|entreprises?|pro|particuliers?|agence|cabinet|societe|ste|the|le|la|les)\b/g;
const looksDomain = (t) => /^[\w-]+(\.[\w-]+)+$/.test(String(t || '').trim()) || String(t || '').includes('@');
function folderRaw(d) {
  if (d.supplier && !looksDomain(d.supplier)) return d.supplier.trim();
  const c = contactById(d.contactId);
  if (!c) return 'Divers';
  if (c.org && !looksDomain(c.org) && !/^(gmail|outlook|hotmail|yahoo|orange|free|sfr|laposte|icloud)\b/i.test(c.org)) return c.org.trim();
  if (c.name && !c.name.includes('@')) return c.name.trim();
  return docOrg(d) || 'Divers';
}
const folderKeyOf = (name) => { const n = norm(name).replace(/[.,&'’()/-]/g, ' '); return n.replace(LEGAL_WORDS, ' ').replace(/\s+/g, ' ').trim() || n.replace(/\s+/g, ' ').trim(); };
let FOLDER_LIST = [];
function assignFolders() {
  const raws = DOCUMENTS.map((d) => ({ d, raw: folderRaw(d) }));
  const keys = [...new Set(raws.map((x) => folderKeyOf(x.raw)))].sort((a, b) => a.length - b.length);
  const canon = {};
  keys.forEach((k) => { const parent = keys.find((p) => p !== k && p.length >= 3 && k.startsWith(`${p} `)); canon[k] = parent ? canon[parent] || parent : k; });
  const names = {};
  raws.forEach(({ d, raw }) => { const k = canon[folderKeyOf(raw)]; d.folderKey = k; (names[k] = names[k] || []).push(raw); });
  const display = {};
  Object.entries(names).forEach(([k, l]) => {
    const freq = {}; l.forEach((n) => { freq[n] = (freq[n] || 0) + 1; });
    display[k] = Object.keys(freq).sort((a, b) => freq[b] - freq[a] || a.length - b.length)[0];
  });
  DOCUMENTS.forEach((d) => { d.folder = display[d.folderKey]; });
  FOLDER_LIST = Object.keys(display).map((k) => ({ key: k, name: display[k] }));
}
// Dossier cité dans une question (« factures EDF », « documents de la banque populaire »)
function folderInQuery(q) {
  const words = q.split(/[^a-z0-9]+/).filter((w) => w.length > 1);
  let best = null;
  FOLDER_LIST.forEach((f) => {
    const fw = f.key.split(' ').filter((w) => w.length > 1);
    const nameW = norm(f.name).split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !STOP.has(w));
    const hit = fw.length && fw.every((w) => words.includes(w)) ? fw.length + 1 : nameW.filter((w) => words.includes(w)).length;
    if (hit && (!best || hit > best.hit)) best = { ...f, hit };
  });
  return best;
}
// Texte de recherche d'un document (tout ce qu'on peut chercher), calculé une fois
const DOC_HAY = new WeakMap();
function docHay(d) {
  const key = `${d.name}|${d.folder}|${d.amount}`;
  const h = DOC_HAY.get(d); if (h && h.key === key) return h.v;
  const c = contactById(d.contactId) || { name: '', org: '', email: '' };
  const amt = showAmount(d) ? `${d.amount} ${String(d.amount).replace('.', ',')} ${d.amount.toFixed(2)} ${d.amount.toFixed(2).replace('.', ',')} ${eur(d.amount)}` : '';
  const v = norm([d.name, d.original, d.label, d.aiSummary, d.folder, d.supplier, d.number, DOC_STYLE[d.type].singular, d.type, c.name, c.org, c.email, amt,
    fmtDate(d.date, { day: 'numeric', month: 'long', year: 'numeric' }), d.date, ...(d.lines || []).map((l) => l.join(' '))].filter(Boolean).join(' '));
  DOC_HAY.set(d, { key, v });
  return v;
}
// Tous les mots de la recherche doivent se retrouver (accents ignorés, pluriels et débuts de mots acceptés)
function docMatches(d, q) {
  if (!q) return true;
  const hay = docHay(d);
  if (hay.includes(q)) return true;
  const words = q.split(/\s+/).map((w) => w.replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '')).filter((w) => w && !STOP.has(w) && (w.length > 1 || /\d/.test(w)));
  return words.length > 0 && words.every((w) => hay.includes(w) || (w.length > 4 && hay.includes(w.replace(/s$/, ''))) || (w.length > 6 && hay.includes(w.slice(0, 6))));
}

/* ---------- Thème clair / sombre ---------- */
const THEME_KEY = 'clarimail-theme';
const readTheme = () => { try { return localStorage.getItem(THEME_KEY) || 'auto'; } catch (e) { return 'auto'; } };
const systemDark = () => typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
const applyTheme = (t) => { document.documentElement.classList.toggle('dark', t === 'dark' || (t === 'auto' && systemDark())); };
const THEMES = { light: { label: 'Thème clair', icon: Sun, next: 'dark' }, dark: { label: 'Thème sombre', icon: Moon, next: 'auto' }, auto: { label: 'Thème auto', icon: Monitor, next: 'light' } };

/* ---------- Téléchargements ---------- */
const isFramed = () => { try { return window.self !== window.top; } catch (e) { return true; } };
async function saveFile(name, data, type) {
  if (!isFramed()) {
    const url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type }));
    const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return true;
  }
  const dl = window.claude && typeof window.claude.use === 'function' ? await window.claude.use('downloads') : null;
  if (!dl) return false;
  try { await dl.save({ filename: name, data: typeof data === 'string' ? data : await data.text() }); return true; }
  catch (e) { if (e && e.code === 'declined') return true; return false; }
}
// Petit PDF d'une page (démo : les pièces jointes fictives n'existent pas vraiment)
function tinyPdf(lines) {
  const esc = (t) => String(t).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\x20-\x7e]/g, ' ').replace(/([()\\])/g, '\\$1');
  const body = ['BT', '/F1 12 Tf', '50 780 Td', '16 TL', ...lines.map((l) => `(${esc(l)}) '`), 'ET'].join('\n');
  const objs = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>', `<< /Length ${body.length} >>\nstream\n${body}\nendstream`];
  let out = '%PDF-1.4\n'; const offs = [];
  objs.forEach((o, i) => { offs.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const x = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offs.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`;
  return out;
}
// Télécharge une pièce jointe ; renvoie un message à afficher
async function downloadDoc(d) {
  if (d.live) {
    if (!fileDownloadGetter) return { ok: false, text: 'Connectez-vous pour télécharger.' };
    try {
      if (!d.storagePath) {
        try { await ensureStored(d); }
        catch (e) { fetchFailed.set(d.id, (e && e.message) || String(e)); return { ok: false, text: `« ${d.name} » n’a pas pu être récupéré dans Gmail : ${(e && e.message) || e}` }; }
      }
      const url = await fileDownloadGetter(d.storagePath, d.name);
      try {
        const r = await fetch(url);
        if (!r.ok) throw new Error(`code ${r.status}`);
        if (await saveFile(d.name, await r.blob())) return { ok: true, text: `« ${d.name} » téléchargé` };
      } catch (e) { /* on passe par un onglet */ }
      window.open(url, '_blank', 'noopener');
      return { ok: true, text: `Téléchargement de « ${d.name} »` };
    } catch (e) { return { ok: false, text: `Téléchargement impossible : ${(e && e.message) || e}` }; }
  }
  const c = contactById(d.contactId) || { name: '' };
  const pdf = tinyPdf([`${DOC_STYLE[d.type].singular} - ${d.label}`, `De : ${c.name}`, `Date : ${fmtDate(d.date)}`, ...d.lines.map(([l, v]) => `${l} : ${typeof v === 'number' ? eur(v) : v}`), showAmount(d) ? `Total TTC : ${eur(d.amount)}` : '', '', 'Document fictif - demonstration Clarimail']);
  const name = d.kind === 'pdf' ? d.name : `${d.name.replace(/\.[^.]+$/, '')}.pdf`;
  return (await saveFile(name, new Blob([pdf], { type: 'application/pdf' }), 'application/pdf'))
    ? { ok: true, text: `« ${name} » téléchargé` } : { ok: false, text: 'Téléchargement indisponible dans cette page' };
}

/* ---------- Réponses ---------- */
const firstName = (n) => String(n || '').trim().split(/\s+/)[0] || '';
const composeUrl = (c, subject, body) => (c.source === 'outlook'
  ? `https://outlook.office.com/mail/deeplink/compose?to=${encodeURIComponent(c.email)}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  : `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(c.email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
const reSubject = (s) => (/^(re|tr|fwd?)\s*:/i.test(s || '') ? s : `Re: ${s || ''}`.trim());
// Proposition locale pour le mode démo (sans IA)
function demoProposal(c, m, consigne) {
  const hello = /^(service|ne-?pas|no-?reply|notification)/i.test(c.email) || !c.name || c.name.includes('@') ? 'Bonjour,' : `Bonjour ${firstName(c.name)},`;
  const files = (m.attachments || []).map(docById).filter(Boolean);
  const parts = [hello, ''];
  parts.push(files.length ? `Merci pour votre message et pour ${files.length > 1 ? 'les documents joints' : `le document joint (${files[0].name})`}, que j’ai bien reçu${files.length > 1 ? 's' : ''}.` : 'Merci pour votre message.');
  if (consigne) parts.push(`${consigne.charAt(0).toUpperCase()}${consigne.slice(1)}${/[.!?]$/.test(consigne) ? '' : '.'}`);
  else if (/\?/.test(m.text)) parts.push('Pour répondre à votre question : [à compléter].');
  else parts.push('Je reviens vers vous rapidement si besoin.');
  parts.push('', 'Bien cordialement,', firstName(ME.name));
  return parts.join('\n');
}

function DocSheet({ d }) {
  const c = contactById(d.contactId) || { name: '', email: '' };
  const val = (v) => (typeof v === 'number' ? eur(v) : v);
  if (d.ticket) {
    return (
      <div className="mx-auto max-w-sm overflow-hidden rounded-xl bg-white shadow-sm">
        <div className="bg-teal-700 px-5 py-3 text-white">
          <div className="text-xs uppercase tracking-wide text-teal-100">E-billet</div>
          <div className="text-lg font-semibold">Paris Gare de Lyon → Lyon Part-Dieu</div>
        </div>
        <div className="flex items-center gap-4 p-5">
          <QrCode />
          <div className="space-y-1 text-sm text-zinc-700">
            <div><b>{ME.name}</b></div><div>Sam. 12 déc. · 08:04 → 10:00</div><div>Voiture 14 · Place 52</div><div className="text-zinc-500">Retour lun. 14 déc. · 18:30</div>
          </div>
        </div>
        <div className="flex justify-between border-t border-dashed border-zinc-300 px-5 py-3 text-sm"><span className="text-zinc-500">Total payé</span><b className="tabular-nums">{eur(d.amount)}</b></div>
      </div>
    );
  }
  return (
    <div className="rounded-md bg-white p-6 text-zinc-800 shadow-sm sm:p-8">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0"><div className="truncate text-lg font-bold text-zinc-900">{c.name}</div><div className="truncate text-xs text-zinc-500">{c.email}</div></div>
        <div className="shrink-0 text-right"><div className="text-xs uppercase tracking-wide text-zinc-500">{DOC_STYLE[d.type].singular}</div>{(d.number || d.ticket === undefined) && <div className="text-sm font-medium">N° {d.number || `${d.id.slice(0, 8).toUpperCase()}`}</div>}<div className="text-xs text-zinc-500">{fmtDate(d.date)}</div></div>
      </div>
      <div className="mt-5 text-xs text-zinc-500">Destinataire : {ME.name}{myAddress(c) ? ` — ${myAddress(c)}` : ''}</div>
      <div className="mt-4 text-sm font-semibold">{d.label}</div>
      <table className="mt-3 w-full text-sm"><tbody>
        {d.lines.map(([l, v]) => <tr key={l} className="border-b border-zinc-100"><td className="py-2">{l}</td><td className="py-2 text-right tabular-nums">{val(v)}</td></tr>)}
      </tbody></table>
      {showAmount(d) && <div className="mt-4 flex justify-end"><div className="rounded-md bg-zinc-50 px-4 py-2 text-right"><div className="text-xs text-zinc-500">Total TTC</div><div className="text-lg font-bold tabular-nums text-zinc-900">{eur(d.amount)}</div></div></div>}
      <div className="mt-8 border-t border-zinc-100 pt-2 text-xs text-zinc-400">{d.live ? 'Fiche reconstituée à partir des informations extraites par l’IA : le fichier lui-même n’a pas été enregistré.' : 'Document fictif — aperçu généré pour la démonstration.'}</div>
    </div>
  );
}

function DocViewer({ d, fill }) {
  const [st, setSt] = useState({ url: null, err: null, loading: false });
  useEffect(() => {
    let alive = true;
    if (!fileUrlGetter || (!d.storagePath && (!fileFetcher || fetchFailed.has(d.id)))) { setSt({ url: null, err: d.storagePath ? null : fetchFailed.get(d.id) || null, loading: false, gmail: false }); return undefined; }
    setSt({ url: null, err: null, loading: true, gmail: !d.storagePath });
    ensureStored(d).then((path) => fileUrlGetter(path))
      .then((url) => { if (alive) setSt({ url, err: null, loading: false }); })
      .catch((e) => { if (!d.storagePath) fetchFailed.set(d.id, (e && e.message) || String(e)); if (alive) setSt({ url: null, err: (e && e.message) || String(e), loading: false }); });
    return () => { alive = false; };
  }, [d.id, d.storagePath]);

  if (st.loading) {
    return <div className="grid h-full min-h-[200px] place-items-center text-sm text-zinc-500"><span className="inline-flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" />{st.gmail ? 'Récupération du fichier dans Gmail…' : 'Chargement du fichier…'}</span></div>;
  }
  if (st.url) {
    return (
      <div className={`flex flex-col gap-2 ${fill ? 'h-full' : ''}`}>
        <a href={st.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 self-end text-xs font-medium text-blue-600 hover:underline"><ExternalLink className="h-3 w-3" />Ouvrir le fichier dans un nouvel onglet</a>
        {d.kind === 'image'
          ? <img src={st.url} alt={`Pièce jointe ${d.name}`} className="mx-auto max-w-full rounded-md bg-white object-contain shadow-sm" />
          : <iframe title={`Aperçu de ${d.name}`} src={st.url} className={`w-full rounded-md border border-zinc-200 bg-white ${fill ? 'min-h-0 flex-1' : ''}`} style={fill ? undefined : { height: 560 }} />}
      </div>
    );
  }
  return (
    <div className="space-y-3">
      {d.live && !d.storagePath && !fileFetcher && openN8nPrompt && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg bg-blue-50 p-2.5 text-xs text-zinc-700">
          <Download className="h-3.5 w-3.5 shrink-0 text-blue-600" /><span className="min-w-0 flex-1">Le vrai fichier est encore dans Gmail. Connectez votre service Clarimail pour l’afficher et le télécharger.</span>
          <button onClick={() => openN8nPrompt()} className="rounded-md bg-blue-600 px-2.5 py-1 font-medium text-white hover:bg-blue-700">Connecter le service</button>
        </div>
      )}
      {st.err && <p className="flex gap-2 rounded-lg bg-amber-50 p-2.5 text-xs text-amber-800"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />Le vrai fichier n’a pas pu être affiché ({st.err}). Voici les informations extraites par l’IA.</p>}
      <DocSheet d={d} />
    </div>
  );
}

function AiStrip({ d }) {
  return (
    <div className="flex items-start gap-2 border-b border-blue-100 bg-blue-50 px-4 py-2.5 text-sm text-zinc-700">
      <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" />
      <span><b className="font-semibold">Extrait par l’IA :</b> {[DOC_STYLE[d.type].singular.toLowerCase(), d.aiSummary, showAmount(d) ? `${eur(d.amount)} TTC` : ''].filter(Boolean).join(' · ')}</span>
    </div>
  );
}

function PreviewModal({ d, onClose, onOpenThread, onDownload }) {
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  const c = contactById(d.contactId) || { name: '' };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40 p-3" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={`Aperçu de ${d.name}`} className="flex max-h-full w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-zinc-200 px-4 py-3">
          <DocTile d={d} size="h-9 w-9" />
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold text-zinc-900">{d.name}</div>
            <div className="text-xs text-zinc-500">{c.name} · reçu le {fmtDate(d.date)}</div>
          </div>
          <button onClick={onClose} className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100" aria-label="Fermer"><X className="h-5 w-5" /></button>
        </div>
        <AiStrip d={d} />
        <div className="overflow-y-auto bg-zinc-100 p-4 sm:p-6"><DocViewer d={d} /></div>
        <div className="flex justify-end gap-2 border-t border-zinc-200 px-4 py-3">
          <button onClick={onClose} className="h-9 rounded-lg px-3 text-sm font-medium text-zinc-600 hover:bg-zinc-100">Fermer</button>
          <button onClick={() => onDownload([d.id])} className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-zinc-800 ring-1 ring-zinc-200 hover:bg-zinc-50"><Download className="h-4 w-4" />Télécharger</button>
          <button onClick={() => onOpenThread(d)} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-zinc-900 px-3.5 text-sm font-medium text-white hover:bg-zinc-800"><MessageSquare className="h-4 w-4" />Voir la discussion</button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Panneau de droite : pièces jointes du mail sélectionné ---------- */
function AttachmentPanel({ ids, current, onPick, onClose, onExpand, onDownload, overlay }) {
  const docs = ids.map(docById).filter(Boolean);
  const d = docById(current) || docs[0];
  if (!d) return null;
  const c = contactById(d.contactId) || { name: '' };
  return (
    <aside aria-label="Aperçu de la pièce jointe" className={`flex h-full w-full flex-col bg-white ${overlay ? '' : 'border-l border-zinc-200'}`}>
      <div className="flex items-center gap-3 border-b border-zinc-200 px-4 py-3">
        <DocTile d={d} size="h-8 w-8" />
        <div className="min-w-0 flex-1 leading-tight">
          <div className="truncate text-sm font-semibold text-zinc-900" title={d.name}>{d.name}</div>
          <div className="truncate text-xs text-zinc-500" title={d.original ? `Fichier d’origine : ${d.original}` : undefined}>{c.name} · {fmtDate(d.date, { day: 'numeric', month: 'short', year: 'numeric' })}{d.original && d.original !== d.name ? ` · reçu sous « ${d.original} »` : ''}</div>
        </div>
        <button onClick={() => onDownload([d.id])} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-zinc-700 ring-1 ring-zinc-200 hover:bg-zinc-100" title={`Télécharger ${d.name}`}><Download className="h-3.5 w-3.5" />Télécharger</button>
        <button onClick={() => onExpand(d.id)} className="rounded-md px-2 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900">Agrandir</button>
        <button onClick={onClose} className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100" aria-label="Fermer l’aperçu"><X className="h-4 w-4" /></button>
      </div>
      {docs.length > 1 && (
        <div className="flex gap-1.5 overflow-x-auto border-b border-zinc-100 px-4 py-2" role="tablist" aria-label="Pièces jointes du mail">
          {docs.map((x) => (
            <button key={x.id} role="tab" aria-selected={x.id === d.id} onClick={() => onPick(x.id)} className={`inline-flex max-w-[200px] shrink-0 items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium ${x.id === d.id ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'}`}>
              <Paperclip className="h-3 w-3 shrink-0" /><span className="truncate">{x.name}</span>
            </button>
          ))}
        </div>
      )}
      <AiStrip d={d} />
      <div className="min-h-0 flex-1 overflow-y-auto bg-zinc-100 p-3"><DocViewer d={d} fill /></div>
    </aside>
  );
}

/* ---------- Pièces jointes à envoyer (depuis le PC ou le téléphone) ---------- */
const MAX_PJ = 20 * 1024 * 1024;
const tailleLisible = (n) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} Ko` : `${(n / 1024 / 1024).toFixed(1).replace('.', ',')} Mo`);
const lireBase64 = (f) => new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = () => ko(new Error(`lecture impossible de ${f.name}`)); r.readAsDataURL(f); });
const preparerPieces = async (files) => Promise.all(files.map(async (f) => ({ nom: f.name, type: f.type || 'application/octet-stream', data: await lireBase64(f) })));

/* ---------- Transferts de gros fichiers (Google Drive, lien valable 7 jours) ---------- */
let TRANSFER_CALL = null; // fixé par App : appel du service Clarimail, ou null en démo
const TR_DIRECT = 8 * 1024 * 1024; // morceaux envoyés directement à Drive (multiple de 256 Ko)
const TR_RELAIS = 4 * 1024 * 1024; // morceaux relayés par le service si le navigateur ne peut pas joindre Drive
const TR_PHOTOS_KEY = 'clarimail-transfert-alleger';
const trSleep = (ms) => new Promise((res) => setTimeout(res, ms));
const trOnline = () => (navigator.onLine === false ? new Promise((res) => window.addEventListener('online', res, { once: true })) : Promise.resolve());
const trB64 = (blob) => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1] || ''); fr.onerror = () => rej(fr.error); fr.readAsDataURL(blob); });
function trPut(url, blob, range, onProg, signal) {
  return new Promise((res, rej) => {
    const x = new XMLHttpRequest();
    x.open('PUT', url);
    x.setRequestHeader('Content-Range', range);
    x.upload.onprogress = (e) => onProg(e.loaded);
    x.onload = () => res({ status: x.status, range: x.getResponseHeader('Range'), body: x.responseText });
    x.onerror = () => rej(new Error('réseau'));
    x.ontimeout = () => rej(new Error('délai dépassé'));
    if (signal) signal.addEventListener('abort', () => { x.abort(); rej(new DOMException('annulé', 'AbortError')); }, { once: true });
    x.send(blob);
  });
}
// Photo allégée (2 560 px max, JPEG 85 %) si c'est vraiment plus léger ; sinon le fichier d'origine
async function trAlleger(file) {
  if (!/^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type) || file.size < 1.5e6 || typeof createImageBitmap !== 'function') return file;
  try {
    const img = await createImageBitmap(file);
    const k = Math.min(1, 2560 / Math.max(img.width, img.height));
    const cv = document.createElement('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
    cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
    const blob = await new Promise((res) => cv.toBlob(res, 'image/jpeg', 0.85));
    if (!blob || blob.size >= file.size * 0.9) return file;
    return new File([blob], file.name.replace(/\.(png|webp|heic|heif)$/i, '.jpg'), { type: 'image/jpeg' });
  } catch (e) { return file; }
}
// Envoi reprenable : direct vers Drive quand le navigateur le peut, sinon relayé par le service ; reprend après une coupure réseau
async function trEnvoyer(file, call, onProg, signal, onSession) {
  const total = file.size;
  const d = await call({ action: 'transfert_debut', nom: file.name, type: file.type || 'application/octet-stream', taille: total, origine: location.origin });
  onSession(d.session);
  let direct = Boolean(d.direct); let off = 0; let tries = 0; let id = null; let firstTry = true;
  while (!id) {
    if (signal.aborted) throw new DOMException('annulé', 'AbortError');
    try {
      if (direct) {
        const end = Math.min(off + TR_DIRECT, total);
        const rr = await trPut(d.session, file.slice(off, end), `bytes ${off}-${end - 1}/${total}`, (n) => onProg(off + n), signal);
        if (rr.status === 200 || rr.status === 201) id = JSON.parse(rr.body || '{}').id;
        else if (rr.status === 308) { const m = /-(\d+)$/.exec(rr.range || ''); off = m ? Number(m[1]) + 1 : end; }
        else if (rr.status === 404 || rr.status === 410) throw Object.assign(new Error('session expirée : recommencez l’envoi'), { fatal: true });
        else throw new Error(`Drive a répondu ${rr.status}`);
      } else {
        const end = Math.min(off + TR_RELAIS, total);
        const j = await call({ action: 'transfert_morceau', session: d.session, total, debut: off, data: await trB64(file.slice(off, end)) });
        if (j.fini) id = j.id; else off = j.suite || end;
      }
      onProg(off); tries = 0; firstTry = false;
    } catch (e) {
      if (e.name === 'AbortError' || e.fatal) throw e;
      if (direct && firstTry) { direct = false; firstTry = false; continue; } // accès direct refusé : on passe par le service
      tries += 1;
      if (tries > 8) throw new Error('connexion perdue trop longtemps : touchez « Réessayer »');
      await trOnline(); await trSleep(Math.min(30000, 1000 * 2 ** (tries - 1)));
      try { const j = await call({ action: 'transfert_morceau', session: d.session, total }); if (j.fini) id = j.id; else off = j.suite || 0; onProg(off); } catch (x) { /* nouvelle tentative au tour suivant */ }
    }
  }
  return call({ action: 'transfert_fin', id });
}
const trTaille = (n) => (n >= 1e9 ? `${(n / 1e9).toFixed(1).replace('.', ',')} Go` : n >= 1e6 ? `${(n / 1e6).toFixed(n >= 1e8 ? 0 : 1).replace('.', ',')} Mo` : `${Math.max(1, Math.round(n / 1e3))} Ko`);
const trDuree = (sec) => (sec < 60 ? `${Math.max(1, Math.round(sec))} s` : sec < 3600 ? `${Math.round(sec / 60)} min` : `${Math.floor(sec / 3600)} h ${Math.round((sec % 3600) / 60)} min`);
const trBloc = (links) => {
  if (!links || !links.length) return '';
  const exp = fmtDate(links.map((t) => t.expire).filter(Boolean).sort()[0] || new Date(Date.now() + 7 * 864e5).toISOString(), { day: 'numeric', month: 'long' });
  return `\n\n📦 Fichiers à télécharger (disponibles jusqu'au ${exp}) :\n${links.map((t) => `• ${t.nom} (${trTaille(t.taille)}) : ${t.lien}`).join('\n')}`;
};

function useTransfers() {
  const [items, setItems] = useState([]);
  const ctl = useRef({});
  const [alleger, setAllegerState] = useState(() => { try { return localStorage.getItem(TR_PHOTOS_KEY) !== '0'; } catch (e) { return true; } });
  const setAlleger = (v) => { setAllegerState(v); try { localStorage.setItem(TR_PHOTOS_KEY, v ? '1' : '0'); } catch (e) { /* stockage indisponible */ } };
  const patch = (id, p) => setItems((l) => l.map((x) => (x.id === id ? { ...x, ...p } : x)));
  const run = async (it) => {
    const ac = new AbortController(); ctl.current[it.id] = { ac, session: null };
    patch(it.id, { statut: 'envoi', err: '', fait: 0, debut: Date.now() });
    try {
      const file = it.alleger ? await trAlleger(it.file) : it.file;
      if (file !== it.file) patch(it.id, { nom: file.name, taille: file.size });
      let res;
      if (!TRANSFER_CALL) { // démo : envoi simulé
        for (let k = 1; k <= 20; k += 1) { if (ac.signal.aborted) throw new DOMException('annulé', 'AbortError'); await trSleep(90); patch(it.id, { fait: Math.round((file.size * k) / 20) }); }
        res = { nom: file.name, taille: file.size, lien: `https://drive.google.com/file/d/demo-${it.id}/view`, expire: new Date(Date.now() + 7 * 864e5).toISOString() };
      } else {
        let last = 0;
        res = await trEnvoyer(file, TRANSFER_CALL, (n) => { const now = Date.now(); if (now - last > 200 || n >= file.size) { last = now; patch(it.id, { fait: n }); } }, ac.signal, (sess) => { ctl.current[it.id].session = sess; });
      }
      patch(it.id, { statut: 'pret', fait: res.taille || file.size, taille: res.taille || file.size, lien: res.lien, expire: res.expire, driveId: (String(res.lien).match(/\/d\/([^/]+)/) || [])[1] });
    } catch (e) {
      if (e.name === 'AbortError') return;
      patch(it.id, { statut: 'erreur', err: (e && e.message) || String(e) });
    }
  };
  const add = (files) => {
    const now = Date.now();
    const nouveaux = [...files].map((f, i) => ({ id: `t${now}-${i}`, file: f, nom: f.name, taille: f.size, statut: 'attente', fait: 0, alleger }));
    setItems((l) => [...l, ...nouveaux]);
    const queue = [...nouveaux]; // deux fichiers à la fois
    const worker = async () => { while (queue.length) { await run(queue.shift()); } };
    worker(); if (queue.length) worker();
  };
  const remove = (id) => {
    const c = ctl.current[id]; const it = items.find((x) => x.id === id);
    if (c) c.ac.abort();
    if (TRANSFER_CALL && ((c && c.session) || (it && it.driveId))) TRANSFER_CALL({ action: 'transfert_annuler', session: (c && c.session) || '', id: (it && it.driveId) || '' }).catch(() => {});
    setItems((l) => l.filter((x) => x.id !== id));
  };
  const retry = (id) => { const it = items.find((x) => x.id === id); if (it) run(it); };
  useEffect(() => () => Object.values(ctl.current).forEach((c) => c.ac.abort()), []);
  const links = items.filter((x) => x.statut === 'pret').map((x) => ({ nom: x.nom, taille: x.taille, lien: x.lien, expire: x.expire }));
  const busy = items.some((x) => x.statut === 'envoi' || x.statut === 'attente');
  const failed = items.some((x) => x.statut === 'erreur');
  const total = items.reduce((t, x) => t + x.taille, 0); const fait = items.reduce((t, x) => t + Math.min(x.fait, x.taille), 0);
  return { items, add, remove, retry, links, busy, failed, pct: total ? Math.round((fait / total) * 100) : 0, alleger, setAlleger };
}

function TransferList({ tr }) {
  if (!tr.items.length) return null;
  return (
    <div className="mt-2 space-y-1.5" aria-live="polite">
      {tr.items.map((x) => {
        const pct = x.taille ? Math.min(100, Math.round((x.fait / x.taille) * 100)) : 0;
        const sec = (Date.now() - (x.debut || Date.now())) / 1000;
        const vitesse = sec > 1 ? x.fait / sec : 0;
        const reste = vitesse ? (x.taille - x.fait) / vitesse : 0;
        return (
          <div key={x.id} className={`rounded-lg border px-2.5 py-2 ${x.statut === 'erreur' ? 'border-red-200 bg-red-50' : x.statut === 'pret' ? 'border-emerald-200 bg-emerald-50' : 'border-zinc-200 bg-white'}`}>
            <div className="flex items-center gap-2 text-xs">
              <Package className={`h-4 w-4 shrink-0 ${x.statut === 'pret' ? 'text-emerald-600' : x.statut === 'erreur' ? 'text-red-600' : 'text-blue-600'}`} />
              <span className="min-w-0 flex-1 truncate font-medium text-zinc-800" title={x.nom}>{x.nom}</span>
              <span className="shrink-0 tabular-nums text-zinc-500">{trTaille(x.taille)}</span>
              {x.statut === 'erreur' && <button type="button" onClick={() => tr.retry(x.id)} className="inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 font-semibold text-red-700 hover:bg-red-100"><RotateCw className="h-3.5 w-3.5" />Réessayer</button>}
              <button type="button" onClick={() => tr.remove(x.id)} aria-label={`Retirer ${x.nom}`} className="shrink-0 rounded p-0.5 text-zinc-500 hover:bg-zinc-200 hover:text-zinc-900"><X className="h-3.5 w-3.5" /></button>
            </div>
            {x.statut !== 'pret' && x.statut !== 'erreur' && (
              <>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-zinc-200" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={`Envoi de ${x.nom}`}>
                  <div className="h-full rounded-full bg-blue-600 transition-[width] duration-200" style={{ width: `${pct}%` }} />
                </div>
                <div className="mt-1 flex justify-between text-[11px] tabular-nums text-zinc-500">
                  <span>{x.statut === 'attente' ? 'En attente…' : `${pct} %${vitesse ? ` · ${trTaille(vitesse)}/s` : ''}`}</span>
                  {reste > 0 && pct < 100 && <span>encore {trDuree(reste)}</span>}
                </div>
              </>
            )}
            {x.statut === 'pret' && <div className="mt-0.5 text-[11px] text-emerald-700">✓ Prêt · le lien sera ajouté au mail · valable jusqu’au {fmtDate(x.expire, { day: 'numeric', month: 'long' })}</div>}
            {x.statut === 'erreur' && <div className="mt-0.5 text-[11px] text-red-700">Échec : {x.err}</div>}
          </div>
        );
      })}
    </div>
  );
}

function AttachPicker({ files, setFiles, onError, disabled, tr }) {
  const ref = useRef(null);
  const bigRef = useRef(null);
  const total = files.reduce((t, f) => t + f.size, 0);
  const add = (list) => {
    const next = [...files]; const gros = [];
    for (const f of list) {
      if (next.length >= 10) { onError('10 pièces jointes au maximum.'); break; }
      if (next.reduce((t, x) => t + x.size, 0) + f.size > MAX_PJ) { if (tr) gros.push(f); else onError(`« ${f.name} » dépasse la limite de 20 Mo au total (limite de Gmail).`); continue; }
      if (!next.some((x) => x.name === f.name && x.size === f.size)) next.push(f);
    }
    setFiles(next);
    if (gros.length) tr.add(gros); // trop lourd pour Gmail : envoyé par lien
  };
  const [over, setOver] = useState(false);
  return (
    <div onDragOver={(e) => { if (!disabled) { e.preventDefault(); setOver(true); } }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); if (!disabled && e.dataTransfer.files.length) add([...e.dataTransfer.files]); }}
      className={`rounded-lg ${over ? 'bg-blue-50 ring-2 ring-blue-400' : ''}`}>
    <div className="flex flex-wrap items-center gap-1.5">
      <input ref={ref} type="file" multiple className="hidden" onChange={(e) => { add([...e.target.files]); e.target.value = ''; }} />
      {tr && <input ref={bigRef} type="file" multiple className="hidden" onChange={(e) => { tr.add([...e.target.files]); e.target.value = ''; }} />}
      <button type="button" disabled={disabled} onClick={() => ref.current && ref.current.click()} className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-zinc-700 ring-1 ring-zinc-200 hover:bg-zinc-100 disabled:opacity-50"><Paperclip className="h-4 w-4" />Joindre un fichier</button>
      {files.map((f, i) => (
        <span key={`${f.name}-${f.size}`} className="inline-flex max-w-full items-center gap-1 rounded-md bg-zinc-100 py-1 pl-2 pr-1 text-xs font-medium text-zinc-700">
          <span className="truncate" style={{ maxWidth: 200 }} title={f.name}>{f.name}</span><span className="shrink-0 text-zinc-500">{tailleLisible(f.size)}</span>
          <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} aria-label={`Retirer ${f.name}`} className="rounded p-0.5 text-zinc-500 hover:bg-zinc-200 hover:text-zinc-900"><X className="h-3 w-3" /></button>
        </span>
      ))}
      {tr && <button type="button" disabled={disabled} onClick={() => bigRef.current && bigRef.current.click()} title="Fichiers de toute taille, envoyés par un lien de téléchargement valable 7 jours" className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-blue-700 ring-1 ring-blue-200 hover:bg-blue-50 disabled:opacity-50"><Package className="h-4 w-4" />Gros fichier</button>}
      {files.length > 1 && <span className="text-xs text-zinc-500">{tailleLisible(total)} au total</span>}
    </div>
    {tr && <TransferList tr={tr} />}
    {tr && tr.items.length > 0 && (
      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500">
        <span>📦 Stocké dans votre Google Drive · lien valable 7 jours, puis effacé</span>
        <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={tr.alleger} onChange={(e) => tr.setAlleger(e.target.checked)} className="h-3.5 w-3.5 accent-blue-600" />Alléger les photos</label>
      </div>
    )}
    </div>
  );
}

/* ---------- Répondre à un mail (proposition de l'IA) ---------- */
function ReplyComposer({ c, m, api, onClose, onNotify, initial }) {
  const [text, setText] = useState(initial || '');
  const [consigne, setConsigne] = useState('');
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState('');
  const [n8n, setN8n] = useState('');
  const [files, setFiles] = useState([]);
  const tr = useTransfers();
  const asked = useRef(false);
  const subject = reSubject(m.subject);
  const ask = async (cons) => {
    if (api.needsN8n) return;
    setBusy(true); setErr('');
    try { setText(await api.propose(c, m, cons)); }
    catch (e) { setErr(`L’IA n’a pas pu proposer de réponse : ${(e && e.message) || e}`); }
    finally { setBusy(false); }
  };
  useEffect(() => { if (!asked.current && !api.needsN8n && !initial) { asked.current = true; ask(''); } }, [api.needsN8n]); // eslint-disable-line react-hooks/exhaustive-deps
  const send = async () => {
    if (!text.trim() || sending) return;
    if (tr.busy) { setErr('Patientez : les gros fichiers sont encore en cours d’envoi.'); return; }
    if (tr.failed) { setErr('Un gros fichier n’a pas pu être envoyé : réessayez-le ou retirez-le.'); return; }
    setSending(true); setErr('');
    try { await api.send(c, m, text.trim(), files.length ? await preparerPieces(files) : [], tr.links); onClose(); }
    catch (e) { setErr(`Envoi impossible : ${(e && e.message) || e}`); }
    finally { setSending(false); }
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); onNotify('Réponse copiée'); } catch (e) { onNotify('Copie impossible dans cette page'); }
  };
  const box = 'w-full rounded-lg border border-zinc-200 px-3 text-base outline-none focus:border-zinc-400 focus:ring-2 focus:ring-zinc-200 sm:text-sm';
  return (
    <section aria-label={`Répondre à ${c.name}`} className="border-t border-zinc-200 bg-zinc-50 px-4 py-3">
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center gap-2">
          <Reply className="h-4 w-4 shrink-0 text-zinc-500" />
          <div className="min-w-0 flex-1 text-sm"><span className="font-semibold text-zinc-900">Répondre à {c.name}</span><span className="text-zinc-500"> · {subject}</span></div>
          <button onClick={onClose} className="rounded-md p-1 text-zinc-500 hover:bg-zinc-200" aria-label="Fermer la réponse"><X className="h-4 w-4" /></button>
        </div>

        {api.needsN8n ? (
          <form className="mt-3 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-zinc-700" onSubmit={(e) => { e.preventDefault(); const u = serviceUrl(n8n); if (u) api.saveN8n(u); else setErr('Collez l’adresse de votre script Google (https://script.google.com/macros/s/…/exec) ou de votre n8n.'); }}>
            <p><b className="font-semibold">Une seule fois :</b> indiquez l’adresse de votre service Clarimail (script Google ou n8n).</p>
            <div className="mt-2 flex gap-2">
              <input value={n8n} onChange={(e) => setN8n(e.target.value)} placeholder="https://script.google.com/macros/s/…/exec" aria-label="Adresse du service Clarimail" className={`${box} h-9 bg-white`} />
              <button type="submit" className="h-9 shrink-0 rounded-lg bg-zinc-900 px-3 text-sm font-medium text-white hover:bg-zinc-800">Enregistrer</button>
            </div>
          </form>
        ) : (
          <div className="mt-2 flex gap-2">
            <input value={consigne} onChange={(e) => setConsigne(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); ask(consigne.trim()); } }}
              placeholder="Consigne pour l’IA (facultatif) : ex. accepte et propose mardi 10 h" aria-label="Consigne pour l’IA" className={`${box} h-9 bg-white`} />
            <button onClick={() => ask(consigne.trim())} disabled={busy} className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}<span className="hidden sm:inline">{text ? 'Nouvelle proposition' : 'Proposer'}</span>
            </button>
          </div>
        )}

        <div className="relative mt-2">
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={7} aria-label="Texte de la réponse" placeholder={busy ? '' : 'Votre réponse…'} className={`${box} resize-y bg-white py-2 leading-relaxed`} />
          {busy && <div className="absolute inset-0 grid place-items-center rounded-lg bg-white bg-opacity-80 text-sm text-zinc-600"><span className="inline-flex items-center gap-2"><Sparkles className="h-4 w-4 animate-pulse text-blue-500" />L’IA rédige une proposition…</span></div>}
        </div>
        {!api.live && text && <p className="mt-1 text-xs text-zinc-500">Mode démo : proposition préparée sans IA. Une fois connecté, c’est l’IA qui la rédige à partir de la discussion.</p>}
        {api.canAttach && <div className="mt-2"><AttachPicker files={files} setFiles={setFiles} onError={setErr} disabled={sending} tr={tr} /></div>}
        {err && <p className="mt-2 flex gap-2 rounded-lg bg-red-50 p-2.5 text-sm text-red-700"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />{err}</p>}

        <div className="mt-2 flex flex-wrap items-center gap-2">
          {api.canSend(c, m) && (
            <button onClick={send} disabled={!text.trim() || sending || busy || tr.busy} title={tr.busy ? `Envoi des gros fichiers : ${tr.pct} %` : undefined} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-zinc-900 px-3.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50">
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}Envoyer
            </button>
          )}
          <a href={composeUrl(c, subject, text)} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-zinc-700 ring-1 ring-zinc-200 hover:bg-white">
            <ExternalLink className="h-4 w-4" />Ouvrir dans {c.source === 'outlook' ? 'Outlook' : 'Gmail'}
          </a>
          <button onClick={copy} disabled={!text} className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-zinc-600 hover:bg-zinc-200 disabled:opacity-40"><Copy className="h-4 w-4" />Copier</button>
          <span className="ml-auto text-xs text-zinc-500">À : {c.email}{api.canSend(c, m) ? ' · rien ne part sans votre clic' : ''}</span>
        </div>
      </div>
    </section>
  );
}

/* ---------- Nouveau message (à n'importe quelle adresse) ---------- */
const splitAddr = (v) => String(v || '').split(/[,;\s]+/).map((x) => x.trim()).filter(Boolean);
const validAddr = (e) => /^[^@\s<>]+@[^@\s<>]+\.[a-z]{2,}$/i.test(e);
function NewMailModal({ api, initial, onClose, onNotify }) {
  const [f, setF] = useState({ a: '', cc: '', objet: '', texte: '', ...(initial || {}) });
  const [showCc, setShowCc] = useState(Boolean(initial && initial.cc));
  const [consigne, setConsigne] = useState('');
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState('');
  const [files, setFiles] = useState([]);
  const tr = useTransfers();
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const known = useMemo(() => CONTACTS.filter((c) => c.email && !c.email.includes('noreply') && !c.email.includes('no-reply')).sort((x, y) => x.name.localeCompare(y.name, 'fr')), []);
  const contact = splitAddr(f.a).length === 1 ? CONTACTS.find((c) => c.email.toLowerCase() === splitAddr(f.a)[0].toLowerCase()) : null;
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape' && !busy && !sending) onClose(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [busy, sending, onClose]);
  const check = () => {
    const all = [...splitAddr(f.a), ...splitAddr(f.cc)];
    if (!splitAddr(f.a).length) return 'Indiquez au moins un destinataire.';
    const bad = all.filter((e) => !validAddr(e));
    if (bad.length) return `Adresse invalide : ${bad.join(', ')}`;
    if (!f.objet.trim()) return 'Ajoutez un objet.';
    if (!f.texte.trim()) return 'Le message est vide.';
    return '';
  };
  const draft = async () => {
    setBusy(true); setErr('');
    try { setF((x) => ({ ...x })); const t = await api.draft({ ...f, consigne: consigne.trim(), contact }); setF((x) => ({ ...x, texte: t })); }
    catch (e) { setErr(`L’IA n’a pas pu rédiger : ${(e && e.message) || e}`); }
    finally { setBusy(false); }
  };
  const send = async () => {
    const pb = check(); if (pb) { setErr(pb); return; }
    if (tr.busy) { setErr('Patientez : les gros fichiers sont encore en cours d’envoi.'); return; }
    if (tr.failed) { setErr('Un gros fichier n’a pas pu être envoyé : réessayez-le ou retirez-le.'); return; }
    setSending(true); setErr('');
    try { await api.send({ a: splitAddr(f.a).join(', '), cc: splitAddr(f.cc).join(', '), objet: f.objet.trim(), texte: f.texte.trim(), pieces: files.length ? await preparerPieces(files) : [], transferts: tr.links }, contact); onClose(); }
    catch (e) { setErr(`Envoi impossible : ${(e && e.message) || e}`); }
    finally { setSending(false); }
  };
  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(splitAddr(f.a).join(','))}${f.cc ? `&cc=${encodeURIComponent(splitAddr(f.cc).join(','))}` : ''}&su=${encodeURIComponent(f.objet)}&body=${encodeURIComponent(f.texte)}`;
  const box = 'w-full rounded-lg border border-zinc-200 bg-white px-3 text-base outline-none focus:border-zinc-400 focus:ring-2 focus:ring-zinc-200 sm:text-sm';
  const row = 'flex items-center gap-2 border-b border-zinc-100 px-4 py-1.5';
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black bg-opacity-40 p-0 sm:items-center sm:p-3" onClick={() => { if (!busy && !sending) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby="new-title" className="flex max-h-full w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2 border-b border-zinc-200 px-4 py-3">
          <SquarePen className="h-4 w-4 text-zinc-500" />
          <h2 id="new-title" className="flex-1 text-base font-semibold text-zinc-900">Nouveau message</h2>
          <span className="hidden text-xs text-zinc-500 sm:inline">Envoyé depuis {api.from || 'votre Gmail'}</span>
          <button onClick={onClose} className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100" aria-label="Fermer"><X className="h-5 w-5" /></button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className={row}>
            <label htmlFor="nm-a" className="w-12 shrink-0 text-sm text-zinc-500">À</label>
            <input id="nm-a" list="nm-contacts" autoFocus value={f.a} onChange={set('a')} placeholder="adresse@exemple.fr (plusieurs : séparez par une virgule)" autoComplete="off" className="h-9 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-zinc-400 sm:text-sm" />
            {!showCc && <button onClick={() => setShowCc(true)} className="shrink-0 rounded-md px-2 py-1 text-xs font-medium text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900">Cc</button>}
            <datalist id="nm-contacts">{known.map((c) => <option key={c.id} value={c.email}>{c.name}</option>)}</datalist>
          </div>
          {contact && <div className="border-b border-zinc-100 bg-zinc-50 px-4 py-1 text-xs text-zinc-500">Contact connu : <b className="font-medium text-zinc-700">{contact.name}</b> · l’IA tiendra compte de vos derniers échanges</div>}
          {showCc && (
            <div className={row}>
              <label htmlFor="nm-cc" className="w-12 shrink-0 text-sm text-zinc-500">Cc</label>
              <input id="nm-cc" list="nm-contacts" value={f.cc} onChange={set('cc')} placeholder="copie (facultatif)" autoComplete="off" className="h-9 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-zinc-400 sm:text-sm" />
            </div>
          )}
          <div className={row}>
            <label htmlFor="nm-objet" className="w-12 shrink-0 text-sm text-zinc-500">Objet</label>
            <input id="nm-objet" value={f.objet} onChange={set('objet')} placeholder="Objet du message" className="h-9 min-w-0 flex-1 bg-transparent text-base font-medium outline-none placeholder:font-normal placeholder:text-zinc-400 sm:text-sm" />
          </div>
          <div className="bg-zinc-50 px-4 py-3">
            <div className="flex gap-2">
              <input value={consigne} onChange={(e) => setConsigne(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); draft(); } }}
                placeholder="Dites à l’IA ce que vous voulez écrire : ex. demander un devis pour…" aria-label="Consigne pour l’IA" className={`${box} h-9`} />
              <button onClick={draft} disabled={busy} className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}<span className="hidden sm:inline">{f.texte ? 'Améliorer' : 'Rédiger'} avec l’IA</span>
              </button>
            </div>
            <div className="relative mt-2">
              <textarea value={f.texte} onChange={set('texte')} rows={10} aria-label="Texte du message" placeholder="Votre message…" className={`${box} resize-y py-2 leading-relaxed`} />
              {busy && <div className="absolute inset-0 grid place-items-center rounded-lg bg-white bg-opacity-80 text-sm text-zinc-600"><span className="inline-flex items-center gap-2"><Sparkles className="h-4 w-4 animate-pulse text-blue-500" />L’IA rédige…</span></div>}
            </div>
            {!api.live && f.texte && <p className="mt-1 text-xs text-zinc-500">Mode démo : texte préparé sans IA et envoi simulé.</p>}
            {api.canAttach && <div className="mt-2"><AttachPicker files={files} setFiles={setFiles} onError={setErr} disabled={sending} tr={tr} /></div>}
            {err && <p className="mt-2 flex gap-2 rounded-lg bg-red-50 p-2.5 text-sm text-red-700"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />{err}</p>}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-zinc-200 px-4 py-3">
          <button onClick={send} disabled={sending || busy || tr.busy} title={tr.busy ? `Envoi des gros fichiers : ${tr.pct} %` : undefined} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50">
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}Envoyer
          </button>
          <a href={gmailUrl} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-zinc-700 ring-1 ring-zinc-200 hover:bg-zinc-50"><ExternalLink className="h-4 w-4" />Ouvrir dans Gmail</a>
          <button onClick={async () => { try { await navigator.clipboard.writeText(f.texte); onNotify('Message copié'); } catch (e) { onNotify('Copie impossible dans cette page'); } }} disabled={!f.texte} className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-zinc-600 hover:bg-zinc-100 disabled:opacity-40"><Copy className="h-4 w-4" />Copier</button>
          <span className="ml-auto text-xs text-zinc-500">Rien ne part sans votre clic sur Envoyer</span>
        </div>
      </div>
    </div>
  );
}
/* ---------- Analyse locale (repli du prototype, même structure que l'IA) ---------- */
const MOIS = 'janvier|février|fevrier|mars|avril|mai|juin|juillet|août|aout|septembre|octobre|novembre|décembre|decembre';
const DATE_RE = new RegExp(`((avant|d'ici|d’ici|au plus tard|jusqu'au|jusqu’au|le|du|pour)\\s+)?((lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)\\s+)?(\\d{1,2}(er)?\\s+(${MOIS})(\\s+\\d{4})?|\\d{1,2}/\\d{1,2}(/\\d{2,4})?)(\\s+(à|a)\\s+\\d{1,2}\\s?h(\\s?\\d{2})?)?|(avant|d'ici|d’ici)\\s+(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|demain|la fin de (la )?semaine|ce soir)(\\s+(midi|soir|matin))?|sous (quinzaine|huitaine|\\d+ jours)|(demain|ce soir|cette semaine|la semaine prochaine)`, 'gi');
const ASK_RE = /(pourriez-vous|pouvez-vous|pourrais-tu|peux-tu|merci de|je vous remercie de|veuillez|il vous appartient|nous vous saurions gré|n['’]oubliez pas|il faudrait|il faut|j['’]ai besoin|nous avons besoin|serait-il possible|je vous demande|à nous (faire parvenir|transmettre|retourner)|il me manque|il nous manque|j['’]attends|nous attendons)/i;
const PJ_RE = /(ci-joint|ci-jointe|en pièce jointe|en PJ|pièces? jointes?|joint(e|s)? au|vous trouverez|attestation|justificatif|facture|devis|contrat|RIB|relevé d'identité bancaire|bon de commande|\.pdf|\.docx?|\.xlsx?)/i;
const POLI_RE = /^(bonjour|bonsoir|madame|monsieur|cher|chère|salut|hello|bien (cordialement|à vous)|cordialement|bonne (journée|soirée)|nous vous prions|je vous prie|veuillez agréer|je reste à votre disposition|n'hésitez pas|merci d'avance|merci par avance|à bientôt|belle journée)/i;
const JARGON = [
  [/nous vous saurions gré de bien vouloir/gi, 'merci de'], [/je vous saurais gré de bien vouloir/gi, 'merci de'], [/il vous appartient de/gi, 'vous devez'],
  [/dans les meilleurs délais/gi, 'rapidement'], [/sous quinzaine/gi, 'dans les 15 jours'], [/sous huitaine/gi, 'dans les 8 jours'],
  [/à défaut de/gi, 'sans'], [/le cas échéant/gi, 'si besoin'], [/afférent(e|s)? à/gi, 'pour'], [/en amont d[eu]/gi, 'avant'],
  [/dans l['’]optique de/gi, 'pour'], [/suite à/gi, 'après'], [/procéder au règlement de/gi, 'payer'], [/faire parvenir/gi, 'envoyer'],
  [/transmettre/gi, 'envoyer'], [/solde débiteur/gi, 'somme due'], [/en cours de validité/gi, 'à jour'], [/conformément à/gi, 'selon'],
  [/par retour de courriel/gi, 'en répondant à ce mail'], [/courriel/gi, 'mail'], [/il serait souhaitable que/gi, 'il faudrait que'],
  [/je reviens vers vous concernant/gi, 'je vous écris pour'], [/délai imparti/gi, 'délai donné'], [/opter pour/gi, 'choisir'], [/échelonnement/gi, 'paiement en plusieurs fois'],
];
const SIMPLE_ACT = [[/^(pourriez|pouvez)-vous (nous |me )?/i, ''], [/^(merci de|je vous remercie de|veuillez|il vous appartient de|nous vous saurions gré de bien vouloir) (nous |me )?/i, ''], [/^(n['’]oubliez pas de)\s*/i, ''], [/^(m['’]|me |nous )/i, ''], [/\s*\?$/, '']];

function splitSentences(t) { return t.replace(/\r/g, '').split(/(?<=[.!?])\s+|\n{1,}/).map((s) => s.trim()).filter((s) => s.length > 2); }
function parseHeader(raw) {
  const m = { nom: '', email: '', objet: '', date: '' };
  const lines = raw.split('\n'); let i = 0;
  for (; i < Math.min(lines.length, 8); i += 1) {
    const l = lines[i];
    let r;
    if ((r = l.match(/^(de|from)\s*:\s*(.*)$/i))) { const e = r[2].match(/^(.*?)\s*<([^>]+)>/); m.nom = (e ? e[1] : r[2]).replace(/"/g, '').trim(); m.email = e ? e[2] : (r[2].match(/\S+@\S+/) || [''])[0]; }
    else if ((r = l.match(/^(objet|subject)\s*:\s*(.*)$/i))) m.objet = r[2].trim();
    else if ((r = l.match(/^(date|envoyé|sent)\s*:\s*(.*)$/i))) m.date = r[2].trim();
    else if ((r = l.match(/^(à|to|cc)\s*:/i))) { /* ignoré */ }
    else if (l.trim() === '' && (m.nom || m.objet)) { i += 1; break; }
    else if (!m.nom && !m.objet) break;
  }
  return { meta: m, body: lines.slice(m.nom || m.objet ? i : 0).join('\n').trim() };
}
function toAction(s) { let t = s; SIMPLE_ACT.forEach(([a, b]) => { t = t.replace(a, b); }); t = t.charAt(0).toUpperCase() + t.slice(1); return t.replace(/\s+/g, ' ').replace(/[.;,]$/, ''); }
function simplify(s) { let t = s; JARGON.forEach(([a, b]) => { t = t.replace(a, b); }); return t; }
function shortSentences(s) {
  return s.split(/,\s+(?=(et |mais |car |afin |puis |ainsi |qui |sans |si ))|;\s+/i).filter((x) => x && !/^(et|mais|car|afin|puis|ainsi|qui|sans|si) $/i.test(x)).map((x) => x.trim()).filter(Boolean)
    .map((x) => { const y = x.replace(/^(et|mais|car|puis|ainsi)\s+/i, ''); return y.charAt(0).toUpperCase() + y.slice(1).replace(/[,;]$/, ''); }).map((x) => (/[.!?:]$/.test(x) ? x : `${x}.`));
}
function analyseLocale(raw, prenom = 'Moi') {
  const { meta, body } = parseHeader(raw);
  const sents = splitSentences(body).filter((s) => !POLI_RE.test(s) && !/^[-–—_]{2,}/.test(s) && !/^\+?\d[\d\s.]{7,}$/.test(s));
  const signLines = new Set(body.split('\n').slice(-4).map((l) => l.trim()));
  const core = sents.filter((s) => !signLines.has(s) || s.length > 60);
  const demandes = []; const questions = []; const echeances = []; const pjs = []; const seen = new Set();
  core.forEach((s) => {
    const isQ = /\?$/.test(s);
    if (isQ) questions.push({ texte: s.length > 110 ? `${s.slice(0, 107)}…` : s, extrait: s.slice(0, 160) });
    if (ASK_RE.test(s) || (isQ && /(pouvez|pourriez|merci|confirmer|envoyer|transmettre|valider|disponible)/i.test(s))) demandes.push({ texte: toAction(simplify(s)).slice(0, 120), type: ASK_RE.test(s) ? 'explicite' : 'implicite', extrait: s.slice(0, 160) });
    DATE_RE.lastIndex = 0; let d;
    while ((d = DATE_RE.exec(s))) { const k = d[0].toLowerCase(); if (!seen.has(k) && k.length > 3) { seen.add(k); echeances.push({ texte: toAction(simplify(s)).slice(0, 80), date_iso: null, date_texte: d[0], extrait: d[0] }); } }
    const p = s.match(PJ_RE);
    if (p) { const statut = /(ci-joint|vous trouverez|joint(e|s)? au|en pièce jointe|en PJ)/i.test(s) ? 'jointe' : ASK_RE.test(s) || isQ ? 'attendue' : 'mentionnée'; pjs.push({ nom: toAction(simplify(s)).slice(0, 70), statut, extrait: p[0] }); }
  });
  const resume = [];
  if (core[0]) resume.push(simplify(core[0]).slice(0, 170));
  demandes.slice(0, 2).forEach((x) => { if (resume.length < 3) resume.push(`À faire : ${x.texte.charAt(0).toLowerCase()}${x.texte.slice(1)}.`); });
  if (resume.length < 3 && echeances[0]) resume.push(`Échéance repérée : ${echeances[0].date_texte}.`);
  while (resume.length < 3 && core[resume.length]) resume.push(simplify(core[resume.length]).slice(0, 170));
  const simple = core.map((s) => shortSentences(simplify(s)).join(' ')).join('\n\n');
  const nom = meta.nom || 'l’expéditeur'; const p1 = (meta.nom || '').split(/\s+/)[0];
  const salut = { cordial: `Bonjour${p1 ? ` ${p1}` : ''},`, formel: meta.nom ? 'Bonjour Madame, Monsieur,' : 'Madame, Monsieur,', concis: `Bonjour${p1 ? ` ${p1}` : ''},` };
  const fin = { cordial: `Belle journée,\n${prenom}`, formel: `Bien cordialement,\n${prenom}`, concis: prenom };
  const first = demandes[0] ? demandes[0].texte.charAt(0).toLowerCase() + demandes[0].texte.slice(1) : 'votre demande';
  const q = questions[0] ? questions[0].texte : '';
  const B = (c, f, k) => ({ cordial: `${salut.cordial}\n\n${c}\n\n${fin.cordial}`, formel: `${salut.formel}\n\n${f}\n\n${fin.formel}`, concis: `${salut.concis}\n\n${k}\n\n${fin.concis}` });
  return {
    langue: 'fr', moteur: 'local',
    meta: { expediteur: { nom: meta.nom, email: meta.email, organisation: '' }, objet: meta.objet, date: meta.date, urgence: echeances.length ? 'moyenne' : 'faible', ton_percu: '' },
    vues: { resume_3_points: resume.slice(0, 3), langage_simple: simple, actions: demandes.map((x) => ({ texte: x.texte, echeance: null })) },
    engagements: { demandes, echeances, pieces_jointes: pjs, questions },
    brouillons: {
      accuser_reception: B('Merci pour votre message. Je regarde cela et je reviens vers vous rapidement.', 'Je vous remercie pour votre message, dont je prends bonne note. Je vous apporte une réponse dans les meilleurs délais.', 'Bien reçu, merci. Je reviens vers vous vite.'),
      demander_precision: B(`Merci pour votre message. Pour bien avancer, pouvez-vous me préciser [le point à clarifier]${q ? ` concernant : « ${q} »` : ''} ?`, `Afin de donner suite à votre message, pourriez-vous me préciser [le point à clarifier] ?`, 'Pouvez-vous préciser [le point à clarifier] ?'),
      decliner: B(`Merci pour votre message. Malheureusement, je ne vais pas pouvoir ${first} [raison, si souhaitée]. Merci de votre compréhension.`, `Je vous remercie pour votre message. Je ne suis malheureusement pas en mesure de donner une suite favorable à votre demande [raison, si souhaitée].`, `Désolé, je ne pourrai pas donner suite cette fois.`),
      accepter: B(`C'est d'accord. Je m'occupe de : ${first}${echeances[0] && !first.includes(echeances[0].date_texte) ? ` (${echeances[0].date_texte})` : ''}.`, `Je vous confirme mon accord. Je ferai le nécessaire${echeances[0] ? ` ${echeances[0].date_texte}` : ' dans les délais indiqués'}.`, `D'accord, c'est noté.`),
    },
    avertissements: [`Analyse locale par règles : vérifiez les éléments repérés. ${nom !== 'l’expéditeur' ? '' : 'Expéditeur non trouvé : ajoutez une ligne « De : … » en tête.'}`.trim()],
  };
}


/* ---------- Clarté d'un mail : vues de lecture, engagements, brouillons (rien n'est enregistré) ---------- */
const CLARTE_CACHE = new Map(); // mémoire de la page uniquement
const CL_PREFS_KEY = 'clarimail-clarte-lecture';
const CL_FONTS = { std: 'inherit', atk: '"Atkinson Hyperlegible",Verdana,sans-serif', lex: 'Lexend,Verdana,sans-serif' };
const CL_GROUPS = [['demandes', 'Demandes', 'bg-amber-200', 'cl-d'], ['echeances', 'Échéances et dates', 'bg-rose-200', 'cl-e'], ['pieces_jointes', 'Pièces jointes', 'bg-cyan-200', 'cl-p'], ['questions', 'Questions à traiter', 'bg-indigo-200', 'cl-q']];
const CL_INTENTS = [['accuser_reception', 'Accuser réception'], ['demander_precision', 'Demander une précision'], ['decliner', 'Décliner poliment'], ['accepter', 'Valider / Accepter']];
const CL_TONES = [['cordial', 'Cordial'], ['formel', 'Formel'], ['concis', 'Concis']];
let clFontsLoaded = false;
const loadClFonts = () => {
  if (clFontsLoaded) return; clFontsLoaded = true;
  const l = document.createElement('link'); l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Lexend:wght@400;600&display=swap';
  document.head.appendChild(l);
};
const clRaw = (c, m) => `De : ${c.name} <${c.email}>\nObjet : ${m.subject || ''}\nDate : ${fmtDate(m.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}\n\n${m.text || ''}`;
const clDate = (iso) => { if (!iso) return ''; const [y, mo, d] = String(iso).split('-').map(Number); if (!y || !mo || !d) return String(iso); return new Date(y, mo - 1, d).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }); };
const clValid = (a) => a && a.vues && a.engagements && a.brouillons && Array.isArray(a.vues.resume_3_points);

function ClarityModal({ c, m, api, onClose, onUseDraft, onNotify }) {
  const raw = clRaw(c, m);
  const [a, setA] = useState(() => CLARTE_CACHE.get(m.id) || null);
  const [err, setErr] = useState('');
  const [view, setView] = useState('sum');
  const [hl, setHl] = useState(true);
  const [intent, setIntent] = useState('accuser_reception');
  const [tone, setTone] = useState('cordial');
  const [draft, setDraft] = useState('');
  const [flash, setFlash] = useState('');
  const [showPrefs, setShowPrefs] = useState(false);
  const [prefs, setPrefs] = useState(() => { try { return { fs: 17, lh: 1.6, ff: 'std', hc: false, ...JSON.parse(localStorage.getItem(CL_PREFS_KEY) || '{}') }; } catch (e) { return { fs: 17, lh: 1.6, ff: 'std', hc: false }; } });
  const setPref = (k, v) => setPrefs((p) => { const n = { ...p, [k]: v }; try { localStorage.setItem(CL_PREFS_KEY, JSON.stringify(n)); } catch (e) { /* stockage indisponible */ } return n; });
  useEffect(() => { if (prefs.ff !== 'std') loadClFonts(); }, [prefs.ff]);
  const run = async () => {
    setErr(''); setA(null);
    let res = null;
    try { res = await api.clarify(c, m, raw); } catch (e) { setErr(`L’IA n’a pas répondu (${(e && e.message) || e}) : analyse locale affichée à la place.`); }
    if (!clValid(res)) { res = analyseLocale(raw, (ME.name || '').split(' ')[0] || 'Moi'); res.moteur = 'local'; }
    CLARTE_CACHE.set(m.id, res); setA(res);
  };
  useEffect(() => { if (!a) run(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (a) setDraft(((a.brouillons[intent] || {})[tone]) || ''); }, [a, intent, tone]);
  useEffect(() => { const k = (e) => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClose]);

  const read = { fontSize: `${prefs.fs}px`, lineHeight: prefs.lh, fontFamily: CL_FONTS[prefs.ff], letterSpacing: prefs.ff === 'std' ? undefined : '.01em', wordSpacing: prefs.ff === 'lex' ? '.06em' : undefined };
  const hc = prefs.hc;
  // Original avec surlignage des extraits retrouvés mot pour mot (un extrait introuvable n'est jamais surligné)
  const parts = (() => {
    if (!a || !hl) return [{ t: raw }];
    const spans = [];
    CL_GROUPS.forEach(([k, , , cls]) => (a.engagements[k] || []).forEach((it, i) => { const x = it.extrait; const at = x ? raw.indexOf(x) : -1; if (at >= 0) spans.push({ a: at, b: at + x.length, cls, id: `${k}-${i}` }); }));
    spans.sort((p, q) => p.a - q.a || q.b - p.b);
    const out = []; let pos = 0; let last = null; const alias = {};
    spans.forEach((sp) => { if (sp.a < pos) { if (last) alias[sp.id] = last.id; return; } out.push({ t: raw.slice(pos, sp.a) }, { t: raw.slice(sp.a, sp.b), cls: sp.cls, id: sp.id }); pos = sp.b; last = sp; });
    out.push({ t: raw.slice(pos) }); out.alias = alias;
    return out;
  })();
  const goTo = (id) => {
    setView('orig'); setHl(true);
    setTimeout(() => {
      const el = document.getElementById(`cl-${id}`) || document.getElementById(`cl-${(parts.alias || {})[id]}`);
      if (el) { el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); setFlash(el.id); setTimeout(() => setFlash(''), 2000); }
    }, 60);
  };
  const copy = async () => { try { await navigator.clipboard.writeText(draft); onNotify('Réponse copiée'); } catch (e) { onNotify('Copie impossible : sélectionnez le texte puis Ctrl + C'); } };
  const tabs = [['orig', 'Original'], ['sum', 'Résumé en 3 points'], ['simple', 'Langage simple'], ['act', `Actions${a ? ` (${a.vues.actions.length})` : ''}`]];
  const onTabKey = (e) => {
    const i = tabs.findIndex(([k]) => k === view); let n = null;
    if (e.key === 'ArrowRight') n = (i + 1) % tabs.length; else if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
    if (n !== null) { e.preventDefault(); setView(tabs[n][0]); setTimeout(() => { const t = document.getElementById(`cl-tab-${tabs[n][0]}`); if (t) t.focus(); }, 0); }
  };
  const chip = (on) => `inline-flex h-10 items-center rounded-full border px-3.5 text-sm font-semibold ${on ? 'border-blue-600 bg-blue-600 text-white' : 'border-zinc-300 bg-white text-zinc-700 hover:border-zinc-400'}`;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black bg-opacity-40 sm:items-center sm:p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-labelledby="cl-title" onClick={(e) => e.stopPropagation()}
        className={`cl-box flex h-[94dvh] w-full max-w-6xl flex-col overflow-hidden rounded-t-2xl shadow-2xl sm:h-[90vh] sm:rounded-2xl ${hc ? 'cl-hc' : 'bg-white'}`}>
        <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-zinc-200 px-4 py-3">
          <Glasses className="h-5 w-5 shrink-0 text-blue-600" />
          <div className="min-w-0 flex-1">
            <h2 id="cl-title" className="truncate text-base font-semibold text-zinc-900">Lire clairement · {m.subject || '(sans objet)'}</h2>
            <p className="truncate text-xs text-zinc-500">{c.name} · 🔒 Analyse non enregistrée{a && a.moteur === 'local' ? ' · analyse locale par règles' : a ? ' · analyse IA' : ''}</p>
          </div>
          <button onClick={() => setShowPrefs((v) => !v)} aria-expanded={showPrefs} aria-controls="cl-prefs" className="inline-flex h-10 items-center gap-1 rounded-lg border border-zinc-300 px-2.5 text-sm font-semibold text-zinc-700 sm:hidden"><span aria-hidden="true">Aa</span><span className="sr-only">Confort de lecture</span></button>
          <button onClick={onClose} aria-label="Fermer" className="grid h-10 w-10 place-items-center rounded-lg text-zinc-500 hover:bg-zinc-100"><X className="h-5 w-5" /></button>
          <div id="cl-prefs" role="group" aria-label="Confort de lecture" className={`${showPrefs ? 'flex' : 'hidden'} w-full flex-wrap sm:flex items-center gap-x-4 gap-y-2 text-sm text-zinc-700`}>
            <label className="flex items-center gap-2">Taille<input type="range" min="14" max="26" value={prefs.fs} onChange={(e) => setPref('fs', +e.target.value)} className="w-24 accent-blue-600" /><span className="w-10 tabular-nums font-semibold">{prefs.fs} px</span></label>
            <label className="flex items-center gap-2">Interlignage<input type="range" min="1.3" max="2.2" step="0.1" value={prefs.lh} onChange={(e) => setPref('lh', Math.round(+e.target.value * 10) / 10)} className="w-24 accent-blue-600" /><span className="w-8 tabular-nums font-semibold">{String(prefs.lh).replace('.', ',')}</span></label>
            <label className="flex items-center gap-2">Police
              <select value={prefs.ff} onChange={(e) => setPref('ff', e.target.value)} className="h-9 rounded-lg border border-zinc-300 bg-white px-2 text-sm">
                <option value="std">Standard</option><option value="atk">Atkinson Hyperlegible (basse vision)</option><option value="lex">Lexend (lecture fluide, dyslexie)</option>
              </select></label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={hc} onChange={(e) => setPref('hc', e.target.checked)} className="h-5 w-5 accent-blue-600" />Contraste élevé</label>
          </div>
        </header>
        {err && <p role="alert" className="flex gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-800"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />{err}</p>}
        {!a ? (
          <div className="grid flex-1 place-items-center text-sm text-zinc-500"><span className="inline-flex items-center gap-2"><Loader2 className="h-5 w-5 animate-spin" />Analyse du mail…</span></div>
        ) : (
          <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-[minmax(0,1fr)_360px] lg:overflow-hidden">
            <section className="flex flex-col lg:min-h-0 lg:border-r lg:border-zinc-200">
              <div role="tablist" aria-label="Niveau de lecture" onKeyDown={onTabKey} className="flex shrink-0 gap-1 overflow-x-auto border-b border-zinc-200 px-3">
                {tabs.map(([k, l]) => <button key={k} id={`cl-tab-${k}`} role="tab" aria-selected={view === k} tabIndex={view === k ? 0 : -1} aria-controls="cl-view" onClick={() => setView(k)} className={`h-12 shrink-0 border-b-[3px] px-3 text-sm font-semibold ${view === k ? 'border-blue-600 text-zinc-900' : 'border-transparent text-zinc-500 hover:text-zinc-800'}`}>{l}</button>)}
              </div>
              <div id="cl-view" role="tabpanel" aria-labelledby={`cl-tab-${view}`} tabIndex={0} className="px-5 py-5 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
                <div style={read} className="max-w-[68ch] text-zinc-900">
                  {view === 'orig' && (<>
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-sans text-sm" style={{ fontSize: 14, lineHeight: 1.4, fontFamily: 'inherit' }}>
                      <label className="flex items-center gap-2 font-medium"><input type="checkbox" checked={hl} onChange={(e) => setHl(e.target.checked)} className="h-5 w-5 accent-blue-600" />Surligner les engagements</label>
                      <span className="flex flex-wrap gap-1.5 text-xs" aria-hidden="true">{CL_GROUPS.map(([, l, , cls]) => <span key={cls} className={`${cls} rounded px-1.5 py-0.5`}>{l.split(' ')[0]}</span>)}</span>
                    </div>
                    <div className="whitespace-pre-wrap break-words">{parts.map((p, i) => (p.cls ? <mark key={i} id={`cl-${p.id}`} className={`${p.cls} rounded px-0.5 ${flash === `cl-${p.id}` ? 'cl-flash' : ''}`}>{p.t}</mark> : <React.Fragment key={i}>{p.t}</React.Fragment>))}</div>
                  </>)}
                  {view === 'sum' && <ol className="space-y-3">{a.vues.resume_3_points.map((pt, i) => <li key={i} className="flex gap-3"><span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-blue-600 text-sm font-bold text-white">{i + 1}</span><span>{pt}</span></li>)}</ol>}
                  {view === 'simple' && String(a.vues.langage_simple || '').split(/\n{2,}/).map((pg, i) => <p key={i} className="mb-[0.9em] whitespace-pre-line">{pg}</p>)}
                  {view === 'act' && (a.vues.actions.length ? (
                    <ul>{a.vues.actions.map((x, i) => <li key={i} className="flex items-start gap-3 border-b border-zinc-200 py-2"><input id={`cl-a${i}`} type="checkbox" className="cl-chk mt-1.5 h-5 w-5 shrink-0 accent-blue-600" /><label htmlFor={`cl-a${i}`} className="flex-1 cursor-pointer">{x.texte}</label>{x.echeance && <span className="shrink-0 rounded-full bg-rose-100 px-2 py-0.5 text-xs font-bold text-rose-800">{clDate(x.echeance)}</span>}</li>)}</ul>
                  ) : <p>Aucune action demandée dans ce mail.</p>)}
                  {view !== 'orig' && (a.avertissements || []).filter(Boolean).length > 0 && <p className="mt-4 text-sm text-zinc-500" style={{ fontSize: 13 }}>ℹ︎ {a.avertissements.join(' ')}</p>}
                </div>
              </div>
            </section>
            <aside className="flex flex-col border-t border-zinc-200 lg:min-h-0 lg:overflow-y-auto lg:border-t-0">
              <div className="border-b border-zinc-200 px-4 py-3">
                <h3 className="text-sm font-semibold text-zinc-900">Engagements <span className="font-normal text-zinc-500">· touchez pour voir dans l’original</span></h3>
                {CL_GROUPS.map(([k, label, sw]) => {
                  const list = a.engagements[k] || [];
                  return (
                    <div key={k} className="mt-3">
                      <div className="flex items-center gap-2 text-xs font-semibold text-zinc-600"><span className={`h-2.5 w-2.5 rounded-sm ${sw}`} aria-hidden="true" />{label}<span className="ml-auto tabular-nums">{list.length}</span></div>
                      {list.length ? list.map((it, i) => {
                        const tag = k === 'echeances' ? (it.date_iso ? clDate(it.date_iso) : it.date_texte) : k === 'pieces_jointes' ? it.statut : k === 'demandes' ? it.type : '';
                        return <button key={i} onClick={() => goTo(`${k}-${i}`)} className="mt-1 flex min-h-[40px] w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left text-sm text-zinc-800 hover:bg-zinc-100"><span className="flex-1">{it.texte || it.nom}</span>{tag && <span className={`shrink-0 rounded-full border px-1.5 text-[11px] font-semibold ${k === 'pieces_jointes' && it.statut === 'attendue' ? 'border-rose-400 text-rose-700' : 'border-zinc-300 text-zinc-600'}`}>{tag}</span>}</button>;
                      }) : <p className="px-2 py-1 text-xs text-zinc-400">Rien de repéré.</p>}
                    </div>
                  );
                })}
              </div>
              <div className="px-4 py-3">
                <h3 className="text-sm font-semibold text-zinc-900">Aide à la réponse</h3>
                <div role="group" aria-label="Intention" className="mt-2 flex flex-wrap gap-1.5">{CL_INTENTS.map(([k, l]) => <button key={k} aria-pressed={intent === k} onClick={() => setIntent(k)} className={chip(intent === k)}>{l}</button>)}</div>
                <div role="group" aria-label="Ton" className="mt-2 flex flex-wrap gap-1.5">{CL_TONES.map(([k, l]) => <button key={k} aria-pressed={tone === k} onClick={() => setTone(k)} className={chip(tone === k)}>{l}</button>)}</div>
                <label htmlFor="cl-draft" className="sr-only">Brouillon de réponse</label>
                <textarea id="cl-draft" value={draft} onChange={(e) => setDraft(e.target.value)} style={{ ...read, fontSize: Math.min(prefs.fs, 18) }} className="mt-2 h-44 w-full resize-y rounded-lg border border-zinc-300 bg-zinc-50 p-3 text-zinc-900 outline-none focus:border-zinc-400 focus:ring-2 focus:ring-zinc-200" />
                <div className="mt-2 flex flex-wrap gap-2">
                  <button onClick={copy} className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 text-sm font-semibold text-zinc-800 hover:bg-zinc-50"><Copy className="h-4 w-4" />Copier la réponse</button>
                  {onUseDraft && <button onClick={() => onUseDraft(draft)} className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-sm font-semibold text-white hover:bg-blue-700"><Reply className="h-4 w-4" />Répondre avec ce texte</button>}
                  {a.moteur !== 'local' && <button onClick={run} className="inline-flex h-10 items-center gap-1.5 rounded-lg px-2 text-sm text-zinc-600 hover:bg-zinc-100"><RefreshCw className="h-4 w-4" />Relancer</button>}
                </div>
                <p className="mt-2 text-xs text-zinc-500">Vérifiez les passages entre crochets avant d’envoyer.</p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}

function ForwardModal({ c, m, api, onClose, onNotify }) {
  const [f, setF] = useState({ a: '', cc: '', texte: '' });
  const [showCc, setShowCc] = useState(false);
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState('');
  const [ajouts, setAjouts] = useState([]);
  const tr = useTransfers();
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const known = useMemo(() => CONTACTS.filter((x) => x.email && !/no-?reply/i.test(x.email)).sort((x, y) => x.name.localeCompare(y.name, 'fr')), []);
  const files = (m.attachments || []).map(docById).filter(Boolean);
  const mine = m.from === 'me';
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape' && !sending) onClose(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [sending, onClose]);
  const send = async () => {
    const to = splitAddr(f.a); const cc = splitAddr(f.cc);
    if (!to.length) { setErr('Indiquez au moins un destinataire.'); return; }
    const bad = [...to, ...cc].filter((x) => !validAddr(x));
    if (bad.length) { setErr(`Adresse invalide : ${bad.join(', ')}`); return; }
    if (tr.busy) { setErr('Patientez : les gros fichiers sont encore en cours d’envoi.'); return; }
    if (tr.failed) { setErr('Un gros fichier n’a pas pu être envoyé : réessayez-le ou retirez-le.'); return; }
    setSending(true); setErr('');
    try { await api.send(m, { a: to.join(', '), cc: cc.join(', '), texte: f.texte.trim(), pieces: ajouts.length ? await preparerPieces(ajouts) : [], transferts: tr.links }); onNotify(`Mail transféré à ${to.join(', ')}${api.live ? '' : ' (démo)'}`); onClose(); }
    catch (e) { setErr(`Transfert impossible : ${(e && e.message) || e}`); }
    finally { setSending(false); }
  };
  const row = 'flex items-center gap-2 border-b border-zinc-100 px-4 py-1.5';
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black bg-opacity-40 p-0 sm:items-center sm:p-3" onClick={() => { if (!sending) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby="fwd-title" className="flex max-h-full w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2 border-b border-zinc-200 px-4 py-3">
          <Forward className="h-4 w-4 text-zinc-500" />
          <h2 id="fwd-title" className="min-w-0 flex-1 truncate text-base font-semibold text-zinc-900">Transférer : {m.subject}</h2>
          <button onClick={onClose} className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100" aria-label="Fermer"><X className="h-5 w-5" /></button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className={row}>
            <label htmlFor="fw-a" className="w-12 shrink-0 text-sm text-zinc-500">À</label>
            <input id="fw-a" list="fw-contacts" autoFocus value={f.a} onChange={set('a')} placeholder="adresse@exemple.fr (plusieurs : séparez par une virgule)" autoComplete="off" className="h-9 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-zinc-400 sm:text-sm" />
            {!showCc && <button onClick={() => setShowCc(true)} className="shrink-0 rounded-md px-2 py-1 text-xs font-medium text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900">Cc</button>}
            <datalist id="fw-contacts">{known.map((x) => <option key={x.id} value={x.email}>{x.name}</option>)}</datalist>
          </div>
          {showCc && (
            <div className={row}>
              <label htmlFor="fw-cc" className="w-12 shrink-0 text-sm text-zinc-500">Cc</label>
              <input id="fw-cc" list="fw-contacts" value={f.cc} onChange={set('cc')} placeholder="copie (facultatif)" autoComplete="off" className="h-9 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-zinc-400 sm:text-sm" />
            </div>
          )}
          <div className="px-4 py-3">
            <textarea value={f.texte} onChange={set('texte')} rows={4} aria-label="Votre message (facultatif)" placeholder="Ajoutez un mot (facultatif) : ex. « Pour info, voici la facture de novembre. »" className="w-full resize-y rounded-lg border border-zinc-200 bg-white px-3 py-2 text-base leading-relaxed outline-none focus:border-zinc-400 focus:ring-2 focus:ring-zinc-200 sm:text-sm" />
            <div className="mt-2"><AttachPicker files={ajouts} setFiles={setAjouts} onError={setErr} disabled={sending} tr={tr} /></div>
            <div className="mt-3 rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-sm">
              <div className="text-xs font-medium text-zinc-500">---------- Message transféré ----------</div>
              <div className="mt-1 text-xs text-zinc-500">De : {mine ? `${ME.name} <${myAddress(c)}>` : `${c.name} <${c.email}>`} · {fmtDate(m.date, { day: 'numeric', month: 'long', year: 'numeric' })} {fmtTime(m.date)}</div>
              <div className="text-xs text-zinc-500">Objet : {m.subject}</div>
              <p className="mt-2 line-clamp-6 whitespace-pre-wrap text-zinc-700">{m.text}</p>
              {files.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{files.map((d) => <span key={d.id} className="inline-flex max-w-full items-center gap-1.5 rounded-md bg-white px-2 py-1 text-xs font-medium text-zinc-700 ring-1 ring-zinc-200"><Paperclip className="h-3 w-3 shrink-0" /><span className="truncate">{d.name}</span></span>)}</div>}
              <p className="mt-2 text-xs text-zinc-500">Le mail d’origine est envoyé en entier{files.length ? ', avec ses pièces jointes' : ''}.</p>
            </div>
            {err && <p className="mt-2 flex gap-2 rounded-lg bg-red-50 p-2.5 text-sm text-red-700"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />{err}</p>}
          </div>
        </div>
        <div className="flex items-center gap-2 border-t border-zinc-200 px-4 py-3">
          <button onClick={send} disabled={sending || tr.busy} title={tr.busy ? `Envoi des gros fichiers : ${tr.pct} %` : undefined} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50">{sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}Transférer</button>
          <button onClick={onClose} className="h-9 rounded-lg px-3 text-sm font-medium text-zinc-600 hover:bg-zinc-100">Annuler</button>
          <span className="ml-auto text-xs text-zinc-500">Envoyé depuis {api.from}</span>
        </div>
      </div>
    </div>
  );
}

function demoNewMail(f) {
  const c = f.contact;
  const hello = c && !c.name.includes('@') ? `Bonjour ${firstName(c.name)},` : 'Bonjour,';
  const body = f.consigne ? `${f.consigne.charAt(0).toUpperCase()}${f.consigne.slice(1)}${/[.!?]$/.test(f.consigne) ? '' : '.'}` : 'Je me permets de vous écrire au sujet de [à compléter].';
  return [hello, '', body, '', 'Je reste à votre disposition pour en parler.', '', 'Bien cordialement,', firstName(ME.name)].join('\n');
}

/* ---------- Onglet Messages envoyés ---------- */
function SentView({ list, query, onOpen }) {
  const q = norm(query);
  const shown = list.filter(({ c, m }) => !q || norm(`${c.name} ${c.email} ${m.subject} ${m.text}`).includes(q));
  let lastDay = '';
  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-4xl px-4 pb-10 pt-4 sm:px-6">
        <h1 className="text-xl font-semibold tracking-tight text-zinc-900">Messages envoyés</h1>
        <p className="text-sm text-zinc-500">{list.length} mail{list.length > 1 ? 's' : ''} envoyé{list.length > 1 ? 's' : ''}, du plus récent au plus ancien. Cliquez pour ouvrir la discussion.</p>
        {!shown.length && <div className="mt-8"><Empty icon={Send} title={list.length ? 'Aucun message ne correspond' : 'Aucun message envoyé'} text={list.length ? 'Modifiez la recherche.' : 'Les mails que vous envoyez (depuis Clarimail ou Gmail) apparaîtront ici.'} /></div>}
        <div className="mt-4 space-y-2">
          {shown.map(({ c, m }) => {
            const day = fmtDate(m.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
            const sep = day !== lastDay; lastDay = day;
            return (
              <React.Fragment key={m.id}>
                {sep && <div className="pt-2 text-xs font-medium text-zinc-400">{day.charAt(0).toUpperCase() + day.slice(1)}</div>}
                <button onClick={() => onOpen(c.id, m.id)} className="flex w-full items-start gap-3 rounded-xl border border-zinc-200 bg-white p-3.5 text-left hover:border-zinc-300 hover:shadow-sm">
                  <Avatar c={c} size="h-8 w-8 text-xs" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="shrink-0 text-xs text-zinc-500">À :</span>
                      <span className="truncate text-sm font-medium text-zinc-900">{c.name}</span>
                      <span className="hidden truncate text-xs text-zinc-400 sm:inline">{c.email}</span>
                      <span className="ml-auto shrink-0 text-xs text-zinc-400">{m.pending ? 'envoi…' : fmtTime(m.date)}</span>
                    </div>
                    <div className="truncate text-sm text-zinc-800">{m.subject}</div>
                    <div className="truncate text-xs text-zinc-500">{String(m.text || '').replace(/\s+/g, ' ')}</div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1"><SourceBadge source={c.source} />{(m.attachments || []).length > 0 && <Paperclip className="h-3.5 w-3.5 text-zinc-400" />}</div>
                </button>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ---------- Onglet Spam (dossier Spam de Gmail) ---------- */
const DEMO_SPAMS = [
  { id: 'sp1', de: 'Service Colis', email: 'suivi@colis-livraison-fr.top', sujet: 'Votre colis est en attente : frais de 1,99 € à régler', extrait: 'Votre colis n’a pas pu être livré. Merci de régler les frais de réexpédition sous 24 h en cliquant sur le lien ci-dessous…', date: '2026-12-05T21:14:00', n: 1, nonLu: true },
  { id: 'sp2', de: 'Ameli Remboursement', email: 'noreply@ameli-remb.info', sujet: 'Remboursement en attente de 248,60 €', extrait: 'Vous avez droit à un remboursement. Pour le recevoir, confirmez vos coordonnées bancaires…', date: '2026-12-04T08:02:00', n: 1, nonLu: true },
  { id: 'sp3', de: 'Promo Flash', email: 'deals@mega-promo.shop', sujet: '-90 % sur les AirPods : dernières heures !!!', extrait: 'Offre exclusive réservée à nos meilleurs clients, stock limité…', date: '2026-12-02T19:45:00', n: 1, nonLu: false },
];
const DEMO_PROMOS = [
  { id: 'pr1', de: 'Carrefour', email: 'newsletter@carrefour-demo.fr', sujet: 'Vos plus belles traditions de Noël commencent en cuisine 🎄', extrait: 'Jouez au GRAND JEU de Noël et tentez de gagner des milliers de cadeaux…', date: '2026-12-06T11:20:00', n: 1, nonLu: true },
  { id: 'pr2', de: 'Alucare', email: 'contact@alucare-demo.fr', sujet: '🔥 Le voici enfin : la nouveauté la plus demandée !', extrait: 'C’était la chose la plus demandée chez nous…', date: '2026-12-06T12:55:00', n: 1, nonLu: true },
  { id: 'pr3', de: 'Fnac', email: 'offres@fnac-demo.fr', sujet: 'Black Friday prolongé : jusqu’à -40 %', extrait: 'Profitez encore de nos offres sur le high-tech…', date: '2026-12-04T09:00:00', n: 1, nonLu: false },
];
[DEMO_SPAMS, DEMO_PROMOS].forEach(decalerDemo);
const FOLDERS = {
  spam: {
    title: 'Spam', icon: ShieldAlert, rowIcon: 'bg-red-50 text-red-600', warn: true,
    intro: 'Gmail les détecte et les met de côté pour vous : rien à trier. Ils sont supprimés automatiquement au bout de 30 jours.',
    keepLabel: 'Ce n’est pas un spam', emptyAll: 'Vider le spam', emptyTitle: 'Vider le spam ?',
    emptyText: (n) => `Les ${n} mail${n > 1 ? 's' : ''} indésirables iront dans la corbeille de Gmail (supprimés définitivement par Gmail au bout de 30 jours).`,
    none: 'Aucun spam', noneText: 'Votre dossier Spam est vide.', loading: 'Lecture du dossier Spam…', search: 'Rechercher dans le spam…',
    unavailable: 'Spam disponible avec le script Google', unavailableText: 'Indiquez l’adresse de votre script Google Apps Script dans Réglages pour voir et gérer ici le dossier Spam de Gmail.',
  },
  trash: {
    title: 'Corbeille', icon: Trash2, rowIcon: 'bg-zinc-100 text-zinc-500', warn: false, auto: true,
    intro: 'Mails supprimés dans Gmail (spams, promotions, mails effacés…). Restaurez-les si besoin avant le prochain vidage.',
    keepLabel: 'Restaurer', keepIcon: 'undo', removeLabel: 'Supprimer définitivement', confirmRemove: true, emptyAll: 'Vider la corbeille', emptyTitle: 'Vider la corbeille ?',
    emptyText: (n) => `${n ? `Les ${n} fil${n > 1 ? 's' : ''} affichés et tout le reste de la corbeille Gmail` : 'Tout le contenu de la corbeille Gmail'} seront supprimés définitivement. Impossible de les récupérer ensuite.`,
    none: 'Corbeille vide', noneText: 'Rien à supprimer pour le moment.', loading: 'Lecture de la corbeille…', search: 'Rechercher dans la corbeille…',
    unavailable: 'Corbeille disponible avec le script Google', unavailableText: 'Indiquez l’adresse de votre script Google Apps Script dans Réglages pour voir ici la corbeille de Gmail.',
  },
  promo: {
    title: 'Promotions', icon: Tag, rowIcon: 'bg-amber-50 text-amber-600', warn: false,
    intro: 'Publicités et newsletters rangées par Gmail dans l’onglet Promotions. Elles ne passent pas par l’IA et ne se mélangent pas à vos discussions.',
    keepLabel: 'Ce n’est pas une pub', emptyAll: 'Tout supprimer', emptyTitle: 'Supprimer toutes les promotions ?',
    emptyText: (n) => `Les mails de l’onglet Promotions${n ? ` (${n} affichés ici, et les plus anciens)` : ''} iront dans la corbeille de Gmail.`,
    none: 'Aucune promotion', noneText: 'Votre onglet Promotions est vide.', loading: 'Lecture de l’onglet Promotions…', search: 'Rechercher dans les promotions…',
    unavailable: 'Promotions disponibles avec le script Google', unavailableText: 'Indiquez l’adresse de votre script Google Apps Script dans Réglages pour voir ici l’onglet Promotions de Gmail.',
  },
};

function SpamView({ api, query, onCount, onNotify, onConfirm, kind = 'spam' }) {
  const F = FOLDERS[kind];
  const [list, setList] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(null); // { id, mail?, loading?, err? }
  const [meta, setMeta] = useState(null); // corbeille : { auto, dernier }
  const refresh = async () => {
    setBusy(true); setErr('');
    try { const j = await api.list(); setList(j.spams || []); if (F.auto) setMeta({ auto: j.auto !== false, dernier: j.dernier || null }); onCount(kind === 'promo' ? (j.spams || []).filter((x) => x.nonLu).length : (j.spams || []).length); }
    catch (e) { setErr((e && e.message) || String(e)); }
    finally { setBusy(false); }
  };
  useEffect(() => { if (api.available) refresh(); }, [api.available]); // eslint-disable-line react-hooks/exhaustive-deps
  const q = norm(query);
  const shown = (list || []).filter((x) => !q || norm(`${x.de} ${x.email} ${x.sujet} ${x.extrait}`).includes(q));
  const countOf = (l) => (kind === 'promo' ? l.filter((x) => x.nonLu).length : l.length);
  const remove = (ids) => { setList((l) => { const n = (l || []).filter((x) => !ids.includes(x.id)); onCount(countOf(n)); return n; }); if (open && ids.includes(open.id)) setOpen(null); };
  const act = async (what, x) => {
    try {
      if (what === 'pas') { const j = await api.notSpam([x.id]); remove([x.id]); onNotify(j.importes ? `« ${x.sujet} » ${kind === 'trash' ? 'restauré et ' : ''}classé dans Clarimail${kind === 'promo' ? ' ; les prochains mails de cet expéditeur aussi' : ''}` : `« ${x.sujet} » remis dans votre boîte de réception`); }
      else if (what === 'bloquer') {
        onConfirm({ title: `Ne plus recevoir ${x.de} ?`, text: `Tous les mails de ${x.email}, actuels et à venir, iront à la corbeille de Gmail. Vous pourrez annuler avec « ${F.keepLabel} » sur un de ses mails.`, label: 'Ne plus recevoir',
          run: async () => { await api.block(x.email); setList((l) => { const n = (l || []).filter((y) => y.email !== x.email); onCount(countOf(n)); return n; }); setOpen(null); onNotify(`${x.de} : plus aucun mail ne vous arrivera`); } });
      } else if (F.confirmRemove) {
        onConfirm({ title: 'Supprimer définitivement ?', text: `« ${x.sujet} » sera effacé de Gmail. Impossible de le récupérer ensuite.`, label: 'Supprimer définitivement',
          run: async () => { await api.remove([x.id]); remove([x.id]); onNotify('Mail supprimé définitivement'); } });
      } else { await api.remove([x.id]); remove([x.id]); onNotify(`${kind === 'promo' ? 'Promotion' : 'Spam'} supprimé${kind === 'promo' ? 'e' : ''} (dans la corbeille Gmail)`); }
    } catch (e) { onNotify(`Action impossible : ${(e && e.message) || e}`); }
  };
  const read = async (x) => {
    if (open && open.id === x.id) { setOpen(null); return; }
    setOpen({ id: x.id, loading: true });
    const etaitNonLu = x.nonLu;
    try { const j = await api.read(x.id); setOpen({ id: x.id, mail: j.mail }); if (etaitNonLu) setList((l) => { const n = (l || []).map((y) => (y.id === x.id ? { ...y, nonLu: false } : y)); onCount(countOf(n)); return n; }); }
    catch (e) { setOpen({ id: x.id, err: (e && e.message) || String(e) }); }
  };
  const empty = () => onConfirm({
    title: F.emptyTitle, text: F.emptyText(list.length), label: F.emptyAll,
    run: async () => { await api.empty(); setList([]); onCount(0); onNotify(kind === 'promo' ? 'Promotions supprimées' : 'Spam vidé'); },
  });
  if (!api.available) {
    return <div className="grid h-full place-items-center p-6"><div className="max-w-md"><Empty icon={F.icon} title={F.unavailable} text={F.unavailableText} /></div></div>;
  }
  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-4xl px-4 pb-10 pt-4 sm:px-6">
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-semibold tracking-tight text-zinc-900">{F.title}</h1>
            <p className="text-sm text-zinc-500">{F.intro}</p>
          </div>
          <button onClick={refresh} disabled={busy} className="inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-zinc-700 ring-1 ring-zinc-200 hover:bg-zinc-100 disabled:opacity-60"><RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} />Actualiser</button>
          {list && list.length > 0 && <button onClick={empty} className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-red-600 px-3 text-sm font-medium text-white hover:bg-red-700"><Trash2 className="h-3.5 w-3.5" />{F.emptyAll}</button>}
        </div>
        {F.auto && meta && (
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-zinc-200 bg-white p-2.5 text-sm">
            <span className="text-zinc-700">🗓️ <b className="font-semibold">Vidage automatique chaque semaine</b>{meta.auto && meta.dernier ? ` · prochain vers le ${fmtDate(new Date(meta.dernier + 7 * 864e5).toISOString(), { weekday: 'long', day: 'numeric', month: 'long' })}` : ''}</span>
            <button role="switch" aria-checked={meta.auto} onClick={async () => { const v = !meta.auto; setMeta({ ...meta, auto: v }); try { await api.setAuto(v); onNotify(v ? 'Vidage automatique activé' : 'Vidage automatique désactivé'); } catch (e) { setMeta({ ...meta }); onNotify(`Réglage impossible : ${(e && e.message) || e}`); } }}
              className={`ml-auto inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${meta.auto ? 'bg-blue-600' : 'bg-zinc-300'}`} aria-label="Vidage automatique chaque semaine">
              <span className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${meta.auto ? 'translate-x-5' : ''}`} />
            </button>
          </div>
        )}
        {F.warn && <div className="mt-3 flex gap-2 rounded-lg bg-amber-50 p-2.5 text-xs text-amber-800"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />Ne cliquez jamais sur un lien et ne donnez jamais vos coordonnées bancaires depuis un mail indésirable. Ici, les liens ne sont pas cliquables et les images ne sont pas chargées.</div>}
        {err && <p className="mt-3 flex gap-2 rounded-lg bg-red-50 p-2.5 text-sm text-red-700"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />{err}</p>}
        {!list && !err && <div className="mt-10 grid place-items-center text-sm text-zinc-500"><span className="inline-flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" />{F.loading}</span></div>}
        {list && !shown.length && <div className="mt-8"><Empty icon={ShieldCheck} title={list.length ? 'Aucun résultat' : F.none} text={list.length ? 'Modifiez la recherche.' : F.noneText} /></div>}
        <div className="mt-4 space-y-2">
          {shown.map((x) => (
            <div key={x.id} className={`rounded-xl border bg-white ${open && open.id === x.id ? 'border-zinc-300 shadow-sm' : 'border-zinc-200'}`}>
              <button onClick={() => read(x)} aria-expanded={Boolean(open && open.id === x.id)} className="flex w-full items-start gap-3 p-3.5 text-left">
                <span className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full ${F.rowIcon}`}><F.icon className="h-4 w-4" /></span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className={`truncate text-sm ${x.nonLu ? 'font-bold text-zinc-900' : 'font-medium text-zinc-700'}`}>{x.de}</span>
                    <span className="hidden truncate text-xs text-zinc-400 sm:inline">{x.email}</span>
                    <span className="ml-auto shrink-0 text-xs text-zinc-400">{fmtDate(x.date, { day: 'numeric', month: 'short' })}</span>
                  </div>
                  <div className={`truncate text-sm ${x.nonLu ? 'font-semibold text-zinc-900' : 'text-zinc-700'}`}>{x.sujet}</div>
                  <div className="truncate text-xs text-zinc-500">{x.extrait}</div>
                </div>
              </button>
              {open && open.id === x.id && (
                <div className="border-t border-zinc-100 px-4 pb-4 pt-3">
                  {open.loading && <div className="text-sm text-zinc-500"><Loader2 className="mr-2 inline h-4 w-4 animate-spin" />Ouverture…</div>}
                  {open.err && <p className="text-sm text-red-700">{open.err}</p>}
                  {open.mail && (
                    <>
                      <div className="text-xs text-zinc-500">De : {open.mail.de} &lt;{open.mail.email}&gt; · {fmtDate(open.mail.date, { day: 'numeric', month: 'long', year: 'numeric' })} {fmtTime(open.mail.date)}</div>
                      {open.mail.pieces && open.mail.pieces.length > 0 && <div className="mt-1 text-xs text-zinc-500">Pièces jointes (non ouvertes) : {open.mail.pieces.join(', ')}</div>}
                      <p className="mt-3 max-h-80 overflow-y-auto whitespace-pre-wrap break-words rounded-lg bg-zinc-50 p-3 text-sm leading-relaxed text-zinc-700">{open.mail.texte ? <Linkify text={open.mail.texte} active={kind !== 'spam'} /> : '(mail vide)'}</p>
                      {kind === 'spam' && /https?:\/\//.test(open.mail.texte || '') && <p className="mt-1 text-xs text-zinc-500">Les liens sont désactivés dans les spams par sécurité.</p>}
                    </>
                  )}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button onClick={() => act('pas', x)} className="inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-zinc-800 ring-1 ring-zinc-200 hover:bg-zinc-100">{F.keepIcon === 'undo' ? <Undo2 className="h-4 w-4 text-emerald-600" /> : <ShieldCheck className="h-4 w-4 text-emerald-600" />}{F.keepLabel}</button>
                    {api.block && <button onClick={() => act('bloquer', x)} className="inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-zinc-700 hover:bg-zinc-100"><BellOff className="h-4 w-4" />Ne plus recevoir</button>}
                    <button onClick={() => act('suppr', x)} className="inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" />{F.removeLabel || 'Supprimer'}</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- Adresse de n8n (une seule fois) ---------- */
function N8nModal({ initial, onSave, onClose }) {
  const [v, setV] = useState(initial || '');
  const [err, setErr] = useState('');
  const submit = (e) => {
    e.preventDefault();
    const u = serviceUrl(v);
    if (!u) { setErr('Collez l’adresse de votre script Google (elle se termine par /exec), ou celle de votre n8n.'); return; }
    onSave(u);
  };
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-40 p-3" onClick={onClose}>
      <form onSubmit={submit} role="dialog" aria-modal="true" aria-labelledby="n8n-title" className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <h2 id="n8n-title" className="text-base font-semibold text-zinc-900">Adresse de votre service Clarimail</h2>
        <p className="mt-1 text-sm text-zinc-600">Clarimail en a besoin pour récupérer vos pièces jointes, rédiger avec l’IA et envoyer vos mails. Collez l’« URL de l’application Web » de votre script Google (elle commence par https://script.google.com/macros/s/ et se termine par /exec).</p>
        <input autoFocus value={v} onChange={(e) => setV(e.target.value)} placeholder="https://script.google.com/macros/s/…/exec" aria-label="Adresse du service Clarimail" className="mt-3 h-10 w-full rounded-lg border border-zinc-200 px-3 text-base outline-none focus:border-zinc-400 focus:ring-2 focus:ring-zinc-200 sm:text-sm" />
        {err && <p className="mt-2 text-sm text-red-700">{err}</p>}
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="h-9 rounded-lg px-3 text-sm font-medium text-zinc-600 hover:bg-zinc-100">Annuler</button>
          <button type="submit" className="h-9 rounded-lg bg-zinc-900 px-3.5 text-sm font-medium text-white hover:bg-zinc-800">Enregistrer et continuer</button>
        </div>
      </form>
    </div>
  );
}

/* ---------- Confirmation (suppression) ---------- */
function ConfirmDialog({ title, text, label, busy, onConfirm, onCancel }) {
  const btn = useRef(null);
  useEffect(() => {
    if (btn.current) btn.current.focus();
    const k = (e) => { if (e.key === 'Escape') onCancel(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onCancel]);
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-40 p-3" onClick={onCancel}>
      <div role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-red-50 text-red-600"><Trash2 className="h-4 w-4" /></span>
          <div>
            <h2 id="confirm-title" className="text-base font-semibold text-zinc-900">{title}</h2>
            <p className="mt-1 text-sm text-zinc-600">{text}</p>
          </div>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button onClick={onCancel} className="h-9 rounded-lg px-3 text-sm font-medium text-zinc-600 hover:bg-zinc-100">Annuler</button>
          <button ref={btn} onClick={onConfirm} disabled={busy} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-red-600 px-3.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60">{busy && <Loader2 className="h-4 w-4 animate-spin" />}{label}</button>
        </div>
      </div>
    </div>
  );
}

function AddAccountModal({ onClose, onAdd, live }) {
  const providers = [
    { id: 'gmail', label: 'Gmail', color: 'bg-red-500' },
    { id: 'outlook', label: 'Outlook', color: 'bg-sky-600' },
    { id: 'icloud', label: 'iCloud Mail', color: 'bg-zinc-700' },
    { id: 'imap', label: 'Autre (IMAP)', color: 'bg-zinc-400' },
  ];
  const [p, setP] = useState('gmail');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (live) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40 p-3" onClick={onClose}>
        <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-between"><h2 className="text-base font-semibold text-zinc-900">Ajouter une messagerie</h2><button onClick={onClose} className="rounded-md p-1 text-zinc-500 hover:bg-zinc-100" aria-label="Fermer"><X className="h-5 w-5" /></button></div>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-zinc-700">
            <li>Dans n8n, dupliquez votre scénario Gmail ou Outlook.</li>
            <li>Dans le déclencheur, connectez la nouvelle boîte mail.</li>
            <li>Ajoutez l’adresse dans <b>MES_ADRESSES</b> du nœud « Preparer email ».</li>
            <li>Activez le scénario : les e-mails arrivent ici tout seuls.</li>
          </ol>
          <p className="mt-3 text-xs text-zinc-500">Pour l’afficher dans cette liste, ajoutez aussi l’adresse dans « Supabase connecté » en bas à gauche.</p>
          <button onClick={onClose} className="mt-4 h-10 w-full rounded-lg bg-zinc-900 text-sm font-medium text-white hover:bg-zinc-800">Compris</button>
        </div>
      </div>
    );
  }
  const submit = (e) => {
    e.preventDefault();
    if (!valid) return;
    setBusy(true);
    const prov = providers.find((x) => x.id === p);
    setTimeout(() => onAdd({ label: prov.label, address: email.trim(), color: prov.color }), 1200);
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40 p-3" onClick={onClose}>
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-zinc-900">Ajouter une messagerie</h2>
          <button type="button" onClick={onClose} className="rounded-md p-1 text-zinc-500 hover:bg-zinc-100" aria-label="Fermer"><X className="h-5 w-5" /></button>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {providers.map((x) => (
            <button type="button" key={x.id} onClick={() => setP(x.id)} className={`flex items-center gap-2 rounded-lg border p-2.5 text-left text-sm font-medium ${p === x.id ? 'border-zinc-900 ring-1 ring-zinc-900' : 'border-zinc-200 hover:bg-zinc-50'}`}>
              <span className={`grid h-6 w-6 place-items-center rounded-md text-white ${x.color}`}><Mail className="h-3.5 w-3.5" /></span>{x.label}
            </button>
          ))}
        </div>
        <label className="mt-4 block text-sm font-medium text-zinc-700" htmlFor="new-email">Adresse e-mail</label>
        <input id="new-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="prenom.nom@exemple.fr" className="mt-1 h-10 w-full rounded-lg border border-zinc-200 px-3 text-base outline-none focus:border-zinc-400 focus:ring-2 focus:ring-zinc-200 sm:text-sm" />
        <p className="mt-2 text-xs text-zinc-500">Démo : la connexion est simulée, aucune donnée n’est envoyée.</p>
        <button type="submit" disabled={!valid || busy} className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-zinc-900 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-40">
          {busy ? <><Loader2 className="h-4 w-4 animate-spin" />Connexion…</> : 'Connecter'}
        </button>
      </form>
    </div>
  );
}

/* =========================================================================
   Panneau droit — Assistant IA
   ========================================================================= */
function Rich({ text }) {
  return text.split(/(\*\*[^*]+\*\*)/).map((p, i) => (p.startsWith('**') ? <b key={i} className="font-semibold">{p.slice(2, -2)}</b> : <React.Fragment key={i}>{p}</React.Fragment>));
}

function ResultCard({ card, onOpen }) {
  let left; let title; let sub; let right = null;
  if (card.kind === 'doc') {
    const d = docById(card.id);
    left = <DocTile d={d} size="h-8 w-8" />; title = d.label; sub = `${contactById(d.contactId).name} · ${fmtDate(d.date, { day: 'numeric', month: 'short' })}`;
    if (showAmount(d)) right = eur(d.amount);
  } else {
    const c = contactById(card.contactId); const m = c.messages.find((x) => x.id === card.messageId);
    left = <Avatar c={c} size="h-8 w-8 text-xs" />; title = m.subject; sub = `${c.name} · ${fmtDate(m.date, { day: 'numeric', month: 'short' })}`;
  }
  return (
    <button onClick={() => onOpen(card)} className="group flex w-full items-center gap-2.5 rounded-lg border border-zinc-200 bg-white p-2 text-left hover:border-blue-300 hover:bg-blue-50">
      {left}
      <div className="min-w-0 flex-1"><div className="truncate text-sm font-medium text-zinc-900">{title}</div><div className="truncate text-xs text-zinc-500">{sub}</div></div>
      {right && <span className="shrink-0 text-sm font-semibold tabular-nums text-zinc-900">{right}</span>}
      <ArrowUpRight className="h-4 w-4 shrink-0 text-zinc-400 group-hover:text-blue-600" />
    </button>
  );
}

// Prépare les éléments envoyés à l'IA : les messages et documents les plus pertinents, avec des références courtes
function buildContext(question) {
  const q = norm(question);
  const { msgs, docs } = retrieve(q);
  const recent = CONTACTS.flatMap((c) => c.messages.map((m) => ({ c, m }))).sort((a, b) => new Date(b.m.date) - new Date(a.m.date));
  const pickM = []; const seen = new Set();
  [...msgs.slice(0, 18), ...recent.slice(0, 6)].forEach((h) => { if (!seen.has(h.m.id) && pickM.length < 22) { seen.add(h.m.id); pickM.push(h); } });
  const docsSorted = docs.length ? docs.map((x) => x.d) : [];
  const fq = folderInQuery(q);
  const ofFolder = fq ? DOCUMENTS.filter((d) => d.folderKey === fq.key).sort((a, b) => String(b.date).localeCompare(String(a.date))) : [];
  const pickD = [...new Set([...ofFolder.slice(0, 20), ...docsSorted.slice(0, 12), ...[...DOCUMENTS].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 4)])].slice(0, fq ? 26 : 16);
  const refs = {};
  const lines = [];
  pickM.forEach(({ c, m }, i) => {
    const k = `M${i + 1}`; refs[k] = { kind: 'message', contactId: c.id, messageId: m.id };
    lines.push(`[${k}] ${fmtDate(m.date, { day: '2-digit', month: '2-digit', year: 'numeric' })} ${m.from === 'me' ? `ENVOYÉ à ${c.name} <${c.email}>` : `REÇU de ${c.name} <${c.email}>`} (${c.category || 'non classé'}) — Objet : ${m.subject}${m.summary ? ` — Résumé : ${m.summary}` : ''} — Texte : ${String(m.text || '').replace(/\s+/g, ' ').slice(0, 420)}`);
  });
  pickD.forEach((d, i) => {
    const k = `D${i + 1}`; refs[k] = { kind: 'doc', id: d.id };
    const c = contactById(d.contactId) || { name: '' };
    lines.push(`[${k}] Document ${DOC_STYLE[d.type].singular} du ${fmtDate(d.date, { day: '2-digit', month: '2-digit', year: 'numeric' })} — Dossier « ${d.folder} » — ${d.label} — fichier « ${d.name} » — de ${d.supplier || c.name}${showAmount(d) ? ` — ${d.amount.toFixed(2)} ${d.currency || 'EUR'} TTC` : ''}${d.number ? ` — n° ${d.number}` : ''}${d.aiSummary ? ` — ${d.aiSummary}` : ''}`);
  });
  const todo = ACTIONS.filter((a) => !a.done).sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999')).slice(0, 12);
  todo.forEach((a, i) => { const k = `A${i + 1}`; refs[k] = { kind: 'message', contactId: a.contactId, messageId: a.messageId }; lines.push(`[${k}] Échéance ${a.date ? fmtDate(a.date, { day: '2-digit', month: '2-digit', year: 'numeric' }) : 'sans date'} — ${a.text} (${(contactById(a.contactId) || {}).name || ''})`); });
  return { refs, contexte: lines.join('\n') };
}
function parseAiAnswer(texte, refs) {
  const m = String(texte).match(/SOURCES?\s*:\s*(.*)$/im);
  const ids = m ? (m[1].match(/[MDA]\d+/g) || []) : [];
  let body = String(texte).replace(/\n?SOURCES?\s*:.*$/im, '').replace(/\s*\[(?:[MDA]\d+(?:\s*,\s*)?)+\]/g, '').trim();
  const lines = body.split('\n');
  const bullets = lines.filter((l) => /^\s*[-•*]\s+/.test(l)).map((l) => l.replace(/^\s*[-•*]\s+/, '').trim());
  body = lines.filter((l) => !/^\s*[-•*]\s+/.test(l)).join('\n').trim();
  const cards = []; const seen = new Set();
  ids.forEach((k) => { const r = refs[k]; const key = r && JSON.stringify(r); if (r && !seen.has(key) && cards.length < 4) { seen.add(key); cards.push(r); } });
  return { text: body || 'Voici ce que j’ai trouvé :', bullets: bullets.length ? bullets : undefined, cards: cards.length ? cards : undefined };
}

/* Contexte limité à un seul fil (actions rapides de l'assistant) */
function threadContext(c) {
  const refs = {}; const lines = [];
  c.messages.slice(-10).forEach((m, i) => {
    const k = `M${i + 1}`; refs[k] = { kind: 'message', contactId: c.id, messageId: m.id };
    lines.push(`[${k}] ${fmtDate(m.date, { day: '2-digit', month: '2-digit', year: 'numeric' })} ${m.from === 'me' ? `ENVOYÉ à ${c.name}` : `REÇU de ${c.name} <${c.email}>`} — Objet : ${m.subject}\n${String(m.text || '').slice(0, 900)}`);
  });
  ACTIONS.filter((a) => a.contactId === c.id && !a.done).forEach((a, i) => { const k = `A${i + 1}`; refs[k] = { kind: 'message', contactId: c.id, messageId: a.messageId }; lines.push(`[${k}] Échéance ${a.date || 'sans date'} : ${a.text}`); });
  return { refs, contexte: lines.join('\n') };
}
const TASK_RE = /(merci de|pourriez-vous|pouvez-vous|peux-tu|n['’]oubliez pas|à (me )?(renvoyer|retourner|envoyer|signer|payer|régler|valider|confirmer)|avant le|d['’]ici (le|au)|au plus tard|date limite|échéance)/i;
function localTasks(c) {
  const out = ACTIONS.filter((a) => a.contactId === c.id && !a.done).map((a) => `${a.date ? `${fmtDate(a.date, { day: 'numeric', month: 'short' })} — ` : ''}${a.text}`);
  c.messages.filter((m) => m.from === 'them').slice(-6).forEach((m) => String(m.text || '').split(/(?<=[.!?])\s+|\n+/).forEach((ph) => {
    const t = ph.trim(); if (t.length > 12 && t.length < 220 && TASK_RE.test(t) && out.length < 8 && !out.includes(t)) out.push(t);
  }));
  return out;
}
/* Briefing calculé localement, sans appel à l'IA */
function Briefing({ onOpen }) {
  const today = todayISO();
  const in7 = isoLocal(new Date(Date.now() + 7 * 864e5));
  const week = Date.now() - 7 * 864e5;
  const unread = CONTACTS.filter((c) => isNew(c) && !isArchived(c)).sort((a, b) => lastMsg(b).date.localeCompare(lastMsg(a).date));
  const dues = ACTIONS.filter((a) => !a.done && a.date && a.date <= in7).sort((a, b) => a.date.localeCompare(b.date));
  const late = dues.filter((a) => a.date < today).length;
  const pjs = DOCUMENTS.filter((d) => d.date && new Date(d.date).getTime() >= week).sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const row = 'flex w-full items-center gap-2 rounded-md px-1.5 py-1 text-left text-sm text-zinc-700 hover:bg-white';
  const nothing = !unread.length && !dues.length && !pjs.length;
  return (
    <div className="rounded-xl border border-blue-100 bg-blue-50 p-3">
      <div className="flex items-center gap-1.5 text-sm font-semibold text-zinc-900">☀️ Briefing rapide<span className="ml-auto text-xs font-normal text-zinc-500">{fmtDate(new Date(), { weekday: 'long', day: 'numeric', month: 'long' })}</span></div>
      {nothing && <p className="mt-2 text-sm text-zinc-600">Rien d’urgent : pas de mail à traiter ni d’échéance cette semaine. 🎉</p>}
      {unread.length > 0 && (
        <div className="mt-2">
          <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">📥 À traiter · {unread.length}</div>
          {unread.slice(0, 3).map((c) => <button key={c.id} onClick={() => onOpen({ kind: 'message', contactId: c.id, messageId: lastMsg(c).id })} className={row}><span className={`h-1.5 w-1.5 shrink-0 rounded-full ${c.source === 'gmail' ? 'bg-red-500' : 'bg-sky-500'}`} /><span className="shrink-0 font-medium">{c.name}</span><span className="truncate text-zinc-500">{c.summary}</span></button>)}
          {unread.length > 3 && <div className="px-1.5 text-xs text-zinc-500">+ {unread.length - 3} autre{unread.length > 4 ? 's' : ''}</div>}
        </div>
      )}
      {dues.length > 0 && (
        <div className="mt-2">
          <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">⏰ Échéances · {late ? <span className="text-red-600">{late} en retard</span> : null}{late && dues.length > late ? ' · ' : ''}{dues.length > late ? `${dues.length - late} sous 7 jours` : ''}</div>
          {dues.slice(0, 3).map((a) => <button key={a.id} onClick={() => onOpen({ kind: 'message', contactId: a.contactId, messageId: a.messageId })} className={row}><span className={`shrink-0 tabular-nums text-xs font-semibold ${a.date < today ? 'text-red-600' : a.date === today ? 'text-amber-600' : 'text-zinc-500'}`}>{a.date === today ? 'Auj.' : fmtDate(a.date, { day: 'numeric', month: 'short' })}</span><span className="truncate">{a.text}</span></button>)}
        </div>
      )}
      {pjs.length > 0 && (
        <div className="mt-2">
          <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">📎 Pièces jointes reçues cette semaine · {pjs.length}</div>
          {pjs.slice(0, 2).map((d) => <button key={d.id} onClick={() => onOpen({ kind: 'doc', id: d.id })} className={row}><Paperclip className="h-3.5 w-3.5 shrink-0 text-zinc-400" /><span className="truncate">{d.name}</span></button>)}
        </div>
      )}
    </div>
  );
}

function Assistant({ onOpen, onClose, overlay, ai, thread, onReply }) {
  const [msgs, setMsgs] = useState([{ role: 'ai', text: `Bonjour ${ME.name.split(' ')[0] || ''} ! Voici où vous en êtes. Posez-moi une question sur vos e-mails et documents.` }]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const end = useRef(null);
  useEffect(() => { if (end.current) end.current.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [msgs, busy]);

  const ask = async (text) => {
    if (!text.trim() || busy) return;
    const history = msgs.slice(-4).map((m) => `${m.role === 'me' ? 'Question' : 'Réponse'} : ${m.text}`).join('\n');
    setMsgs((m) => [...m, { role: 'me', text }]);
    setInput(''); setBusy(true);
    let rep = null;
    if (ai) {
      try {
        const { refs, contexte } = buildContext(`${text} ${msgs.filter((m) => m.role === 'me').slice(-1).map((m) => m.text).join(' ')}`);
        rep = parseAiAnswer(await ai({ question: text, contexte, historique: history, aujourdhui: todayISO() }), refs);
      } catch (e) { rep = null; }
    } else await new Promise((r) => setTimeout(r, 500));
    if (!rep) rep = answer(text);
    setMsgs((m) => [...m, { role: 'ai', ...rep }]);
    setBusy(false);
  };
  // Actions rapides sur le fil ouvert : IA si disponible, sinon calcul local
  const quick = async (kind) => {
    if (!thread || busy) return;
    if (kind === 'reply') { onReply(thread); return; }
    const c = thread;
    const label = kind === 'sum' ? `Résumer le fil avec ${c.name}` : `Extraire les tâches du fil avec ${c.name}`;
    setMsgs((m) => [...m, { role: 'me', text: label }]); setBusy(true);
    let rep = null;
    if (ai) {
      try {
        const { refs, contexte } = threadContext(c);
        const question = kind === 'sum'
          ? `Résume ce fil de discussion avec ${c.name} en 3 à 5 puces courtes : contexte, décisions, demandes en attente, prochaine étape.`
          : `Liste uniquement les tâches et échéances qui me concernent dans ce fil avec ${c.name}, une par puce, avec la date si elle est connue. S'il n'y en a aucune, dis-le.`;
        rep = parseAiAnswer(await ai({ question, contexte, historique: '', aujourdhui: todayISO() }), refs);
      } catch (e) { rep = null; }
    } else await new Promise((res) => setTimeout(res, 300));
    if (!rep) {
      if (kind === 'sum') rep = { text: c.summary || `Fil avec ${c.name} (${c.messages.length} mails).`, bullets: (c.keyPoints || []).length ? c.keyPoints : undefined, cards: [{ kind: 'message', contactId: c.id, messageId: lastMsg(c).id }] };
      else { const t = localTasks(c); rep = t.length ? { text: `${t.length} tâche${t.length > 1 ? 's' : ''} repérée${t.length > 1 ? 's' : ''} dans ce fil :`, bullets: t } : { text: 'Aucune tâche ni échéance repérée dans ce fil.' }; }
    }
    setMsgs((m) => [...m, { role: 'ai', ...rep }]); setBusy(false);
  };

  return (
    <aside className={`flex h-full w-full flex-col bg-white ${overlay ? '' : 'border-l border-zinc-200'}`}>
      <div className="flex items-center gap-2 border-b border-zinc-200 px-4 py-3">
        <span className="grid h-7 w-7 place-items-center rounded-md bg-blue-50 text-blue-600"><Sparkles className="h-4 w-4" /></span>
        <div className="leading-tight">
          <div className="text-sm font-semibold text-zinc-900">Assistant de recherche IA</div>
          <div className="text-xs text-zinc-500">{CONTACTS.reduce((s, c) => s + c.messages.length, 0)} e-mails · {DOCUMENTS.length} documents{ai ? ' · IA connectée' : ''}</div>
        </div>
        <button onClick={onClose} className="ml-auto rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100" aria-label="Replier l’assistant">{overlay ? <X className="h-5 w-5" /> : <PanelRightClose className="h-4 w-4" />}</button>
      </div>

      {!thread && <div className="border-b border-zinc-100 px-4 py-3">
        <div className="mb-2 text-xs font-medium text-zinc-500">Essayez</div>
        <div className="flex flex-col gap-1.5">
          {(CONTACTS.some((c) => c.id === 'sophie') ? SUGGESTIONS : LIVE_SUGGESTIONS).map((s) => (
            <button key={s} onClick={() => ask(s)} disabled={busy} className="rounded-lg border border-zinc-200 px-3 py-1.5 text-left text-sm text-zinc-700 hover:border-blue-300 hover:bg-blue-50 hover:text-zinc-900 disabled:opacity-50">{s}</button>
          ))}
        </div>
      </div>}

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
        <Briefing onOpen={onOpen} />
        {msgs.map((m, i) => (m.role === 'me' ? (
          <div key={i} className="flex justify-end"><div className="max-w-xs rounded-2xl rounded-br-md bg-zinc-100 px-3.5 py-2 text-sm text-zinc-900">{m.text}</div></div>
        ) : (
          <div key={i} className="space-y-2">
            <div className="flex gap-2"><Sparkles className="mt-1 h-3.5 w-3.5 shrink-0 text-blue-500" /><div className="whitespace-pre-line text-sm leading-relaxed text-zinc-800"><Rich text={m.text} /></div></div>
            {m.bullets && <ul className="ml-6 space-y-1 text-sm text-zinc-600">{m.bullets.map((b) => <li key={b} className="flex gap-2"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-zinc-400" /><span>{b}</span></li>)}</ul>}
            {m.cards && <div className="ml-6 space-y-1.5">{m.cards.map((c, j) => <ResultCard key={j} card={c} onOpen={onOpen} />)}</div>}
          </div>
        )))}
        {busy && <div className="flex items-center gap-2 text-sm text-zinc-500"><Loader2 className="h-3.5 w-3.5 animate-spin text-blue-500" />Analyse de vos e-mails…</div>}
        <div ref={end} />
      </div>

      <form onSubmit={(e) => { e.preventDefault(); ask(input); }} className="border-t border-zinc-200 p-3">
        {thread && (
          <div className="mb-2">
            <div className="mb-1.5 truncate text-xs text-zinc-500">Fil ouvert : <span className="font-medium text-zinc-700">{thread.name}</span></div>
            <div className="flex flex-wrap gap-1.5">
              {[['sum', '📝 Résumer le fil'], ['reply', '✍️ Rédiger une réponse'], ['tasks', '✅ Extraire les tâches']].map(([k, l]) => (
                <button key={k} type="button" onClick={() => quick(k)} disabled={busy} className="inline-flex h-8 items-center rounded-full border border-blue-200 bg-blue-50 px-3 text-xs font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-50">{l}</button>
              ))}
            </div>
          </div>
        )}
        <div className="flex items-center gap-2 rounded-xl border border-zinc-200 p-1.5 pl-3 focus-within:border-zinc-400 focus-within:ring-2 focus-within:ring-zinc-100">
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Posez une question…" className="h-8 w-full bg-transparent text-base text-zinc-900 outline-none placeholder:text-zinc-400 sm:text-sm" />
          <button type="submit" disabled={!input.trim() || busy} className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-zinc-900 text-white disabled:opacity-30" aria-label="Envoyer"><Send className="h-3.5 w-3.5" /></button>
        </div>
      </form>
    </aside>
  );
}

/* =========================================================================
   Connexion à Supabase
   ========================================================================= */
const CONFIG_KEY = 'clarimail-config';
const IA_KEY = 'clarimail-panneau-ia';
const SOURCE_KEY = 'clarimail-compte';
// Projet Supabase intégré à la version publiée (adresse et clé publique, sans danger) : sur un nouvel appareil, il suffit de se connecter
const DEFAULT_CONFIG = (typeof window !== 'undefined' && window.__CLARIMAIL_DEFAULT__ && window.__CLARIMAIL_DEFAULT__.url) ? window.__CLARIMAIL_DEFAULT__ : null;
const DEMO_KEY = 'clarimail-demo';
const readConfig = () => {
  try {
    const c = JSON.parse(localStorage.getItem(CONFIG_KEY));
    if (c) return c;
    if (DEFAULT_CONFIG && localStorage.getItem(DEMO_KEY) !== '1') return { url: DEFAULT_CONFIG.url, key: DEFAULT_CONFIG.key, name: '', gmail: '', outlook: '', n8n: '' };
    return null;
  } catch (e) { return null; }
};
const writeConfig = (c) => { try { if (c) { localStorage.setItem(CONFIG_KEY, JSON.stringify(c)); localStorage.removeItem(DEMO_KEY); } else { localStorage.removeItem(CONFIG_KEY); if (DEFAULT_CONFIG) localStorage.setItem(DEMO_KEY, '1'); } } catch (e) { /* stockage indisponible */ } };
const SYNC_FIELDS = ['name', 'gmail', 'outlook', 'n8n'];
// Session : renouvelée si elle expire dans moins de 2 minutes ; null si impossible (il faut se reconnecter)
const AUTH_ERR = /jwt|expired|session (clarimail )?(non reconnue|expirée)|invalid (token|claim)|\b401\b|not authenticated|refresh token/i;
async function freshSession(sb) {
  const { data } = await sb.auth.getSession();
  const s = data && data.session;
  if (!s) return null;
  if (s.expires_at && s.expires_at * 1000 - Date.now() < 120000) {
    const { data: d, error } = await sb.auth.refreshSession();
    return error || !d.session ? null : d.session;
  }
  return s;
}
let client = null; let clientKey = '';
const getClient = (cfg) => {
  if (!client || clientKey !== cfg.url + cfg.key) { client = createClient(cfg.url, cfg.key, { auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true } }); clientKey = cfg.url + cfg.key; }
  return client;
};

async function fetchAll(sb, table, select, build) {
  const rows = []; const size = 1000;
  for (let from = 0; ; from += size) {
    let q = sb.from(table).select(select);
    if (build) q = build(q);
    const { data, error } = await q.range(from, from + size - 1);
    if (error) throw new Error(`Table « ${table} » : ${error.message}`);
    rows.push(...data);
    if (data.length < size) return rows;
  }
}

const fill = (arr, items) => { arr.splice(0, arr.length, ...items); };

function applyRows({ contacts, messages, documents, actions }) {
  const docsByMsg = {};
  documents.forEach((d) => { if (d.message_id) (docsByMsg[d.message_id] = docsByMsg[d.message_id] || []).push(d.id); });
  const byContact = {};
  messages.forEach((m) => { (byContact[m.contact_id] = byContact[m.contact_id] || []).push(m); });

  const mapped = contacts.map((c) => {
    const ms = (byContact[c.id] || []).sort((a, b) => new Date(a.sent_at) - new Date(b.sent_at));
    if (!ms.length) return null;
    const last = ms[ms.length - 1];
    return {
      id: c.id,
      name: c.name || c.email,
      email: c.email,
      org: c.organisation || (c.email.split('@')[1] || ''),
      category: c.category,
      categoryManual: Boolean(c.category_manual),
      source: c.source || 'gmail',
      avatar: c.avatar || 'bg-slate-600',
      summary: c.summary || last.summary || last.subject || '',
      keywords: c.keywords || [],
      signature: '',
      keyPoints: ms.slice(-5).map((m) => m.summary).filter(Boolean),
      messages: ms.map((m) => ({
        id: m.id, from: m.direction === 'out' ? 'me' : 'them', date: m.sent_at, subject: m.subject || '(sans objet)',
        text: m.body_clean || '', quoted: m.quoted_text, signature: m.signature, webLink: m.web_link, attachments: docsByMsg[m.id], providerId: m.provider_message_id, summary: m.summary || '',
      })),
    };
  }).filter(Boolean);

  const contactIds = new Set(mapped.map((c) => c.id));
  const messageIds = new Set(messages.map((m) => m.id));
  const docs = documents.filter((d) => contactIds.has(d.contact_id)).map((d) => ({
    id: d.id,
    name: d.file_name || d.label || 'Document',
    kind: d.file_kind === 'image' ? 'image' : 'pdf',
    type: DOC_STYLE[d.doc_type] ? d.doc_type : 'Autres',
    contactId: d.contact_id,
    messageId: messageIds.has(d.message_id) ? d.message_id : null,
    date: d.doc_date || String(d.created_at).slice(0, 10),
    amount: d.amount_ttc == null ? null : Number(d.amount_ttc),
    label: d.label || d.file_name || 'Document',
    aiSummary: d.ai_summary || '',
    number: d.doc_number,
    storagePath: d.storage_path,
    supplier: d.supplier,
    rawLabel: d.label || '',
    currency: d.currency,
    live: true,
    lines: [['Fournisseur', d.supplier], ['Numéro', d.doc_number], ['Date du document', d.doc_date ? fmtDate(d.doc_date) : null], ['Devise', d.currency !== 'EUR' ? d.currency : null]]
      .filter(([, v]) => v != null && v !== ''),
  }));
  // Les pièces jointes filtrées ne doivent plus être référencées par les messages
  const docIds = new Set(docs.map((d) => d.id));
  mapped.forEach((c) => c.messages.forEach((m) => { if (m.attachments) m.attachments = m.attachments.filter((id) => docIds.has(id)); }));

  fill(CONTACTS, mapped);
  fill(DOCUMENTS, docs);
  renameDocs();
  fill(ACTIONS, actions
    .filter((a) => contactIds.has(a.contact_id) && messageIds.has(a.message_id))
    .map((a) => ({ id: a.id, date: a.due_date, text: a.text, done: a.done, contactId: a.contact_id, messageId: a.message_id })));
}

function loadDemoData() {
  fill(CONTACTS, DEMO_CONTACTS); fill(DOCUMENTS, DEMO_DOCUMENTS); fill(ACTIONS, DEMO_ACTIONS);
  renameDocs();
  Object.assign(ME, DEMO_ME);
}

/* ---------- Réglages de connexion ---------- */
function SettingsModal({ config, onSave, onDemo, onClose }) {
  const [f, setF] = useState({ url: '', key: '', name: '', gmail: '', outlook: '', n8n: '', ...(config || {}) });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    const url = f.url.trim().replace(/\/+$/, ''); const key = f.key.trim();
    if (!/^https:\/\/.+/.test(url)) return setErr('L’URL du projet doit commencer par https:// (ex. https://abcd1234.supabase.co).');
    if (/^sb_secret_/.test(key)) return setErr('C’est la clé SECRÈTE : ne la mettez jamais dans une page web. Utilisez la clé publishable (sb_publishable_…).');
    if (key.length < 20) return setErr('Collez la clé publishable complète (sb_publishable_…).');
    const n8n = f.n8n ? serviceUrl(f.n8n) : '';
    if (f.n8n && !n8n) return setErr('Adresse du service invalide : collez l’URL de votre script Google (…/exec) ou de votre n8n.');
    onSave({ ...f, url, key, n8n, name: f.name.trim(), gmail: f.gmail.trim().toLowerCase(), outlook: f.outlook.trim().toLowerCase() });
  };
  const field = (id, label, ph, hint, type = 'text') => (
    <div>
      <label htmlFor={`cfg-${id}`} className="block text-sm font-medium text-zinc-700">{label}</label>
      <input id={`cfg-${id}`} type={type} value={f[id]} onChange={set(id)} placeholder={ph} autoComplete="off" className="mt-1 h-10 w-full rounded-lg border border-zinc-200 px-3 text-base outline-none focus:border-zinc-400 focus:ring-2 focus:ring-zinc-200 sm:text-sm" />
      {hint && <p className="mt-1 text-xs text-zinc-500">{hint}</p>}
    </div>
  );
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40 p-3" onClick={onClose}>
      <form onSubmit={submit} className="max-h-full w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-semibold text-zinc-900"><Database className="h-4 w-4" />Connexion à Supabase</h2>
          <button type="button" onClick={onClose} className="rounded-md p-1 text-zinc-500 hover:bg-zinc-100" aria-label="Fermer"><X className="h-5 w-5" /></button>
        </div>
        <p className="mt-1 text-sm text-zinc-500">Supabase &gt; Project Settings &gt; API Keys. Ces réglages restent dans ce navigateur.</p>
        <div className="mt-4 space-y-3">
          {field('url', 'URL du projet', 'https://abcd1234.supabase.co')}
          {field('key', 'Clé publishable', 'sb_publishable_…', 'Jamais la clé secrète (sb_secret_…).')}
          {field('name', 'Votre nom', 'Alex Martin')}
          {field('gmail', 'Adresse Gmail (facultatif)', 'vous@gmail.com', null, 'email')}
          {field('outlook', 'Adresse Outlook (facultatif)', 'vous@entreprise.fr', null, 'email')}
          {field('n8n', 'Adresse du service Clarimail', 'https://script.google.com/macros/s/…/exec', 'Script Google (gratuit) ou n8n : sert à l’IA, à l’envoi des mails et aux pièces jointes.', 'url')}
        </div>
        {err && <p className="mt-3 flex gap-2 rounded-lg bg-red-50 p-2.5 text-sm text-red-700"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />{err}</p>}
        <div className="mt-5 flex flex-wrap gap-2">
          <button type="submit" className="h-10 flex-1 rounded-lg bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800">Enregistrer et se connecter</button>
          {config && <button type="button" onClick={onDemo} className="h-10 rounded-lg px-3 text-sm font-medium text-zinc-600 hover:bg-zinc-100">Revenir au mode démo</button>}
        </div>
      </form>
    </div>
  );
}

/* ---------- Écran de connexion ---------- */
const appUrl = () => `${location.origin}${location.pathname}`;
const GoogleG = () => (
  <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" /><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" /><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" /><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" /></svg>
);
const MicrosoftLogo = () => (
  <svg viewBox="0 0 23 23" className="h-5 w-5" aria-hidden="true"><path fill="#f35325" d="M1 1h10v10H1z" /><path fill="#81bc06" d="M12 1h10v10H12z" /><path fill="#05a6f0" d="M1 12h10v10H1z" /><path fill="#ffba08" d="M12 12h10v10H12z" /></svg>
);
const WEBMAILS = {
  outlook: { name: 'Outlook', domain: 'outlook.fr', color: '#0078d4', url: 'https://outlook.live.com/mail/', logo: true },
  orange: { name: 'Orange', domain: 'orange.fr', color: '#ff7900', url: 'https://messagerie.orange.fr/' },
  gmx: { name: 'GMX', domain: 'gmx.fr', color: '#1c449b', url: 'https://www.gmx.fr/' },
};
function LoginScreen({ config, onSettings, onDemo }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const [info, setInfo] = useState('');
  const [withPassword, setWithPassword] = useState(false);
  const [magic, setMagic] = useState(null); // 'orange' | 'gmx' : connexion par lien reçu dans la messagerie
  const [sent, setSent] = useState('');
  const sendMagic = async (e) => {
    e.preventDefault();
    const adr = email.trim();
    if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(adr)) { setErr('Adresse e-mail incomplète.'); return; }
    setBusy('magic'); setErr(''); setInfo(''); setSent('');
    const svc = [config && config.n8n, DEFAULT_CONFIG && DEFAULT_CONFIG.service].find(isAppsScript);
    if (svc) {
      try {
        const rep = await fetch(svc, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: JSON.stringify({ action: 'lien_connexion', adresse: adr, retour: appUrl() }) }).then((x) => x.json());
        if (rep && rep.ok) { setBusy(''); setSent(adr); return; }
        if (rep && rep.attendre) { setBusy(''); setErr('Un lien vient déjà d’être envoyé à cette adresse : regardez votre boîte de réception (ou patientez une minute).'); return; }
      } catch (x) { /* service injoignable : on tente Supabase */ }
    }
    const { error } = await getClient(config).auth.signInWithOtp({ email: adr, options: { shouldCreateUser: false, emailRedirectTo: appUrl() } });
    setBusy('');
    if (!error) { setSent(adr); return; }
    setErr(/signup|not allowed|not found/i.test(error.message) ? `Aucun compte Clarimail n’utilise ${adr}. Utilisez l’adresse avec laquelle votre compte a été créé.`
      : /rate|limit|seconds/i.test(error.message) ? 'Trop de demandes d’affilée : patientez une minute avant de redemander un lien.' : error.message);
  };
  const oauth = async (provider, label) => {
    setBusy(provider); setErr(''); setInfo('');
    const { error } = await getClient(config).auth.signInWithOAuth({ provider, options: { redirectTo: appUrl(), scopes: provider === 'azure' ? 'email' : undefined, queryParams: { prompt: 'select_account' } } });
    if (error) {
      setBusy('');
      setErr(/not enabled|unsupported provider/i.test(error.message) ? `La connexion avec ${label} n’est pas encore activée dans Supabase (voir le guide). En attendant, utilisez « Se connecter avec un mot de passe ».` : error.message);
    }
  };
  const submit = async (e) => {
    e.preventDefault(); setBusy('password'); setErr(''); setInfo('');
    const { error } = await getClient(config).auth.signInWithPassword({ email: email.trim(), password });
    setBusy('');
    if (error) setErr(error.message === 'Invalid login credentials' ? 'E-mail ou mot de passe incorrect. Utilisez « Mot de passe oublié » pour en choisir un nouveau.' : /fetch|network/i.test(error.message) ? 'Supabase est injoignable depuis cette page. Vérifiez l’URL du projet ; sur claude.ai, utilisez plutôt la version hébergée sur GitHub Pages.' : error.message);
  };
  const forgot = async () => {
    if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(email.trim())) { setErr('Tapez d’abord votre adresse e-mail ci-dessus.'); return; }
    setBusy('reset'); setErr(''); setInfo('');
    const { error } = await getClient(config).auth.resetPasswordForEmail(email.trim(), { redirectTo: appUrl() });
    setBusy('');
    if (error) setErr(error.message); else setInfo(`Un lien pour choisir un nouveau mot de passe vient d’être envoyé à ${email.trim()}. Ouvrez-le sur cet appareil.`);
  };
  const big = 'inline-flex h-12 w-full items-center justify-center gap-3 rounded-xl border text-[15px] font-semibold transition-colors disabled:opacity-60';
  return (
    <div className="grid min-h-dvh place-items-center bg-zinc-50 p-4 font-sans text-zinc-900 antialiased" style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))', paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}>
      <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2.5"><Logo /><div className="text-lg font-semibold">Clarimail</div></div>
        <h1 className="mt-5 text-xl font-semibold tracking-tight">Connexion</h1>
        <p className="mt-1 text-sm text-zinc-500">Choisissez votre messagerie : vous serez redirigé vers sa page de connexion.</p>

        <div className="mt-5 space-y-2.5">
          <button type="button" onClick={() => oauth('google', 'Google')} disabled={Boolean(busy)} className={`${big} border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-50`}>
            {busy === 'google' ? <Loader2 className="h-5 w-5 animate-spin" /> : <GoogleG />}Continuer avec Google (Gmail)
          </button>
          {Object.entries(WEBMAILS).map(([id, w]) => (
            <button key={id} type="button" aria-expanded={magic === id} onClick={() => { setMagic(magic === id ? null : id); setWithPassword(false); setSent(''); setErr(''); setInfo(''); }} disabled={busy === 'magic'} className={`${big} ${magic === id ? 'border-zinc-900 ring-1 ring-zinc-900' : 'border-zinc-300'} bg-white text-zinc-900 hover:bg-zinc-50`}>
              {w.logo ? <MicrosoftLogo /> : <span className="grid h-6 w-6 place-items-center rounded-md text-white" style={{ background: w.color }}><Mail className="h-3.5 w-3.5" /></span>}Continuer avec {w.logo ? 'Microsoft (Outlook)' : w.name}
            </button>
          ))}
          {!withPassword && (
            <button type="button" onClick={() => { setWithPassword(true); setMagic(null); setSent(''); }} disabled={Boolean(busy)} className={`${big} border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100`}>
              <Mail className="h-5 w-5" />Autre : e-mail et mot de passe
            </button>
          )}
        </div>

        {magic && !sent && (
          <form onSubmit={sendMagic} className="mt-4 border-t border-zinc-200 pt-4">
            <p className="text-sm text-zinc-600">{WEBMAILS[magic].name} ne propose pas de connexion directe : Clarimail vous envoie un <b>lien de connexion</b> dans votre messagerie {WEBMAILS[magic].name}. Il suffit de l’ouvrir.</p>
            <label htmlFor="magic-email" className="mt-3 block text-sm font-medium text-zinc-700">Votre adresse {WEBMAILS[magic].name}</label>
            <input id="magic-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder={`prenom.nom@${WEBMAILS[magic].domain}`} className="mt-1 h-11 w-full rounded-lg border border-zinc-200 px-3 text-base outline-none focus:border-zinc-400 focus:ring-2 focus:ring-zinc-200" />
            <button type="submit" disabled={Boolean(busy)} className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-zinc-900 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60">{busy === 'magic' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}Recevoir mon lien de connexion</button>
          </form>
        )}
        {magic && sent && (
          <div className="mt-4 border-t border-zinc-200 pt-4">
            <p className="flex gap-2 rounded-lg bg-emerald-50 p-2.5 text-sm text-emerald-700"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /><span>Lien envoyé à <b>{sent}</b>. Ouvrez le mail « Votre lien de connexion Clarimail » et touchez le bouton <b>Se connecter à Clarimail</b>. Le lien est valable 1 heure.</span></p>
            <a href={WEBMAILS[magic].url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl text-[15px] font-semibold text-white" style={{ background: WEBMAILS[magic].color }}>Ouvrir ma messagerie {WEBMAILS[magic].name}<ExternalLink className="h-4 w-4" /></a>
            <button type="button" onClick={() => setSent('')} className="mt-2 w-full text-center text-sm text-zinc-600 hover:text-zinc-900 hover:underline">Rien reçu ? Renvoyer le lien</button>
          </div>
        )}
        {withPassword && (
          <form onSubmit={submit} className="mt-4 border-t border-zinc-200 pt-4">
            <label htmlFor="login-email" className="block text-sm font-medium text-zinc-700">E-mail</label>
            <input id="login-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" className="mt-1 h-11 w-full rounded-lg border border-zinc-200 px-3 text-base outline-none focus:border-zinc-400 focus:ring-2 focus:ring-zinc-200" />
            <label htmlFor="login-pass" className="mt-3 block text-sm font-medium text-zinc-700">Mot de passe</label>
            <input id="login-pass" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" className="mt-1 h-11 w-full rounded-lg border border-zinc-200 px-3 text-base outline-none focus:border-zinc-400 focus:ring-2 focus:ring-zinc-200" />
            <button type="submit" disabled={Boolean(busy)} className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-zinc-900 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60">{busy === 'password' && <Loader2 className="h-4 w-4 animate-spin" />}Se connecter</button>
            <button type="button" onClick={forgot} disabled={Boolean(busy)} className="mt-2 w-full text-center text-sm text-zinc-600 hover:text-zinc-900 hover:underline">{busy === 'reset' ? 'Envoi…' : 'Mot de passe oublié ?'}</button>
          </form>
        )}
        {err && <p className="mt-3 flex gap-2 rounded-lg bg-red-50 p-2.5 text-sm text-red-700"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />{err}</p>}
        {info && <p className="mt-3 flex gap-2 rounded-lg bg-emerald-50 p-2.5 text-sm text-emerald-700"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />{info}</p>}
        <div className="mt-5 flex justify-between text-sm">
          <button type="button" onClick={onSettings} className="text-zinc-600 hover:text-zinc-900 hover:underline">{DEFAULT_CONFIG ? 'Réglages avancés' : 'Modifier la connexion'}</button>
          <button type="button" onClick={onDemo} className="text-zinc-600 hover:text-zinc-900 hover:underline">Voir la démo</button>
        </div>
      </div>
    </div>
  );
}
// Après le lien « mot de passe oublié » : choisir le nouveau mot de passe
function NewPasswordModal({ config, onDone }) {
  const [pw, setPw] = useState(''); const [pw2, setPw2] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const save = async (e) => {
    e.preventDefault();
    if (pw.length < 8) { setErr('8 caractères minimum.'); return; }
    if (pw !== pw2) { setErr('Les deux mots de passe sont différents.'); return; }
    setBusy(true);
    const { error } = await getClient(config).auth.updateUser({ password: pw });
    setBusy(false);
    if (error) setErr(error.message); else onDone();
  };
  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-black bg-opacity-40 p-4">
      <form onSubmit={save} className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
        <h2 className="text-lg font-semibold text-zinc-900">Nouveau mot de passe</h2>
        <input type="password" autoFocus value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" placeholder="Nouveau mot de passe" aria-label="Nouveau mot de passe" className="mt-4 h-11 w-full rounded-lg border border-zinc-200 px-3 text-base outline-none focus:ring-2 focus:ring-zinc-200" />
        <input type="password" value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" placeholder="Confirmer" aria-label="Confirmer le mot de passe" className="mt-2 h-11 w-full rounded-lg border border-zinc-200 px-3 text-base outline-none focus:ring-2 focus:ring-zinc-200" />
        {err && <p className="mt-2 text-sm text-red-700">{err}</p>}
        <button type="submit" disabled={busy} className="mt-4 h-11 w-full rounded-lg bg-zinc-900 text-sm font-medium text-white disabled:opacity-60">{busy ? 'Enregistrement…' : 'Enregistrer'}</button>
      </form>
    </div>
  );
}

/* =========================================================================
   Application
   ========================================================================= */
renameDocs();

export default function Clarimail() {
  const [config, setConfig] = useState(readConfig);
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(() => !readConfig());
  const [version, setVersion] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [settings, setSettings] = useState(false);
  const [tab, setTab] = useState('contacts');
  const [query, setQuery] = useState('');
  const [source, setSourceState] = useState(() => { try { const v = localStorage.getItem(SOURCE_KEY); return ['gmail', 'outlook'].includes(v) ? v : 'all'; } catch (e) { return 'all'; } });
  const setSource = (v) => { setSourceState(v); try { localStorage.setItem(SOURCE_KEY, v); } catch (e) { /* stockage indisponible */ } };
  const [selected, setSelected] = useState(null);
  const [highlight, setHighlight] = useState(null);
  const [preview, setPreview] = useState(null);
  const [side, setSide] = useState(null); // { ids, current, msgId } : pièces jointes affichées à droite
  const [confirm, setConfirm] = useState(null);
  const [wide, setWide] = useState(() => (typeof window === 'undefined' ? true : window.innerWidth >= 1024));
  const [phone, setPhone] = useState(() => (typeof window === 'undefined' ? false : window.innerWidth < 768));
  // Panneau IA : ouvert/fermé mémorisé (ouverture auto seulement sur grand écran)
  const [assistant, setAssistant] = useState(() => {
    if (typeof window === 'undefined') return true;
    let v = null; try { v = localStorage.getItem(IA_KEY); } catch (e) { /* stockage indisponible */ }
    return window.innerWidth >= 1024 && v !== '0';
  });
  const toggleAssistant = (v) => setAssistant((cur) => {
    const next = typeof v === 'boolean' ? v : !cur;
    if (window.innerWidth >= 1024) { try { localStorage.setItem(IA_KEY, next ? '1' : '0'); } catch (e) { /* stockage indisponible */ } }
    return next;
  });
  const [nav, setNav] = useState(false);
  const [adding, setAdding] = useState(false);
  const [toast, setToast] = useState(null);
  const [theme, setTheme] = useState(readTheme);
  const [recovery, setRecovery] = useState(false);
  const [authLost, setAuthLost] = useState(false);
  const [spamCount, setSpamCount] = useState(0);
  const [promoCount, setPromoCount] = useState(0);
  const [trashCount, setTrashCount] = useState(0);
  useEffect(() => {
    applyTheme(theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* stockage indisponible */ }
    if (theme !== 'auto' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const f = () => applyTheme('auto');
    mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, [theme]);
  const cycleTheme = () => { const n = document.documentElement.classList.contains('dark') ? 'light' : 'dark'; setTheme(n); notify(THEMES[n].label); };
  const [demoAccounts, setDemoAccounts] = useState([
    { label: 'Gmail', address: DEMO_ME.gmail, color: 'bg-red-500', source: 'gmail' },
    { label: 'Outlook', address: DEMO_ME.outlook, color: 'bg-sky-600', source: 'outlook' },
  ]);
  const [scan, setScan] = useState({ running: false, progress: 0, label: '', current: null, last: 'Dernier scan : il y a 8 min' });
  const toastTimer = useRef(null);
  const lastLoadRef = useRef(0);
  const live = Boolean(config && session);
  // Liens temporaires (15 min) vers les fichiers stockés, pour l'aperçu
  fileUrlGetter = live ? async (path) => {
    const { data, error } = await getClient(config).storage.from('pieces-jointes').createSignedUrl(path, 900);
    if (error) throw new Error(error.message);
    return data.signedUrl;
  } : null;
  fileDownloadGetter = live ? async (path, name) => {
    const { data, error } = await getClient(config).storage.from('pieces-jointes').createSignedUrl(path, 300, { download: name || true });
    if (error) throw new Error(error.message);
    return data.signedUrl;
  } : null;

  useEffect(() => {
    const r = () => { setWide(window.innerWidth >= 1024); setPhone(window.innerWidth < 768); };
    window.addEventListener('resize', r);
    return () => window.removeEventListener('resize', r);
  }, []);

  const notify = (t) => { setToast(t); clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setToast(null), Math.max(3000, String(t).length * 55)); };

  // Mode démo ou mode Supabase selon la configuration enregistrée
  useEffect(() => {
    setSelected(null); setPreview(null);
    if (!config) { loadDemoData(); loadSeen(true); setSession(null); setAuthReady(true); setVersion((v) => v + 1); return undefined; }
    Object.assign(ME, { name: config.name || 'Moi', gmail: config.gmail || '', outlook: config.outlook || '' });
    fill(CONTACTS, []); fill(DOCUMENTS, []); fill(ACTIONS, []); setVersion((v) => v + 1);
    const sb = getClient(config);
    let alive = true;
    const jeton = new URLSearchParams(location.search).get('jeton');
    const debut = jeton
      ? sb.auth.verifyOtp({ token_hash: jeton, type: 'email' }).then(({ error }) => {
        history.replaceState(null, '', appUrl());
        if (error) notify('⚠️ Ce lien de connexion a expiré ou a déjà servi. Demandez-en un nouveau.');
      })
      : Promise.resolve();
    debut.then(() => sb.auth.getSession()).then(({ data }) => { if (alive) { setSession(data.session); setAuthReady(true); } });
    const { data: sub } = sb.auth.onAuthStateChange((ev, s) => { if (!alive) return; setSession(s); if (ev === 'PASSWORD_RECOVERY') setRecovery(true); if (s && (ev === 'TOKEN_REFRESHED' || ev === 'SIGNED_IN')) setAuthLost(false); });
    return () => { alive = false; sub.subscription.unsubscribe(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config ? `${config.url}|${config.key}` : '']);
  useEffect(() => { if (config) Object.assign(ME, { name: config.name || 'Moi', gmail: config.gmail || '', outlook: config.outlook || '' }); }, [config]);
  // Réglages partagés entre appareils : rangés dans le compte (métadonnées Supabase)
  const syncedRef = useRef(false);
  useEffect(() => {
    if (!config || !session) { syncedRef.current = false; return; }
    const meta = (session.user && session.user.user_metadata && session.user.user_metadata.clarimail) || {};
    if (!syncedRef.current) {
      syncedRef.current = true;
      if (meta.archives && typeof meta.archives === 'object') {
        Object.entries(meta.archives).forEach(([id, d]) => { if (!ARCHIVES[id] || d > ARCHIVES[id]) ARCHIVES[id] = d; });
        saveArchives(); setVersion((v) => v + 1);
      }
      const merged = { ...config };
      let changed = false;
      SYNC_FIELDS.forEach((k) => { if (!merged[k] && meta[k]) { merged[k] = meta[k]; changed = true; } });
      if (changed) { writeConfig(merged); setConfig(merged); return; }
    }
    const toPush = {};
    SYNC_FIELDS.forEach((k) => { if (config[k] && config[k] !== meta[k]) toPush[k] = config[k]; });
    if (Object.keys(toPush).length) getClient(config).auth.updateUser({ data: { clarimail: { ...meta, ...toPush } } }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session && session.user && session.user.id, config && config.n8n, config && config.name, config && config.gmail, config && config.outlook]);

  const load = async (silent, retried = false) => {
    if (!config) return;
    lastLoadRef.current = Date.now();
    const sb = getClient(config);
    setLoading(true); setLoadError(null);
    try {
      const [contacts, messages, documents, actions] = await Promise.all([
        fetchAll(sb, 'contacts', '*'),
        fetchAll(sb, 'messages', 'id,contact_id,source,provider_message_id,direction,subject,sent_at,body_clean,quoted_text,signature,summary,web_link', (q) => q.order('sent_at')),
        fetchAll(sb, 'documents', '*'),
        fetchAll(sb, 'actions', '*'),
      ]);
      applyRows({ contacts, messages, documents, actions });
      loadSeen(false);
      setVersion((v) => v + 1);
      setScan((s) => ({ ...s, last: `Mis à jour à ${fmtTime(new Date())}` }));
      if (!silent) notify(`${messages.length} e-mails et ${documents.length} documents chargés`);
    } catch (e) {
      const msg = e.message || String(e);
      if (AUTH_ERR.test(msg) || e.status === 401 || e.code === 'PGRST301') {
        if (!retried) { const { data: d, error } = await sb.auth.refreshSession(); if (!error && d.session) { setLoading(false); load(silent, true); return; } }
        setAuthLost(true);
      } else setLoadError(msg);
    } finally {
      setLoading(false);
    }
  };
  // Retour sur l'onglet / l'appli après une mise en veille : on vérifie la session tout de suite
  useEffect(() => {
    if (!live) return undefined;
    const check = () => {
      if (document.visibilityState !== 'visible') return;
      freshSession(getClient(config)).then((s) => { if (!s) setAuthLost(true); }).catch(() => {});
    };
    document.addEventListener('visibilitychange', check);
    window.addEventListener('online', check);
    return () => { document.removeEventListener('visibilitychange', check); window.removeEventListener('online', check); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live, config && config.url]);
  const reconnect = async () => {
    try { await getClient(config).auth.signOut({ scope: 'local' }); } catch (e) { /* déjà déconnecté */ }
    setAuthLost(false); setSession(null);
  };

  // Chargement après connexion + mise à jour en temps réel
  useEffect(() => {
    if (!live) return undefined;
    load(true);
    const sb = getClient(config);
    let t = null;
    const channel = sb.channel('clarimail-messages')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, () => {
        clearTimeout(t);
        t = setTimeout(() => { if (Date.now() - lastLoadRef.current < 6000) return; load(true).then(() => notify('Nouvel e-mail classé')); }, 2500);
      })
      .subscribe();
    return () => { clearTimeout(t); sb.removeChannel(channel); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live]);

  const contacts = useMemo(() => CONTACTS.filter((c) => source === 'all' || c.source === source), [source, version]);
  const docs = useMemo(() => DOCUMENTS.filter((d) => { const c = contactById(d.contactId); return c && (source === 'all' || c.source === source); }), [source, version]);
  const todos = useMemo(() => ACTIONS.filter((a) => { const c = contactById(a.contactId); return c && (source === 'all' || c.source === source); }), [source, version]);
  const sentList = useMemo(() => contacts.flatMap((c) => c.messages.filter((m) => m.from === 'me').map((m) => ({ c, m }))).sort((x, y) => new Date(y.m.date) - new Date(x.m.date)), [contacts, version]);
  const counts = useMemo(() => {
    const pending = todos.filter((a) => !a.done);
    const week = addDaysISO(todayISO(), 7);
    return { threads: contacts.length, unread: contacts.filter(isNew).length, docs: docs.length, todo: pending.length, urgent: pending.filter((a) => a.date && a.date <= week).length, spam: spamCount, promo: promoCount, trash: trashCount, sent: sentList.length };
  }, [contacts, docs, todos, version, spamCount, promoCount, trashCount, sentList]);
  // Nombre de nouveaux mails dans le titre de l'onglet : « Clarimail (2) »
  useEffect(() => { document.title = counts.unread > 0 ? `Clarimail (${counts.unread})` : 'Clarimail'; }, [counts.unread]);

  // Cocher / décocher une échéance (enregistré dans Supabase en mode connecté)
  const toggleAction = async (a) => {
    a.done = !a.done; setVersion((v) => v + 1);
    if (!live) { notify(a.done ? 'Échéance marquée comme faite' : 'Échéance remise à faire'); return; }
    const { error } = await getClient(config).from('actions').update({ done: a.done }).eq('id', a.id);
    if (error) { a.done = !a.done; setVersion((v) => v + 1); notify(`Enregistrement impossible : ${error.message}`); }
    else notify(a.done ? 'Échéance marquée comme faite' : 'Échéance remise à faire');
  };

  // Corriger la catégorie d'un contact
  const setCategory = async (c, cat) => {
    const before = [c.category, c.categoryManual];
    c.category = cat; c.categoryManual = true; setVersion((v) => v + 1);
    if (!live) { notify(`${c.name} rangé dans « ${cat} »`); return; }
    const { error } = await getClient(config).from('contacts').update({ category: cat, category_manual: true }).eq('id', c.id);
    if (error) {
      [c.category, c.categoryManual] = before; setVersion((v) => v + 1);
      notify(/category_manual/.test(error.message) ? 'Lancez d’abord la mise à jour SQL du guide (colonne category_manual)' : `Enregistrement impossible : ${error.message}`);
    } else notify(`${c.name} rangé dans « ${cat} »`);
  };

  const liveAccounts = useMemo(() => {
    if (!config) return [];
    const last = (src) => { const ds = CONTACTS.filter((c) => c.source === src).map((c) => lastMsg(c).date).sort(); return ds.length ? ds[ds.length - 1] : null; };
    return [
      config.gmail ? { label: 'Gmail', address: config.gmail, color: 'bg-red-500', source: 'gmail' } : null,
      config.outlook ? { label: 'Outlook', address: config.outlook, color: 'bg-sky-600', source: 'outlook' } : null,
    ].filter(Boolean).map((a) => ({ ...a, lastDate: last(a.source) }));
  }, [config, version]);
  const accounts = live ? liveAccounts : demoAccounts;

  const runScan = async () => {
    if (scan.running) return;
    if (live) {
      setScan((s) => ({ ...s, running: true, progress: 50, label: 'Lecture de la base Supabase…', current: null }));
      await load();
      setScan((s) => ({ ...s, running: false, progress: 100, label: '' }));
      return;
    }
    const steps = accounts.map((a) => ({ a, n: CONTACTS.filter((c) => c.source === a.source).reduce((s, c) => s + c.messages.length, 0) }));
    const total = steps.reduce((s, x) => s + x.n, 0);
    steps.forEach((x, i) => {
      setTimeout(() => setScan((s) => ({ ...s, running: true, current: x.a.address, progress: Math.round(((i + 0.5) / steps.length) * 100), label: `Analyse de ${x.a.label}… ${x.n} message${x.n > 1 ? 's' : ''}` })), i * 800);
    });
    setTimeout(() => {
      setScan({ running: false, progress: 100, label: '', current: null, last: 'Dernier scan : à l’instant' });
      notify(`Scan terminé · ${total} e-mails analysés, ${DOCUMENTS.length} pièces jointes à jour`);
    }, steps.length * 800 + 400);
  };

  const addAccount = (acc) => {
    setDemoAccounts((a) => [...a, { ...acc, source: null }]);
    setAdding(false);
    notify(`${acc.label} connecté (${acc.address}) — aucun e-mail à classer pour l’instant`);
  };

  const saveConfig = (c) => {
    writeConfig(c); setSettings(false);
    if (config && config.url === c.url && config.key === c.key) { setConfig(c); setVersion((v) => v + 1); notify('Réglages enregistrés'); return; }
    setAuthReady(false); setSession(null); setConfig(c);
  };
  const goDemo = async () => {
    if (config) { try { await getClient(config).auth.signOut(); } catch (e) { /* déjà déconnecté */ } }
    writeConfig(null); setSettings(false); setConfig(null);
  };
  // Depuis la démo : aller à l'écran de connexion (projet intégré) ou aux réglages
  const goConnect = () => {
    setNav(false);
    if (DEFAULT_CONFIG) { try { localStorage.removeItem(DEMO_KEY); } catch (e) { /* stockage indisponible */ } setAuthReady(false); setSession(null); setConfig(readConfig()); }
    else setSettings(true);
  };
  const logout = async () => { await getClient(config).auth.signOut(); setSession(null); };

  const select = (id, msgId) => {
    setSelected(id); setHighlight(msgId);
    if (id !== selected) setSide(null);
    if (id) { markSeen(contactById(id)); setVersion((v) => v + 1); }
  };
  const openAttachments = (ids, current, msgId) => { setSide({ ids, current, msgId }); setHighlight(null); };

  // ---- Suppression (dans Clarimail seulement : rien n'est touché dans Gmail ou Outlook)
  const removeLocally = (pred) => {
    const msgIds = new Set();
    CONTACTS.forEach((c) => c.messages.forEach((m) => { if (pred(c, m)) msgIds.add(m.id); }));
    CONTACTS.forEach((c) => { c.messages = c.messages.filter((m) => !msgIds.has(m.id)); });
    fill(CONTACTS, CONTACTS.filter((c) => c.messages.length));
    fill(DOCUMENTS, DOCUMENTS.filter((d) => !msgIds.has(d.messageId) && contactById(d.contactId)));
    fill(ACTIONS, ACTIONS.filter((a) => !msgIds.has(a.messageId) && contactById(a.contactId)));
  };
  const runDelete = async ({ docFilter, table, id, localPred, done, gmailIds = [], trashItems = [] }) => {
    setConfirm((x) => x && { ...x, busy: true });
    try {
      if (live) {
        // Le mail part aussi dans la corbeille de Gmail (restaurable depuis l'onglet Corbeille)
        const ids = gmailIds.filter(Boolean);
        if (ids.length && isAppsScript(config && config.n8n)) { await callN8n({ action: 'corbeille_mettre', ids }); setTrashCount((n) => n + 1); }
        const sb = getClient(config);
        const paths = DOCUMENTS.filter(docFilter).map((d) => d.storagePath).filter(Boolean);
        if (paths.length) await sb.storage.from('pieces-jointes').remove(paths);
        const q = sb.from(table).delete();
        const { data, error } = await (Array.isArray(id) ? q.in('id', id) : q.eq('id', id)).select('id');
        if (error) throw new Error(error.message);
        if (!data || !data.length) throw new Error('la base a refusé la suppression : lancez d’abord la mise à jour SQL du guide (droits de suppression)');
        await load(true);
      } else {
        trashItems.forEach((t) => DEMO_TRASH.unshift(t));
        if (trashItems.length) setTrashCount((n) => n + 1);
        removeLocally(localPred);
        setVersion((v) => v + 1);
      }
      setSide(null); setConfirm(null);
      done();
    } catch (e) {
      setConfirm(null);
      notify(`Suppression impossible : ${e.message || e}`);
    }
  };
  const toTrashItem = (c, m) => ({ id: `tr-${m.id}`, de: c.name, email: c.email, sujet: m.subject, extrait: String(m.text || '').slice(0, 200), date: m.date, n: 1, nonLu: false });
  const viaTrash = !live || isAppsScript(config && config.n8n);
  const askDeleteMessage = (c, m) => setConfirm({
    title: 'Mettre ce mail à la corbeille ?',
    text: viaTrash
      ? `« ${m.subject} » ira dans la Corbeille (Clarimail et Gmail). Vous pourrez le restaurer depuis l’onglet Corbeille jusqu’au prochain vidage.`
      : `« ${m.subject} » sera retiré de Clarimail, avec ses pièces jointes et ses échéances. Il reste intact dans ${c.source === 'outlook' ? 'Outlook' : 'Gmail'}.`,
    label: viaTrash ? 'Mettre à la corbeille' : 'Supprimer le mail',
    run: () => runDelete({
      docFilter: (d) => d.messageId === m.id, table: 'messages', id: m.id,
      localPred: (_c, x) => x.id === m.id,
      gmailIds: [m.providerId], trashItems: [toTrashItem(c, m)],
      done: () => { if (c.messages.length <= 1) select(null, null); notify(viaTrash ? 'Mail mis à la corbeille' : 'Mail supprimé de Clarimail (toujours présent dans votre boîte)'); },
    }),
  });
  const askDeleteThread = (c) => setConfirm({
    title: 'Mettre toute la discussion à la corbeille ?',
    text: viaTrash
      ? `Les ${c.messages.length} mail${c.messages.length > 1 ? 's' : ''} avec ${c.name} iront dans la Corbeille (Clarimail et Gmail). Vous pourrez les restaurer depuis l’onglet Corbeille jusqu’au prochain vidage.`
      : `Les ${c.messages.length} mail${c.messages.length > 1 ? 's' : ''} avec ${c.name} seront retirés de Clarimail, avec leurs pièces jointes et échéances. Rien n’est supprimé dans votre boîte mail.`,
    label: viaTrash ? 'Mettre à la corbeille' : 'Supprimer la discussion',
    run: () => runDelete({
      docFilter: (d) => d.contactId === c.id, table: 'contacts', id: c.id,
      localPred: (x) => x.id === c.id,
      gmailIds: c.messages.map((m) => m.providerId), trashItems: c.messages.map((m) => toTrashItem(c, m)),
      done: () => { select(null, null); notify(viaTrash ? `Discussion avec ${c.name} mise à la corbeille` : `Discussion avec ${c.name} supprimée de Clarimail`); },
    }),
  });
  const askDeleteThreads = (list, after) => {
    if (!list.length) return;
    const n = list.reduce((t, c) => t + c.messages.length, 0);
    const ids = list.map((c) => c.id);
    setConfirm({
      title: `Mettre ${list.length} discussion${list.length > 1 ? 's' : ''} à la corbeille ?`,
      text: viaTrash
        ? `${n} mail${n > 1 ? 's' : ''} (${list.slice(0, 3).map((c) => c.name).join(', ')}${list.length > 3 ? '…' : ''}) iront dans la Corbeille (Clarimail et Gmail). Vous pourrez les restaurer depuis l’onglet Corbeille jusqu’au prochain vidage.`
        : `${n} mail${n > 1 ? 's' : ''} seront retirés de Clarimail, avec leurs pièces jointes et échéances. Rien n’est supprimé dans votre boîte mail.`,
      label: viaTrash ? 'Mettre à la corbeille' : 'Supprimer',
      run: () => runDelete({
        docFilter: (d) => ids.includes(d.contactId), table: 'contacts', id: ids,
        localPred: (x) => ids.includes(x.id),
        gmailIds: list.flatMap((c) => c.messages.map((m) => m.providerId)), trashItems: list.flatMap((c) => c.messages.map((m) => toTrashItem(c, m))),
        done: () => { if (ids.includes(selected)) select(null, null); if (after) after(); notify(`${list.length} discussion${list.length > 1 ? 's mises' : ' mise'} à la corbeille`); },
      }),
    });
  };
  // ---- Téléchargement des pièces jointes
  const downloadDocs = async (ids) => {
    const list = ids.map(docById).filter(Boolean);
    if (live && !config.n8n && list.some((d) => !d.storagePath)) { setAskN8n({ retry: { kind: 'download', ids } }); return; }
    let last = null;
    for (let i = 0; i < list.length; i += 1) {
      if (i) await new Promise((r) => setTimeout(r, 700)); // laisse le navigateur enchaîner les téléchargements
      last = await downloadDoc(list[i]);
      if (!last.ok) break;
    }
    if (last) notify(last.ok && list.length > 1 ? `${list.length} pièces jointes téléchargées` : last.text);
  };

  // ---- Réponses proposées par l'IA (via le workflow n8n « Clarimail - Reponses »)
  const callN8n = async (payload, hook = 'clarimail-reponse', retried = false) => {
    const script = isAppsScript(config.n8n);
    const base = String(config.n8n || '').trim().replace(/\/webhook.*$/, '').replace(/\/+$/, '');
    const url = script ? base : `${base}/webhook/${hook}`;
    const sess = await freshSession(getClient(config));
    if (!sess) { setAuthLost(true); throw new Error('session expirée : cliquez sur « Reconnecter le compte »'); }
    let r;
    try {
      r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: JSON.stringify({ ...payload, hook, token: sess.access_token, apikey: config.key }) });
    } catch (e) { throw new Error(script ? 'le script Google ne répond pas : vérifiez l’adresse dans Réglages et que le déploiement autorise « Tout le monde »' : 'n8n est injoignable : vérifiez l’adresse dans Réglages et que le workflow « Clarimail - Reponses » est publié'); }
    if (r.status === 404) throw new Error(`workflow « ${hook === 'clarimail-fichier' ? 'Clarimail - Fichiers' : 'Clarimail - Reponses'} » introuvable : importez-le dans n8n puis cliquez sur Publish`);
    const j = await r.json().catch(() => null);
    if (!j) throw new Error(script ? 'réponse inattendue du script Google : redéployez-le (Déployer > Gérer les déploiements) avec l’accès « Tout le monde »' : `réponse inattendue de n8n (code ${r.status})`);
    if (r.status === 401 || (!j.ok && AUTH_ERR.test(String(j.erreur || '')))) {
      // jeton refusé : un renouvellement, puis une seule nouvelle tentative
      if (!retried) { const { data: d, error } = await getClient(config).auth.refreshSession(); if (!error && d.session) return callN8n(payload, hook, true); }
      setAuthLost(true);
      throw new Error('session expirée : cliquez sur « Reconnecter le compte »');
    }
    if (!j.ok) {
      const e = String(j.erreur || 'erreur dans n8n').replace(/\s*\[line \d+\]\s*$/, '');
      if (!script && /payment required|402|credit|quota|billing/i.test(e)) throw new Error('n8n refuse l’appel à Claude (crédits IA épuisés ou modèle non inclus). Dans le bloc « Claude - proposer », choisissez le même modèle que dans « Claude - tri », ou utilisez une clé API Anthropic');
      throw new Error(e);
    }
    return j;
  };
  // Relève des nouveaux mails toutes les 10 secondes tant que Clarimail est ouvert (service Google Apps Script)
  useEffect(() => {
    if (!live || !isAppsScript(config && config.n8n)) return undefined;
    let busy = false; let stop = false; let lastTick = 0; let lastActive = Date.now();
    const active = () => { lastActive = Date.now(); };
    const tick = async () => {
      if (busy || stop || document.hidden) return;
      // Sans activité depuis 5 min : une relève par minute seulement (économise les quotas Gmail et la batterie)
      if (Date.now() - lastActive > 300000 && Date.now() - lastTick < 60000) return;
      busy = true; lastTick = Date.now();
      try { const j = await callN8n({ action: 'sync' }); if (!stop && j.nouveaux > 0) { await load(true); notify(j.nouveaux > 1 ? `${j.nouveaux} nouveaux e-mails classés` : 'Nouvel e-mail classé'); } }
      catch (e) { /* on réessaie au prochain tour */ }
      finally { busy = false; }
    };
    tick();
    const id = setInterval(tick, 10000);
    const vis = () => { if (!document.hidden) { active(); tick(); } };
    document.addEventListener('visibilitychange', vis);
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((ev) => window.addEventListener(ev, active, { passive: true }));
    return () => { stop = true; clearInterval(id); document.removeEventListener('visibilitychange', vis); ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((ev) => window.removeEventListener(ev, active)); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live, config && config.n8n]);
  fileFetcher = live && config.n8n ? async (d) => {
    const j = await callN8n({ document_id: d.id }, 'clarimail-fichier');
    if (!j.chemin) throw new Error('réponse incomplète de n8n');
    return j.chemin;
  } : null;
  // Récupérer d'un coup tous les fichiers pas encore stockés
  const [bulk, setBulk] = useState(null);
  const [askN8n, setAskN8n] = useState(null); // { retry }
  const [compose, setCompose] = useState(null); // null ou valeurs initiales du nouveau message
  const [forwarding, setForwarding] = useState(null); // { c, m } : mail à transférer
  const openCompose = (init) => { setNav(false); if (live && !config.n8n) { setAskN8n({ retry: { kind: 'compose', init: init || {} } }); return; } setCompose(init || {}); };
  const newMailApi = {
    live,
    canAttach: !live || isAppsScript(config && config.n8n),
    from: live ? (config.gmail || 'votre Gmail') : ME.gmail,
    draft: async (f) => {
      if (!live) { await new Promise((r) => setTimeout(r, 800)); return demoNewMail(f); }
      const c = f.contact;
      const hist = c ? c.messages.slice(-4).map((x) => `${x.from === 'me' ? ME.name || 'Moi' : c.name} (${fmtDate(x.date, { day: 'numeric', month: 'short' })}) : ${String(x.text).slice(0, 1200)}`).join('\n\n') : '';
      const j = await callN8n({ action: 'rediger', moi: ME.name, a: f.a, contact: c ? `${c.name} <${c.email}>` : f.a, objet: f.objet, consigne: f.consigne, texte: f.texte, historique: hist });
      return j.texte || '';
    },
    send: async (f, c) => {
      if (live) await callN8n({ action: 'nouveau', a: f.a, cc: f.cc, objet: f.objet, texte: f.texte, pieces: f.pieces || [], transferts: f.transferts || [] });
      if (c) { c.messages = [...c.messages, { id: `tmp-${Date.now()}`, from: 'me', date: new Date().toISOString(), subject: f.objet, text: f.texte + trBloc(f.transferts || []), pending: live }]; setVersion((v) => v + 1); }
      notify(live ? `Message envoyé à ${f.a} depuis Gmail` : `Message envoyé à ${f.a} (démo)`);
    },
  };
  const [retry, setRetry] = useState(null);
  openN8nPrompt = live ? () => setAskN8n({ retry: null }) : null;
  const saveN8nAddress = (u) => {
    const c2 = { ...config, n8n: u }; writeConfig(c2); setConfig(c2);
    setRetry(askN8n && askN8n.retry); setAskN8n(null); setVersion((v) => v + 1);
    notify('Adresse du service enregistrée');
  };
  useEffect(() => {
    if (!retry || !fileFetcher) return;
    const r = retry; setRetry(null);
    if (r.kind === 'download') downloadDocs(r.ids); else if (r.kind === 'bulk') fetchMissing(r.list); else if (r.kind === 'compose') setCompose(r.init);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [retry, config]);
  const fetchMissing = async (list) => {
    if (!fileFetcher) { setAskN8n({ retry: { kind: 'bulk', list } }); return; }
    const todo = list.filter((d) => !d.storagePath);
    let ok = 0; let ko = 0;
    for (let i = 0; i < todo.length; i += 1) {
      setBulk({ done: i, total: todo.length });
      try { await ensureStored(todo[i]); ok += 1; } catch (e) { ko += 1; fetchFailed.set(todo[i].id, (e && e.message) || String(e)); }
    }
    setBulk(null); setVersion((v) => v + 1);
    notify(`${ok} fichier${ok > 1 ? 's' : ''} récupéré${ok > 1 ? 's' : ''} dans Gmail${ko ? ` · ${ko} introuvable${ko > 1 ? 's' : ''} (mail supprimé ou pièce non prise en charge)` : ''}`);
  };
  const spamApi = {
    available: !live || isAppsScript(config && config.n8n),
    list: async () => (live ? callN8n({ action: 'spams' }) : { spams: DEMO_SPAMS.slice() }),
    read: async (id) => {
      if (live) return callN8n({ action: 'spam_lire', id });
      const x = DEMO_SPAMS.find((y) => y.id === id);
      return { mail: { ...x, texte: `${x.extrait}\n\n👉 https://lien-douteux.example/xyz\n\nCordialement,\nLe service client` } };
    },
    notSpam: async (ids) => (live ? callN8n({ action: 'spam_pas', ids }) : (ids.forEach((id) => { const i = DEMO_SPAMS.findIndex((y) => y.id === id); if (i >= 0) DEMO_SPAMS.splice(i, 1); }), { importes: 0 })),
    remove: async (ids) => (live ? callN8n({ action: 'spam_supprimer', ids }) : (ids.forEach((id) => { const i = DEMO_SPAMS.findIndex((y) => y.id === id); if (i >= 0) DEMO_SPAMS.splice(i, 1); }), {})),
    empty: async () => (live ? callN8n({ action: 'spam_vider' }) : (DEMO_SPAMS.splice(0), {})),
  };
  const demoDrop = (arr, ids) => ids.forEach((id) => { const i = arr.findIndex((y) => y.id === id); if (i >= 0) arr.splice(i, 1); });
  const promoApi = {
    available: spamApi.available,
    list: async () => (live ? callN8n({ action: 'promos' }) : { spams: DEMO_PROMOS.slice() }),
    read: async (id) => {
      if (live) return callN8n({ action: 'promo_lire', id });
      const x = DEMO_PROMOS.find((y) => y.id === id);
      return { mail: { ...x, texte: `${x.extrait}\n\nVoir l’offre en ligne\n\nSe désabonner` } };
    },
    notSpam: async (ids) => (live ? callN8n({ action: 'promo_garder', ids }) : (demoDrop(DEMO_PROMOS, ids), { importes: 0 })),
    remove: async (ids) => (live ? callN8n({ action: 'promo_supprimer', ids }) : (demoDrop(DEMO_PROMOS, ids), {})),
    empty: async () => (live ? callN8n({ action: 'promo_vider' }) : (DEMO_PROMOS.splice(0), {})),
    block: async (email) => (live ? callN8n({ action: 'promo_bloquer', email }) : (demoDrop(DEMO_PROMOS, DEMO_PROMOS.filter((y) => y.email === email).map((y) => y.id)), {})),
  };
  const DEMO_TRASH = useRef([
    { id: 'tr1', de: 'Promo Flash', email: 'deals@mega-promo.shop', sujet: 'Dernière chance : -70 % ce week-end', extrait: 'Nos meilleures offres de l’année…', date: '2026-12-01T10:00:00', n: 1, nonLu: false },
    { id: 'tr2', de: 'Ancien collègue', email: 'paul.ancien@exemple.fr', sujet: 'Re: pot de départ', extrait: 'Merci encore pour l’organisation !', date: '2026-11-28T18:30:00', n: 2, nonLu: false },
  ].map((x) => ({ ...x, date: decalerIso(x.date) }))).current;
  const demoTrashMeta = useRef({ auto: true, dernier: Date.now() - 2 * 864e5 }).current;
  const trashApi = {
    available: spamApi.available,
    list: async () => (live ? callN8n({ action: 'corbeille' }) : { spams: DEMO_TRASH.slice(), ...demoTrashMeta }),
    read: async (id) => (live ? callN8n({ action: 'corbeille_lire', id }) : { mail: { ...DEMO_TRASH.find((y) => y.id === id), texte: DEMO_TRASH.find((y) => y.id === id).extrait } }),
    notSpam: async (ids) => (live ? callN8n({ action: 'corbeille_restaurer', ids }) : (demoDrop(DEMO_TRASH, ids), { importes: 0 })),
    remove: async (ids) => (live ? callN8n({ action: 'corbeille_supprimer', ids }) : (demoDrop(DEMO_TRASH, ids), {})),
    empty: async () => (live ? callN8n({ action: 'corbeille_vider' }) : (DEMO_TRASH.splice(0), {})),
    setAuto: async (auto) => (live ? callN8n({ action: 'corbeille_auto', auto }) : (demoTrashMeta.auto = auto, {})),
  };
  // Nombre de spams dans le menu (au démarrage puis toutes les 2 minutes)
  useEffect(() => {
    if (!spamApi.available) { setSpamCount(0); return undefined; }
    let stop = false;
    const f = async () => {
      try { const j = await spamApi.list(); if (!stop) setSpamCount((j.spams || []).length); } catch (e) { /* réessai plus tard */ }
      try { const j = await trashApi.list(); if (!stop) setTrashCount((j.spams || []).length); } catch (e) { /* réessai plus tard */ }
      try { const j = await promoApi.list(); if (!stop) setPromoCount(typeof j.nonLus === 'number' ? j.nonLus : (j.spams || []).filter((x) => x.nonLu).length); } catch (e) { /* réessai plus tard */ }
    };
    f(); const id = setInterval(f, 120000);
    return () => { stop = true; clearInterval(id); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live, config && config.n8n]);
  const reportSpam = (c) => setConfirm({
    title: 'Signaler comme spam ?',
    text: `Les mails de ${c.name} (${c.email}) iront dans le dossier Spam de Gmail et seront retirés de Clarimail. Ses prochains mails iront directement dans le spam.`,
    label: 'Signaler comme spam',
    run: async () => {
      setConfirm((x) => x && { ...x, busy: true });
      try {
        if (live) await callN8n({ action: 'signaler_spam', ids: c.messages.filter((m) => m.providerId).map((m) => m.providerId), email: c.email });
        else DEMO_SPAMS.unshift({ id: `sp-${Date.now()}`, de: c.name, email: c.email, sujet: lastMsg(c).subject, extrait: String(lastMsg(c).text).slice(0, 200), date: lastMsg(c).date, n: c.messages.length, nonLu: false });
        setSpamCount((n) => n + 1);
        await runDelete({ docFilter: (d) => d.contactId === c.id, table: 'contacts', id: c.id, localPred: (x) => x.id === c.id, done: () => { select(null, null); notify(`${c.name} signalé comme spam`); } });
      } catch (e) { setConfirm(null); notify(`Signalement impossible : ${(e && e.message) || e}`); }
    },
  });
  const searchRef = useRef(null);
  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const typing = isTyping(e.target);
      if (e.key === 'Escape') {
        if (typing) { if (e.target === searchRef.current) e.target.blur(); return; }
        if (dialogOpen() || compose || forwarding || settings || askN8n || recovery || confirm || preview) return;
        if (side) setSide(null);
        else if (nav) setNav(false);
        else if (assistant && !wide) toggleAssistant(false);
        else if (tab === 'contacts' && selected) select(null, null);
        else if (assistant) toggleAssistant(false);
        return;
      }
      if (typing || dialogOpen()) return;
      if (e.key === '/') { e.preventDefault(); if (searchRef.current) { searchRef.current.focus(); searchRef.current.select(); } }
      else if (e.key === '?') notify('⌨️ Raccourcis : J / K discussion suivante / précédente · E archiver · R répondre · / rechercher · Échap fermer');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  const assistantThread = tab === 'contacts' && selected ? contactById(selected) || null : null;
  const replyFromAssistant = (c) => { if (!wide) toggleAssistant(false); setTimeout(() => window.dispatchEvent(new CustomEvent('clarimail:repondre', { detail: { contactId: c.id } })), 50); };
  const assistantAi = live && isAppsScript(config && config.n8n) ? async (p) => { const j = await callN8n({ action: 'chercher', ...p }); if (!j.texte) throw new Error('vide'); return j.texte; } : null;
  const forwardApi = {
    live,
    from: live ? (config.gmail || 'votre Gmail') : ME.gmail,
    send: async (m, f) => { if (live) await callN8n({ action: 'transferer', provider_message_id: m.providerId, a: f.a, cc: f.cc, texte: f.texte, pieces: f.pieces || [], transferts: f.transferts || [] }); else await new Promise((r) => setTimeout(r, 400)); },
  };
  const archiveThreads = (list, on) => {
    if (!list.length) return;
    list.forEach((c) => { if (on) ARCHIVES[c.id] = lastMsg(c).date; else delete ARCHIVES[c.id]; });
    saveArchives(); setVersion((v) => v + 1);
    if (on && list.some((c) => c.id === selected)) select(null, null);
    notify(on ? `${list.length} discussion${list.length > 1 ? 's archivées' : ' archivée'} · retrouvez-les via « Archivés »` : 'Discussion remise dans la liste');
    if (config && session) {
      const meta = (session.user && session.user.user_metadata && session.user.user_metadata.clarimail) || {};
      getClient(config).auth.updateUser({ data: { clarimail: { ...meta, archives: { ...ARCHIVES } } } }).catch(() => {});
    }
  };
  TRANSFER_CALL = live && isAppsScript(config && config.n8n) ? (payload) => callN8n(payload) : null;
  const replyApi = {
    archive: archiveThreads,
    clarify: async (c, m, raw) => {
      if (!live || !isAppsScript(config && config.n8n)) { await new Promise((res) => setTimeout(res, 300)); return null; } // démo : analyse locale
      const j = await callN8n({ action: 'clarifier', prenom: (ME.name || '').split(' ')[0], email: raw });
      return j.analyse || null;
    },
    live,
    canForward: (m) => !live || (isAppsScript(config && config.n8n) && Boolean(m.providerId)),
    forward: (c, m) => setForwarding({ c, m }),
    reportSpam: spamApi.available ? reportSpam : null,
    newMail: (c) => openCompose({ a: c.email }),
    needsN8n: live && !config.n8n,
    saveN8n: (u) => { const c2 = { ...config, n8n: u }; writeConfig(c2); setConfig(c2); notify('Adresse du service enregistrée'); },
    canSend: (c, m) => !live || ((c.source === 'gmail' || isAppsScript(config && config.n8n)) && Boolean(m.providerId)),
    propose: async (c, m, consigne) => {
      if (!live) { await new Promise((r) => setTimeout(r, 900)); return demoProposal(c, m, consigne); }
      const idx = c.messages.findIndex((x) => x.id === m.id);
      const hist = c.messages.slice(Math.max(0, idx - 6), idx).map((x) => `${x.from === 'me' ? ME.name || 'Moi' : c.name} (${fmtDate(x.date, { day: 'numeric', month: 'short' })}) : ${String(x.text).slice(0, 1500)}`).join('\n\n');
      const files = (m.attachments || []).map(docById).filter(Boolean).map((d) => `${d.name}${d.aiSummary ? ` (${d.aiSummary})` : ''}`);
      const j = await callN8n({ action: 'proposer', moi: ME.name, contact: `${c.name} <${c.email}>`, sujet: m.subject, historique: hist,
        message: `${m.text}${files.length ? `\n[Pièces jointes : ${files.join(', ')}]` : ''}`, consigne });
      return j.texte || '';
    },
    canAttach: !live || isAppsScript(config && config.n8n),
    send: async (c, m, text, pieces = [], transferts = []) => {
      if (live) await callN8n({ action: 'envoyer', provider_message_id: m.providerId, texte: text, pieces, transferts });
      c.messages = [...c.messages, { id: `tmp-${Date.now()}`, from: 'me', date: new Date().toISOString(), subject: reSubject(m.subject), text: text + trBloc(transferts), pending: live }];
      setVersion((v) => v + 1);
      notify(live ? `Réponse envoyée à ${c.name} depuis Gmail` : `Réponse envoyée à ${c.name} (démo)`);
    },
  };

  const openMessage = (contactId, messageId) => {
    const c = contactById(contactId);
    if (!c) return;
    if (source !== 'all' && c.source !== source) setSource('all');
    setQuery(''); setTab('contacts'); setPreview(null); select(contactId, messageId);
    if (!wide) setAssistant(false);
  };
  const openCard = (card) => {
    if (card.kind === 'doc') { setPreview(card.id); if (!wide) setAssistant(false); } else openMessage(card.contactId, card.messageId);
  };
  const openThreadOf = (d) => openMessage(d.contactId, d.messageId);
  const goTab = (t) => { setTab(t); setNav(false); setQuery(''); };

  if (config && !authReady) {
    return <div className="grid min-h-screen place-items-center font-sans text-sm text-zinc-500"><span className="inline-flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" />Connexion à Supabase…</span></div>;
  }
  if (config && !session) {
    return (
      <>
        <LoginScreen config={config} onSettings={() => setSettings(true)} onDemo={goDemo} />
        {settings && <SettingsModal config={config} onSave={saveConfig} onDemo={goDemo} onClose={() => setSettings(false)} />}
      </>
    );
  }

  const sidebar = (
    <Sidebar tab={tab} setTab={goTab} counts={counts} accounts={accounts}
      scan={scan} onScan={runScan} onAdd={() => { setAdding(true); setNav(false); }} onClose={nav ? () => setNav(false) : null}
      live={live} onConnect={goConnect} onSettings={() => { setSettings(true); setNav(false); }} onLogout={logout} theme={theme} onTheme={cycleTheme} onCompose={() => openCompose()} />
  );

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-white font-sans text-zinc-900 antialiased" style={{ paddingTop: 'env(safe-area-inset-top)', paddingLeft: 'env(safe-area-inset-left)', paddingRight: 'env(safe-area-inset-right)' }}>
      <div className="hidden md:block">{sidebar}</div>
      {nav && (
        <div className="fixed inset-0 z-40 md:hidden" onClick={() => setNav(false)}>
          <div className="absolute inset-0 bg-black bg-opacity-30" />
          <div className="relative h-full w-72 max-w-[85vw]" style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }} onClick={(e) => e.stopPropagation()}>{sidebar}</div>
        </div>
      )}

      <main className="flex min-w-0 flex-1 flex-col">
        {!config && (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900">
            <span className="min-w-0 flex-1"><b className="font-semibold">Mode démo</b> : données fictives.</span>
            <button onClick={goConnect} className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-zinc-900 px-3 text-sm font-medium text-white hover:bg-zinc-800">{DEFAULT_CONFIG ? 'Se connecter' : 'Connecter ma base Supabase'}</button>
          </div>
        )}
        {authLost && live && (
          <div role="alert" className="flex flex-wrap items-center gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900">
            <AlertTriangle className="h-4 w-4 shrink-0" /><span className="min-w-0 flex-1"><b>Connexion expirée.</b> Vos mails ne se mettent plus à jour tant que vous ne vous reconnectez pas.</span>
            <button onClick={reconnect} className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-amber-600 px-3 font-semibold text-white hover:bg-amber-700"><LogIn className="h-4 w-4" />Reconnecter le compte</button>
          </div>
        )}
        {loadError && (
          <div className="flex flex-wrap items-center gap-2 border-b border-red-200 bg-red-50 px-4 py-2 text-sm text-red-800">
            <AlertTriangle className="h-4 w-4 shrink-0" /><span className="min-w-0 flex-1">Chargement impossible — {loadError}</span>
            <button onClick={() => load()} className="font-medium underline underline-offset-2">Réessayer</button>
          </div>
        )}
        <header className={`${tab === 'contacts' && selected ? 'hidden md:flex' : 'flex'} shrink-0 flex-wrap items-center gap-2 border-b border-zinc-200 px-3 py-2.5 sm:px-4`}>
          <button onClick={() => setNav(true)} className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100 md:hidden" aria-label="Ouvrir le menu"><Menu className="h-5 w-5" /></button>
          <label className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 focus-within:border-zinc-300 focus-within:bg-white focus-within:ring-2 focus-within:ring-zinc-100" style={{ minWidth: 160 }}>
            <Search className="h-4 w-4 shrink-0 text-zinc-400" />
            <input ref={searchRef} aria-keyshortcuts="/" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={tab === 'contacts' ? 'Rechercher un contact, un sujet, un mot…' : tab === 'docs' ? 'Rechercher un document, un expéditeur…' : tab === 'spam' ? 'Rechercher dans le spam…' : tab === 'promo' ? 'Rechercher dans les promotions…' : tab === 'trash' ? 'Rechercher dans la corbeille…' : tab === 'sent' ? 'Rechercher dans les messages envoyés…' : 'Rechercher une échéance…'} className="w-full bg-transparent text-base outline-none placeholder:text-zinc-400 sm:text-sm" />
            {query && <button onClick={() => setQuery('')} aria-label="Effacer la recherche"><X className="h-4 w-4 text-zinc-400" /></button>}
          </label>
          <button onClick={() => toggleAssistant()} aria-pressed={assistant} title={assistant ? 'Replier l’assistant IA' : 'Ouvrir l’assistant IA'}
            className={`hidden h-9 items-center gap-1.5 md:inline-flex rounded-lg px-3 text-sm font-semibold transition-colors ${assistant ? 'bg-blue-600 text-white hover:bg-blue-700' : 'border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'}`}>
            <Sparkles className="h-4 w-4" />IA{assistant ? <PanelRightClose className="hidden h-4 w-4 sm:block" /> : <PanelRightOpen className="hidden h-4 w-4 sm:block" />}
          </button>
        </header>
        {['contacts', 'docs', 'todo'].includes(tab) && !(tab === 'contacts' && selected) && (
          <div role="group" aria-label="Filtrer par compte" className="flex shrink-0 items-center gap-1 border-b border-zinc-200 px-3 py-1.5 sm:px-4">
            {[['all', 'Tous'], ['gmail', 'Gmail'], ['outlook', 'Outlook']].map(([v, l]) => {
              const n = v === 'all' ? CONTACTS.length : CONTACTS.filter((c) => c.source === v).length;
              return (
                <button key={v} onClick={() => setSource(v)} aria-pressed={source === v} className={`inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors ${source === v ? 'bg-zinc-900 text-white' : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'}`}>
                  {v !== 'all' && <span className={`h-2 w-2 rounded-full ${v === 'gmail' ? 'bg-red-500' : 'bg-sky-500'}`} />}{l}<span className={source === v ? 'opacity-70' : 'text-zinc-400'}>{n}</span>
                </button>
              );
            })}
          </div>
        )}

        <div className="min-h-0 flex-1">
          {live && loading && !CONTACTS.length ? (
            <div className="grid h-full place-items-center text-sm text-zinc-500"><span className="inline-flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" />Chargement de vos e-mails…</span></div>
          ) : live && !CONTACTS.length ? (
            <div className="grid h-full place-items-center p-6"><div className="max-w-md"><Empty icon={Inbox} title="Aucun e-mail importé pour l’instant" text="Vérifiez que votre service Clarimail (script Google ou n8n) est actif, puis envoyez-vous un e-mail de test. Il apparaîtra ici automatiquement." /></div></div>
          ) : tab === 'contacts'
            ? <ContactsView list={contacts} query={query} selected={selected} highlight={highlight} activeMsg={side && side.msgId} onSelect={select} onAttachments={openAttachments} onCategory={setCategory} onDeleteMessage={askDeleteMessage} onDeleteThread={askDeleteThread} onDeleteThreads={askDeleteThreads} reply={replyApi} onDownload={downloadDocs} onNotify={notify} />
            : tab === 'docs'
              ? <DocsView list={docs} query={query} onPreview={setPreview} onOpenThread={openThreadOf} onNotify={notify} onDownload={downloadDocs} live={live} bulk={bulk} onFetchMissing={fetchMissing} />
              : tab === 'sent'
                ? <SentView list={sentList} query={query} onOpen={openMessage} />
              : tab === 'promo'
                ? <SpamView key="promo" kind="promo" api={promoApi} query={query} onCount={setPromoCount} onNotify={notify} onConfirm={(c) => setConfirm({ ...c, run: async () => { setConfirm((x) => x && { ...x, busy: true }); try { await c.run(); } catch (e) { notify(`Action impossible : ${(e && e.message) || e}`); } setConfirm(null); } })} />
              : tab === 'trash'
                ? <SpamView key="trash" kind="trash" api={trashApi} query={query} onCount={setTrashCount} onNotify={notify} onConfirm={(c) => setConfirm({ ...c, run: async () => { setConfirm((x) => x && { ...x, busy: true }); try { await c.run(); } catch (e) { notify(`Action impossible : ${(e && e.message) || e}`); } setConfirm(null); } })} />
              : tab === 'spam'
                ? <SpamView key="spam" api={spamApi} query={query} onCount={setSpamCount} onNotify={notify} onConfirm={(c) => setConfirm({ ...c, run: async () => { setConfirm((x) => x && { ...x, busy: true }); try { await c.run(); } catch (e) { notify(`Action impossible : ${(e && e.message) || e}`); } setConfirm(null); } })} />
                : <TodoView list={todos} query={query} onToggle={toggleAction} onOpen={openMessage} />}
        </div>

        {/* Téléphone : bouton flottant de l'assistant IA */}
        {phone && !assistant && (
          <button onClick={() => toggleAssistant(true)} aria-label="Ouvrir l’assistant IA" className="fixed right-4 z-30 grid h-12 w-12 place-items-center rounded-full bg-white text-xl text-blue-600 shadow-lg ring-1 ring-blue-200 hover:bg-blue-50"
            style={{ bottom: tab === 'contacts' && selected ? 'calc(1rem + env(safe-area-inset-bottom))' : 'calc(8.5rem + env(safe-area-inset-bottom))' }}>✨</button>
        )}
        {/* Téléphone : barre d'onglets en bas + bouton « écrire » */}
        {!(tab === 'contacts' && selected) && (
          <>
            <button onClick={() => openCompose()} aria-label="Nouveau message" className="fixed right-4 z-30 grid h-14 w-14 place-items-center rounded-2xl bg-blue-600 text-white shadow-lg hover:bg-blue-700 md:hidden" style={{ bottom: 'calc(4.25rem + env(safe-area-inset-bottom))' }}>
              <SquarePen className="h-6 w-6" />
            </button>
            <nav aria-label="Navigation principale" className="flex shrink-0 border-t border-zinc-200 bg-white md:hidden" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
              {[['contacts', Users, 'Discussions', counts.unread, true], ['sent', Send, 'Envoyés', 0], ['docs', FileText, 'Documents', 0], ['todo', ListChecks, 'À faire', counts.urgent, true]].map(([id, Icon, label, badge, blue]) => (
                <button key={id} onClick={() => goTab(id)} aria-current={tab === id ? 'page' : undefined} className={`relative flex flex-1 flex-col items-center gap-0.5 pb-1.5 pt-2 text-[11px] font-medium ${tab === id ? 'text-blue-600' : 'text-zinc-500'}`}>
                  <Icon className="h-[22px] w-[22px]" />{label}
                  {badge > 0 && <span className={`absolute left-1/2 top-1 ml-2 min-w-[1.1rem] rounded-full px-1 text-center text-[10px] font-bold leading-4 text-white ${blue ? 'bg-blue-600' : 'bg-zinc-500'}`}>{badge}</span>}
                </button>
              ))}
              <button onClick={() => setNav(true)} className={`relative flex flex-1 flex-col items-center gap-0.5 pb-1.5 pt-2 text-[11px] font-medium ${['promo', 'spam', 'trash'].includes(tab) ? 'text-blue-600' : 'text-zinc-500'}`}>
                <Menu className="h-[22px] w-[22px]" />Plus
                {(counts.promo || 0) > 0 && <span className="absolute left-1/2 top-1 ml-2 min-w-[1.1rem] rounded-full bg-zinc-500 px-1 text-center text-[10px] font-bold leading-4 text-white">{counts.promo}</span>}
              </button>
            </nav>
          </>
        )}
      </main>

      {side && wide && (
        <div className="shrink-0" style={{ width: 480 }}>
          <AttachmentPanel ids={side.ids} current={side.current} onPick={(id) => setSide((x) => ({ ...x, current: id }))} onClose={() => setSide(null)} onExpand={setPreview} onDownload={downloadDocs} />
        </div>
      )}
      {side && !wide && (
        <div className="fixed inset-0 z-40 flex justify-end bg-black bg-opacity-30" onClick={() => setSide(null)}>
          <div className="h-full w-full max-w-lg shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <AttachmentPanel overlay ids={side.ids} current={side.current} onPick={(id) => setSide((x) => ({ ...x, current: id }))} onClose={() => setSide(null)} onExpand={setPreview} onDownload={downloadDocs} />
          </div>
        </div>
      )}
      {!side && assistant && wide && <div className="shrink-0" style={{ width: 340 }}><Assistant key={`a-${live}`} ai={assistantAi} thread={assistantThread} onReply={replyFromAssistant} onOpen={openCard} onClose={() => toggleAssistant(false)} /></div>}
      {!side && assistant && !wide && (
        <div className={`fixed inset-0 z-40 flex bg-black bg-opacity-30 ${phone ? 'items-end' : 'justify-end'}`} onClick={() => toggleAssistant(false)}>
          <div role="region" aria-label="Assistant IA" className={phone ? 'cm-sheet relative h-[92dvh] w-full overflow-hidden rounded-t-2xl shadow-2xl' : 'h-full w-full max-w-sm shadow-2xl'} onClick={(e) => e.stopPropagation()}>
            {phone && <div aria-hidden="true" className="absolute left-1/2 top-1.5 z-10 h-1 w-10 -translate-x-1/2 rounded-full bg-zinc-300" />}<Assistant key={`a-${live}`} ai={assistantAi} thread={assistantThread} onReply={replyFromAssistant} overlay onOpen={openCard} onClose={() => toggleAssistant(false)} /></div>
        </div>
      )}

      {preview && docById(preview) && <PreviewModal d={docById(preview)} onClose={() => setPreview(null)} onOpenThread={(d) => { setPreview(null); openThreadOf(d); }} onDownload={downloadDocs} />}
      {confirm && <ConfirmDialog title={confirm.title} text={confirm.text} label={confirm.label} busy={confirm.busy} onConfirm={confirm.run} onCancel={() => setConfirm(null)} />}
      {adding && <AddAccountModal live={live} onClose={() => setAdding(false)} onAdd={addAccount} />}
      {settings && <SettingsModal config={config} onSave={saveConfig} onDemo={goDemo} onClose={() => setSettings(false)} />}
      {recovery && <NewPasswordModal config={config} onDone={() => { setRecovery(false); notify('Mot de passe enregistré'); }} />}
      {forwarding && <ForwardModal c={forwarding.c} m={forwarding.m} api={forwardApi} onNotify={notify} onClose={() => setForwarding(null)} />}
      {compose && <NewMailModal api={newMailApi} initial={compose} onNotify={notify} onClose={() => setCompose(null)} />}
      {askN8n && <N8nModal initial={config && config.n8n} onSave={saveN8nAddress} onClose={() => setAskN8n(null)} />}
      {toast && (
        <div className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm text-white shadow-lg">
          {/impossible|erreur|refus|introuvable|échec|n’a pas pu|indisponible/i.test(String(toast))
            ? <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
            : <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />}{toast}
        </div>
      )}
    </div>
  );
}
