# Plan — stabilité Android, finitions Crash et préparation APK

## Priorité 1 — fermeture spontanée et installation

Traiter séparément le refus d’installation (« Application non installée » sur certains téléphones), la fermeture réelle du processus Android, la perte du renderer d’un jeu et le retour applicatif à la connexion/au lobby. Auditer session Firebase, routes, préchargement au démarrage, timers/listeners, SQLite, ressources et cycle de vie des cinq jeux. Une hypothèse ne devient correction qu’après preuve, reproduction ou trace correspondante; ne pas promettre l’absence absolue de tout crash.

La validation Web et les tests TypeScript/source ne remplacent pas l’APK Android. Le Sandbox n’a ni SDK Android, ni `adb`, ni `logcat`, ni appareil Fold; la cause d’une fermeture process exige au minimum le modèle/version Android, une séquence de reproduction et, si possible, une trace du téléphone.

Pour Wild West Gold, synchroniser `gameStateRef.current` dans un effet après commit, dépendant uniquement de `mode`, `phase`, `safe` et `selected`. Le listener Firestore conserve une référence vers l’état le plus récent; cette synchronisation ne doit ni modifier l’état React ni créer une boucle de rendu.

## APK courant et préservation du projet

Préparer le prochain APK à partir de la source actuelle acceptée dans le projet OneXBet, en conservant le paquet Android `space.manus.onexapp.t233838180102903`, sa signature EAS et les données applicatives/Firebase. Configuration actuelle : SDK Expo 57, React Native 0.86.3, profil EAS `preview` (APK interne), `minSdkVersion` 24 et ABI `armeabi-v7a` + `arm64-v8a`. Les erreurs sur un Samsung Galaxy Z Fold récent ne s’expliquent pas par le minimum Android ou l’absence d’ARM64 à eux seuls; confirmer version exacte, APK utilisé et éventuel conflit de mise à jour/signature avant toute modification.

La compilation mobile doit être déclenchée depuis le Dashboard sur la source acceptée après configuration sécurisée du jeton Expo/EAS; ne jamais demander ni copier ce jeton dans le chat ou les sources. Aucun build natif ne sera lancé dans le Sandbox.

## Nettoyage sûr

Inspecter les références Expo Router, `import`/`require`, scripts, configurations et chargements dynamiques. Ne supprimer que les fichiers dont l’absence d’usage est démontrée, après vérification des usages dynamiques; conserver tous les assets référencés, données métier, schémas, identifiants et paramètres actifs. Les documents ou données Firebase/SQLite ne sont jamais des « fichiers inutiles » à nettoyer. Revalider les bundles/tests après toute suppression; un fichier absent du graphe d’import n’établit pas à lui seul une cause de crash.

## Organisation du projet

`src/app/` porte les routes Expo Router. `src/components/crash/CrashGameScreen.tsx` héberge le WebView natif et l’écoute BotX; `crashWallet.ts` relie les mises au portefeuille global. `src/components/crash/web-src/` contient l’HTML, le CSS et le JavaScript du jeu ainsi que ses SVG; `scripts/build-crash-webview.mjs` régénère le module embarqué `gameHtml.ts`. Les jeux Apple of Fortune v4, Aviator, Crash Point et Wild West Gold sont dans leurs modules respectifs de `src/components/` ou `src/app/`. `tests/` couvre routage, bridge du portefeuille et logique. `app.config.ts` conserve les identifiants natifs; `eas.json` configure les profils.

## Finition visuelle Crash

Comparer les états vidéo 4, 3, 2 et 1 à l’interface `/crash`; modifier uniquement la position, l’orientation, la couleur, l’atténuation et la visibilité des bandes. Conserver le décompte 4→1 sur quatre secondes, la bannière existante, les paris, le solde et le reste du jeu. Le compteur utilise un seul trait orange mobile et des repères blancs atténués; le trait reste visible à « 1 » malgré la superposition du message. Ne rien changer à Aviator.

Ajouter au solde un `+` vectoriel décoratif, non cliquable, qui ne déclenche aucun dépôt et ne modifie pas le solde.

## Cadrage Lucky Wheel sur Android

Garder l’asset existant `lucky-wheel-banner.png` (ratio source 1002×235) sans recadrage ni retouche. Contraindre sa section, son bouton et son image à la largeur logique réellement disponible, garder le ratio exact avec `contain`, et éviter tout débordement horizontal/coupure du texte ou du visuel sur les petits écrans Android. Ne pas changer les autres vignettes ni les jeux.

## Contrôles Apple of Fortune v4

Garder le bouton « RÉCUPÉRER LES GAINS » bleu dans son état inactif comme dans son état actif, tout en maintenant son verrouillage lorsque le niveau est à zéro pour empêcher un encaissement sans gains. La flèche « Retour aux jeux » doit sélectionner l’onglet principal « Populaire » puis ouvrir son sous-onglet « 1xGames » (`/?topTab=games`) avec une zone tactile assez large pour une utilisation Android.

## Grille Wild West Gold sur Android

Dans `src/components/wwg/WildWestGoldGame.tsx`, donner une largeur déterminée à la grille et à chaque rangée afin que les largeurs relatives des cases se calculent correctement sur Android. Garder les cases au-dessus de l’asset `board-frame-reference.png`, conserver les assets et la logique du jeu, et éviter que le cadre beige apparaisse seul en recouvrant le plateau.

## Bannière My Casino sur Android

Contraindre le conteneur My Casino à la largeur du viewport moins les marges latérales, ne pas agrandir au-delà de la largeur source logique, préserver le ratio 1200×525 de l’asset existant et l’afficher entièrement avec `contain`. Garder le label et l’action du bandeau sans modifier les autres images Casino.

## Chargement stable et sans doublon

Garder le splash global des huit pictogrammes sur une seule lecture par démarrage. Pour l’ouverture d’un jeu, remplacer le timer générique fixe de 2 secondes et les mises à jour d’image JS toutes les 118 ms par un indicateur stable lié à la préparation du jeu sélectionné; ne précharger aucun jeu inutilisé au démarrage. Apple of Fortune partage un cache de promesse pour ses cinq assets (environ 3 Mo) entre le loader et son écran, afin d’éviter le second « Chargement… ». Crash présente le même indicateur jusqu’au signal de réussite `onLoad` du WebView — pas seulement à la fin ambiguë `onLoadEnd` — puis retire l’overlay une seule fois; Crash Point charge sa police d’icônes dans la même transition, sans seconde phase. Aviator conserve son écran de connexion existant de 2,5 secondes, conformément à la limite antérieure demandée de 3 secondes. Préserver les gardes d’accès et la logique des jeux.

## Couleurs des boutons et retours vers 1xGames

Auditer les actions des cinq jeux natifs/WebView (Apple of Fortune, Aviator, Crash, Crash Point et Wild West Gold) en distinguant les CTA colorés des actions d’icône volontairement transparentes. Garder des fonds et libellés explicitement contrastés pour les CTA, corriger le bouton « Continuer » WWG actuellement invisible et conserver le bleu du bouton de récupération AOF même lorsqu’il est inactif. Pour les deux CTA dont la couleur est appliquée au Pressable mais n’apparaît pas sur l’APK signalée, ajouter une vue enfant non interactive qui peint le fond (couleur dynamique Aviator ou bleu AOF), en gardant `Pressable` responsable des callbacks, du disabled-state et des interactions. Aviator affiche aussi les messages d’erreur que ses callbacks de mise retournent déjà lorsqu’une action est refusée, sans modifier la règle ni le solde. Faire utiliser à chaque flèche de sortie une destination explicite vers `/?topTab=games`; la sortie Crash garde sa fermeture préalable des paris et le retour interne du panneau Bonus WWG reste dans le jeu. Ne pas modifier les règles de mise, gains ou solde. Avant de qualifier une APK de mise à jour, comparer package Android et clé de signature à l’APK déjà installée; ne pas restaurer les anciens identifiants ni changer les credentials sans preuve, car la source courante et le package legacy documenté diffèrent.

## Apple of Fortune — réactivité du premier clic

Le besoin est une réaction plus rapide au premier clic, pas un nouveau loader ni seulement un verrou anti-double-clic. Ne monter `SettingsSheet` que lorsque les paramètres sont ouverts : la grille de prédictions fermée n'est ainsi plus reconstruite lors des mises à jour du jeu. Garder le libellé et le retour de pression existants de « JOUER », sans spinner ajouté. Conserver le débit validé avant `createRound` et le verrou `busyRef` existant pour protéger le solde; un refus de sauvegarde laisse le bouton réessayable et affiche l'erreur existante. Aucun délai artificiel n'est présent dans ce chemin; l'attente AsyncStorage est conservée et la latence réelle devra être mesurée sur l'appareil. Ne pas modifier le pari en un clic, l'encaissement, les règles ou le solde.

## Wild West Gold — adaptation aux écrans Android courts

Conserver les assets de maquette, le jeu, BotX et le solde. Calculer les dimensions du plateau depuis la hauteur réellement utile (moins les safe-area/system insets), réduire proportionnellement les cellules et le cadre uniquement quand la hauteur est insuffisante, et laisser le plateau défiler si nécessaire afin que les commandes restent visibles et atteignables. Remplacer le fetch d’URI locale des trois icônes SVG (flèches de mode et retour Bonus) par les mêmes formes/couleurs `Svg`/`Path` inline; cela élimine une divergence Android/Web qui peut masquer ces icônes, mais ne constitue pas une cause prouvée de l’écran gris entier. Ne pas changer la logique de mise ni les données.

## Aviator sur Galaxy Z Fold — bouton de retrait

Les extraits Fold et le signalement utilisateur indiquent que le panneau inférieur peut être coupé selon la surface et la hauteur disponible; garder les deux boutons principaux « Miser » accessibles en premier. `src/components/aviator/aviatorLayout.ts` calcule, pour `usableHeight < 1000 dp`, une hauteur de graphe bornée entre 120 et 320 dp (`usableHeight - 520 dp`); le ScrollView parent est imbriqué avec indicateur vertical et les safe areas ne s’appliquent qu’une seule fois. Le libellé « Encaisser » reste conditionné à une mise active non encaissée en vol; ne pas modifier la logique, l’économie ou tester avec un solde réel. Confirmer le comportement natif Fold sur APK.
