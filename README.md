# Huber — Commande de nourriture en ligne avec livraison (HTML / CSS / JavaScript)

Application de démonstration pour un service de **commande et livraison de repas** à Madagascar, nommé **Huber**. Tous les montants sont affichés en **Ariary (Ar)**.

## Contenu du projet

```
huber-project/
├── index.html          → page unique (accueil + 4 sections de gestion)
├── css/
│   └── style.css       → design complet (charte graphique "livraison en direct")
├── js/
│   ├── data.js           → jeu de données de départ + accès localStorage
│   └── app.js             → affichage, recherche, CRUD, navigation
└── README.md
```

## Comment l'utiliser

1. Décompresse le dossier `huber-project`.
2. Ouvre simplement le fichier **index.html** dans ton navigateur (double-clic, ou clic droit → Ouvrir avec → navigateur). Aucune installation, aucun serveur requis.

## Fonctionnalités

- **Page d'accueil publicitaire** : bannière avec suivi de livraison animé, photos figées (fixes) présentant les plats, la cuisine et les livreurs, statistiques animées, section "comment ça marche".
- **4 sections de gestion** : Restaurants, Plats, Commandes, Livreurs.
- Dans **chaque section** :
  - 🔍 **Barre de recherche** — filtre les lignes en direct.
  - ＋ **Ajouter** — ouvre un formulaire (fenêtre modale) pour créer un nouvel élément.
  - 🗑 **Supprimer** — supprime les lignes cochées (déplacées dans une corbeille interne).
  - ⟳ **Actualiser** — réaffiche la liste à jour et réinitialise la recherche.
  - ↺ **Restaurer** — récupère le dernier élément supprimé depuis la corbeille.
- Toutes les données sont sauvegardées automatiquement dans le **localStorage** du navigateur : elles restent présentes même après fermeture de l'onglet. Pour repartir des données d'origine, vide le stockage du site depuis les outils développeur du navigateur (Application → Local Storage).

## Sections

- **Restaurants** : nom, catégorie de cuisine, adresse, note, statut (Ouvert / Fermé).
- **Plats** : nom du plat, restaurant, catégorie, prix en Ariary, statut (Disponible / Rupture).
- **Commandes** : client, restaurant, livreur, adresse de livraison, montant en Ariary, statut (En préparation / En livraison / Livrée / Annulée).
- **Livreurs** : nom, téléphone, véhicule (Moto / Vélo / Pied), note, statut (Disponible / En livraison / Hors service).

## Technologies utilisées

Uniquement **HTML5**, **CSS3** et **JavaScript** (aucun framework, aucune dépendance à installer). Les polices (Google Fonts) et les photos d'illustration (picsum.photos) sont chargées depuis Internet ; le reste fonctionne entièrement en local.
