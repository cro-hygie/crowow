# CroWoW

Suivi local des personnages WoW Forever EU. Node.js 24, sans dépendance supplémentaire.

Créer un fichier .env à côté de server.mjs et compléter les deux lignes avec les identifiants du client Battle.net.

```
BLIZZARD_CLIENT_ID=
BLIZZARD_CLIENT_SECRET=
```

Démarrer avec `node server.mjs`, puis ouvrir http://127.0.0.1:3000 dans le navigateur.
Le fichier .env reste local. Ne jamais le publier ni distribuer le dossier complet.

Choisir « Ajouter un perso », renseigner prénom et nom, puis « Importer depuis Blizzard ».
Indiquer le pseudo du joueur, vérifier les données et enregistrer. Pour actualiser, rouvrir la fiche avec le crayon et répéter l’import.
Les fiches sont stockées dans le navigateur, séparément des données du prototype ouvert en fichier local.
Les exemples sont fictifs. L’import cible la classe, le niveau et les deux métiers principaux.
