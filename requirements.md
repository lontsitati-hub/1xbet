# Exigences OneXBet Web

## Périmètre

Adapter uniquement l’interface Web à la vidéo et aux captures de référence fournies. Ne pas modifier Android, l’APK, Expo mobile, les jeux natifs ni la configuration administrateur. `src/app/admin-theme.tsx` et les écrans administrateur restent inchangés.

## Reproduction visuelle

Examiner chacune des 25 captures `IMG_6557`, `IMG_6559` à `IMG_6582` en clair et sombre. Conserver une trace par capture : écran et état, détails attendus, écarts constatés, correctifs, preuves avant/après et limitations. Les dernières captures déjà affichées dans la conversation ne doivent pas être rouvertes avec un outil de lecture de fichier contre la demande du propriétaire.

Respecter la hiérarchie et les espacements, taille et graisse des textes, coins, ombres, contours, icônes, pastilles, couleurs, logos, placement des équipes et carrousels. Conserver les données utilisateur : ne jamais remplacer les identifiants, soldes, événements, scores ou cotes réels par les valeurs d’une capture pour simuler une correspondance.

Les différences de barre iOS, de hauteur de fenêtre, de position de défilement et d’état dynamique doivent être signalées et non attribuées à tort au projet. Les preuves du projet sont capturées dans un navigateur authentifié à 400 × 816, avec captures complémentaires adaptées à la fenêtre de référence si nécessaire.

## Typographie et assets

Une image ne permet pas d’extraire un fichier de police. Utiliser les fontes réellement présentes dans l’APK fourni après vérification des noms et de la couverture de caractères ; leur correspondance graphique avec la référence reste une vérification visuelle. Charger les fontes uniquement sur les interfaces utilisateur Web, jamais comme remplacement global des fontes d’icônes ni sur l’administration.

Préserver l’avion Crash d’origine et les anciens assets Apple of Fortune. Conserver les accès Populaire restaurés ; améliorer leur disposition et leurs comportements sans réintroduire arbitrairement les remplacements rejetés. La correspondance d’un asset APK obfusqué à un écran doit être démontrée avant intégration. Ne pas intégrer les Lottie sans compatibilité Web vérifiée.

## Comportements

Conserver FR ↔ EN, sélection des onglets, navigation vers les matchs, jeux et championnats, paramètres de thèmes, favoris, coupons et historique. Les cartes de référence restent toujours visibles dans les rails live et avant-match jusqu’à ce que les événements réels correspondants les remplacent ; elles ne portent pas de libellé visible « Démonstration » et aucun bouton d’affichage/masquage n’est présenté. Ne pas réaliser de pari, dépôt, retrait, paiement, modification de solde ni action financière réelle lors des essais.

## Zone de jeux

La page Populaires affiche une section « Zone de jeux » entre les jeux populaires et les TOP-EVENTS. Elle réutilise les assets locaux 1xGames, présente le badge « 1xGames », le bouton « Tout », une rangée horizontale de cartes carrées à coins arrondis et des libellés centrés. Les couleurs des conteneurs, titres, boutons et libellés suivent le thème clair ou sombre ; les illustrations restent inchangées.

## Livraison et contrôle

Après chaque lot, exécuter TypeScript, build Web et `git diff --check`, redémarrer si nécessaire le Preview puis capturer les écrans affectés dans les deux modes. Un checkpoint doit contenir uniquement les changements de ce lot ; préserver les modifications préexistantes non liées. Publier les lots validés conformément à la demande du propriétaire, sans lancer de déploiements concurrents. Ne jamais annoncer une publication réussie avant sa confirmation.

Ne pas annoncer « identique » ou « sans défaut » pour un écran qui n’a pas été capturé et comparé dans le même état. Documenter explicitement les détails encore non conformes, les ressources indisponibles et les comportements non testés.
