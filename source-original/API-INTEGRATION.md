# Connexion et comportement des APIs sportives

## Rôle des fournisseurs

- **API-Football** fournit les championnats/fixtures et les matchs en direct. Quand un match live API-Football est ouvert, l’application demande aussi ses cotes en direct par fixture et rafraîchit score, temps et marchés toutes les 60 secondes. Cette actualisation n’est pas couplée à The Odds API.
- **The Odds API** enrichit indépendamment les événements avec les cotes qu’elle fournit (1X2, totaux, handicaps et marchés supplémentaires disponibles). Un échec de ce fournisseur ne doit pas bloquer l’affichage du match ni la récupération des données API-Football.
- Les logos réels des équipes sont conservés lors de l’ouverture du match et dans le coupon; les écussons API de Popular sont affichés sans fond circulaire.

## Marchés et prix

Le catalogue est défini par l’application et reste présent même si un fournisseur ne retourne pas certains marchés. En « Temps réglementaire », il couvre notamment 1X2, double chance, score exact, buts/BTTS, handicaps, totaux par équipe, corners et cartons. Les choix affichés sont cliquables et ouvrent le coupon rapide.

Les cotes réelles valides reçues d’un fournisseur sont privilégiées. Si une cote manque, l’application en génère une de façon déterministe par match et sélection afin que la valeur reste stable entre les rechargements. Pour un 1X2 généré, V1 et V2 restent chacune entre **1,50 et 3,00**, et X est généré au-dessus des deux. Les cotes réelles reçues ne sont pas altérées. Les périodes « 1ère mi-temps », « 2ème mi-temps » et « Prolongations » affichent leurs propres sélections et prix simulés; « Corners » et « Cartons » isolent leurs marchés.

Le coupon et la mise restent le **système de simulation locale de l’application** : aucune mise n’est envoyée à un bookmaker.

## Configuration des clés

Les clés locales sont lues depuis `.env.local`; le modèle de variables est dans `.env.example`. Après avoir copié le projet, renseignez les valeurs dans `.env.local`, puis relancez Expo avec `npx expo start -c`. Le `.gitignore` ignore déjà les fichiers `*.local`; ne commitez pas `.env.local`.

> **Important — intégration directe demandée :** les variables `EXPO_PUBLIC_*` sont intégrées au bundle Expo et peuvent être extraites de l’application installée. Gardez le dépôt privé, limitez les quotas des clés, surveillez leur utilisation et faites-les tourner si elles ont été exposées. Pour protéger réellement les clés, il faudra passer les appels par un backend sécurisé; aucun backend n’a été ajouté.

## Requêtes et quotas

Les fixtures de ligue sont récupérées lorsqu’une compétition est ouverte au lieu de précharger tous les matchs. Les cotes détaillées supplémentaires ne sont demandées que pour un match ouvert; elles ne sont pas chargées en masse pour toute une ligue. Les résultats sont mis en cache pour limiter les appels. Les deux fournisseurs sont isolés : leurs erreurs sont tolérées séparément et les données locales/fallback existantes restent disponibles.
