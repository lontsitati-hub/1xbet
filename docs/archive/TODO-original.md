# Apple of Fortune — retour, gain et visibilité

- [x] La flèche retour quitte Apple of Fortune et ouvre le lobby Populaire avec les autres jeux, même depuis une entrée directe.
- [x] Les pommes révélées restent affichées et entièrement visibles pendant la progression et sur le résultat de victoire.
- [x] Seules les cases sans pomme des rangées franchies s’estompent progressivement; les codes multiplicateurs gardent la même visibilité.
- [x] Une victoire encaissée crédite une seule fois le montant gagné au solde global et l’écran affiche aussitôt le nouveau solde.
- [x] L’interface Apple of Fortune est capturée au repos, après les deux premières pommes et sur la victoire.

# Aviator — référence vidéo et lancement

- [x] Extraire plusieurs instants de la vidéo fournie et capturer la trajectoire actuelle pour comparer l’évolution de la courbe et les deux panneaux de pari.
- [x] Modifier uniquement la projection de la courbe et la trajectoire de l’avion : montée initiale puis variation douce de hauteur observée dans la vidéo, toujours à l’intérieur du cadre en vol. Supprimer le blocage visuel à 1,20×, sans modifier le moteur, les cotes, le crash, les mises, les gains, ni ajouter de libellé au jeu.
- [x] Conserver les libellés et actions de pari actuels; corriger seulement leur cadrage si nécessaire afin que les deux panneaux restent accessibles sur petit écran et Android. La validation réelle de l’APK reste ouverte faute de fichier APK/appareil.
- [x] Pour Aviator uniquement, remplacer le loading commun par le visuel fourni : fond noir, marque Spribe blanche, trois points rouges animés, Connexion, ouverture automatique du jeu au plus tard après trois secondes sans recommencer le cycle.
- [x] Fournir les captures comparatives vidéo / avant / après et une capture du nouveau loading, sans rapport séparé.
- [x] Vérifier les changements ciblés et sauvegarder le code sans publication.

# Courbe Aviator répétée à cote élevée

- [x] À partir du parcours vidéo entre 1,25× et 2,37×, répéter en continu le même mouvement de courbe — montée, retour, reprise — pendant toute la manche; même si la cote atteint 1 000×, le tracé doit rester dans le graphe et ne jamais atteindre son extrémité. Ne pas modifier la logique du jeu, les mises, les gains ou les libellés.

Contrôles antérieurs : 25 tests ciblés passés, TypeScript et export du bundle JavaScript Android réussis. Les captures navigateur montrent des positions répétées à environ 1,25×/4,48×, 1,74×/6,23× et 2,37×/8,49×; le test numérique vérifie aussi la projection à 1 000× et au-delà. Les captures ne constituent pas une validation d’APK; un APK réel reste à tester.

# Asset Crash de 1xGames

- [x] Remplacer l’image `assets/images/fast-games/reference/crash.png` utilisée par les tuiles Crash de 1xGames par l’image envoyée; supprimer le fichier inutilisé `assets/images/populaires/crash_game.jpg`, sans supprimer la tuile ni le jeu Crash.

# Ouverture du jeu Crash fourni

- [x] Quand l’utilisateur ouvre la tuile Crash de 1xGames, afficher l’interface mobile fournie dans le dernier ZIP (`aviatorui-mobile-corrige-dynamique.zip`) sur une route `/crash` dédiée; garder `crash-point` comme jeu et route distincts.
- [x] Le jeu Crash et l’application partagent le même solde (`useBetStore` / SQLite) : une mise est débitée après sauvegarde confirmée; un crédit correspond à une mise activée de la même manche/parie et à son gain calculé, puis est ajouté automatiquement au solde global. Aucun solde initial fictif ni commande de recharge de démonstration du ZIP n’est utilisé.
- [x] La flèche retour de Crash ramène au lobby « Populaire »; à la sortie, les mises non commencées sont remboursées et celles déjà en vol sont clôturées comme perte. L’ouverture utilise le chargement standard d’Apple of Fortune; safe areas et défilement préservent les commandes sur Android.
- [x] Les totaux et participants illustratifs fournis dans l’interface restent visibles mais portent la note « Statistiques et joueurs de démonstration — ne reflètent pas les mises du compte. ».
- [ ] Vérifier sur un APK Android installé que les boutons de mise et d’encaissement restent visibles et utilisables dans la WebView; cette session n’a pas encore produit ni installé d’APK.

# BotX — commande de simulation Crash

- [x] BotX affiche un cinquième mode « Bot Crash », distinct de « Bot Crash Point », et permet de régler une plage, tirer une cible simulée bornée, puis envoyer exactement cette valeur à `crash_channels/{uid}` sous le compte One Bet actif; aucune mise, aucun dépôt et aucune promesse de prédiction réelle ne sont ajoutés.
- [x] L’écran `/crash` de l’application, avec la session Firebase One Bet déjà ouverte, reçoit uniquement les commandes Crash fraîches (moins de 10 minutes), non rejouées même après remontage/redémarrage, de `source: 'botx-web'`, avec une cible comprise entre 1× et 1 000×; il applique la cible au vol en cours si elle n’a pas été dépassée, sinon au prochain vol, une seule fois.
- [x] Les règles Firestore propriétaires pour `crash_channels/{uid}` préservent les règles existantes, sont validées localement et ont été publiées sur le projet `onexbet-7eebd` après l’autorisation explicite de l’utilisateur.
- [x] Le build BotX configuré avec les paramètres SDK publics de l’app Web `BotX Web` a été publié sur le site Hosting séparé `onexbet-botx`; l’URL publique répond en HTTPS.
- [x] La preview et l’URL publique ont été inspectées sans saisir d’identifiants One Bet, placer de mise ou envoyer une commande Crash; le ZIP source ne contient ni `.env.local` ni secret Admin.
- [ ] Tester le parcours d’authentification et l’aller-retour réel d’une commande Crash avec le compte One Bet; aucun identifiant de compte n’a été fourni pour ce test. L’ajout de `onexbet-botx.web.app` aux domaines autorisés Auth reste à faire par un propriétaire, car le compte actuel ne permet pas de modifier ce paramètre.

# Compte à rebours du jeu Crash

- [x] Dans Crash uniquement, conserver le décompte vidéo de 4 à 1 sur quatre secondes et afficher « Votre pari est accepté ! » uniquement lorsqu’une mise de la session a été débitée et placée en file; ne jamais présenter une mise fictive comme acceptée.
- [x] Reproduire fidèlement la forme, la trajectoire, l’orientation, l’espacement et les couleurs des barres visibles dans la vidéo aux états 4, 3, 2 et 1; conserver un seul trait orange mobile, laisser les repères blancs s’atténuer, et garder le trait visible au dernier chiffre même lorsque le message existant se superpose. Ne rien changer à Aviator, au jeu, au message ni au placement des paris.
- [x] Ajouter près du solde Crash un pictogramme vectoriel `+` identique au visuel fourni; ce pictogramme est strictement décoratif, non cliquable, sans dépôt et sans effet sur le solde.
- [x] Capturer le dernier état du compteur dans l’aperçu et confirmer qu’il reste visible au-dessus du message. Les tests, le typecheck et l’export Expo Web passent; la compilation APK et son test natif restent en attente du jeton EAS fourni dans le Dashboard sécurisé.

Contrôles : 35 tests de routage/bridge, 8 tests métier, 25 tests CORS, typecheck et export Expo Web passent; Expo Doctor est à 21/21 après alignement des cinq dépendances. Le test de déconnexion d’authentification est ignoré dans cet environnement; aucun pari n’a été placé.

# Préparation APK Android — stabilité et compatibilité

- [x] Vérifier l’identité du projet ciblé : `1xbet.cm`, slug `oneXbet-arn`, paquet Android `space.manus.onexapp.t233838180102903`, identifiant EAS `405b0048-251d-4c4c-8092-5d49c8de8c96`; profil EAS `preview` configuré pour un APK interne.
- [x] Vérifier que le projet déclare une API Android minimale 24 et les ABI `armeabi-v7a` et `arm64-v8a`; le WebView natif désactive les commandes de zoom. Les ajouts visuels sont vectoriels et redimensionnables.
- [x] Aligner `expo`, `expo-constants`, `expo-linking`, `expo-router` et `expo-sqlite` sur les versions correctives attendues par Expo SDK 57; Expo Doctor passe maintenant 21/21.
- [ ] Configurer le jeton Expo uniquement dans le champ sécurisé du Dashboard; ne jamais le coller dans le chat ou l’enregistrer dans les sources. Vérifier l’accès du compte EAS au projet ID ci-dessus avant de lancer l’APK.
- [ ] Après compilation, installer et ouvrir les jeux sur APK Android, vérifier l’absence de fermeture/arrêt système, boutons visibles, safe area, assets et échelles stables sur plusieurs appareils ou émulateurs. Le Sandbox n’a pas d’Android SDK, d’`adb` ni d’émulateur; cette validation physique reste à faire.

# Affichage Lucky Wheel sur Android

- [ ] Sur la page « Escalier du succès », afficher intégralement la bannière Lucky Wheel sur Android : contraindre conteneur et image à la largeur disponible, conserver son ratio source 1002×235 et `contain`, sans couper le texte ni le visuel et sans débordement horizontal. Ne pas modifier l’asset source, les autres vignettes, ni la logique des jeux.
- [ ] Confirmer les dimensions responsives avec les vérifications locales et vérifier l’APK Android après le prochain build; la validation native sur appareil reste à faire.

# Apple of Fortune Android

- [ ] Le bouton « RÉCUPÉRER LES GAINS » reste bleu et lisible dans tous ses états visuels; il demeure désactivé lorsque les gains sont à zéro, donc aucun retrait n’est déclenché sans gain.
- [ ] La flèche « Retour aux jeux » fonctionne sur Android, revient à l’onglet principal « Populaire » avec son sous-onglet « 1xGames » (`/?topTab=games`); son contrôle est facilement touchable.
- [x] La source passe maintenant `topTab='games'`; les 36 tests de navigation/bridge et `pnpm check` réussissent. Le retour tactile sur un APK Android réel reste à vérifier.
- [ ] « JOUER » doit réagir plus vite au premier clic, sans nouveau loader ni confirmation supplémentaire. Retirer le spinner provisoire et ne monter la grille de paramètres que lorsqu'elle est ouverte afin de réduire le travail JS lors du clic. Garder le retour de pression, le débit validé avant la manche, le verrou existant et la reprise après refus; ne pas modifier le pari en un clic, le retrait, les règles ou le solde. L'optimisation source peut être vérifiée sans mise réelle; le gain de latence reste à mesurer sur l'APK Android.
- [x] Optimisation source réalisée : `SettingsSheet` n'est monté que lorsque `settingsOpen` est vrai, évitant la construction de sa grille cachée au clic et aux changements de solde. Spinner provisoire retiré; `startRound` est strictement identique au checkpoint parent. TypeScript, lancement 39/39, Node 85/85 et bundles Android JS/Web passent; lint ciblé 0 erreur et 5 avertissements existants. Aucun test avec solde réel; aucune mesure native de latence.

# Plateau Wild West Gold sur Android

- [x] Source/layout WWG conserve les six rangées et leurs PNG au-dessus du cadre, réduit proportionnellement la zone sur les hauteurs courtes et place le panneau de commandes après le ScrollView du plateau. Les mises, boutons, règles de jeu et le solde partagé restent inchangés; logique 8/8, responsive 3/3, icons 1/1 et export Android JS passent. Le résultat visuel natif reste à confirmer.
- [ ] Revalider l’interaction du jeu après affichage sur l’APK réel; la validation physique reste à faire après compilation.

# Bannière My Casino sur Android

- [ ] Dans l’onglet Casino, afficher l’asset My Casino sans agrandissement/cadrage excessif : conteneur limité à la largeur disponible avec marges latérales de 16 dp, ratio source 1200×525, image complète en `contain`, label et action conservés. Ne pas retoucher l’asset ni redimensionner les autres images Casino.
- [ ] Confirmer sur l’APK Android que le bandeau ne déborde pas du viewport et garde une échelle cohérente sur les tailles d’écran supportées.

# Installation APK sur Android

- [ ] Déterminer les versions Android/appareils qui affichent « Application non installée »; relever la version et le profil de l’APK, le modèle, la version Android, l’ABI et le détail/code fourni par l’installateur. Comparer avec `minSdkVersion`, `targetSdkVersion` et les ABI contenues dans l’APK avant toute modification.
- [ ] Après correction et build Dashboard autorisé, installer réellement l’APK sur les appareils/version Android pris en charge et confirmer qu’aucun rejet d’installation ne persiste. Ne pas changer l’identifiant d’application ou la signature existante pendant le diagnostic.
- [x] Correction source testée : conteneur et image Lucky Wheel sont limités à la largeur du viewport, au ratio 1002×235, en `contain`; l’asset, les autres vignettes et la logique restent inchangés. Le rendu natif sur APK reste à confirmer.
- [x] Correction source testée : retrait AOF bleu et lisible même à gains nuls (toujours désactivé); retour par `/?topTab=games` vers « Populaire → 1xGames » avec zone tactile élargie. Le retour natif sur APK reste à confirmer.
- [x] Correction source testée : largeur explicite 100 % pour le plateau et chaque rangée, élévation de la grille au-dessus du cadre; logique et règles inchangées. Le rendu et l’interaction Android restent à confirmer.
- [x] Correction source testée : image My Casino limitée au viewport avec 16 dp de marge, ratio source 1200×525 et `contain`; libellé/action et autres images préservés. Le rendu sur APK reste à confirmer.
- [x] Audit de configuration : paquet `space.manus.onexapp.t233838180102903`, profil EAS `preview` APK interne, `minSdkVersion: 24` (Android 7.0+) et ABI ARM `armeabi-v7a` + `arm64-v8a`; aucune surcharge `targetSdkVersion` définie dans `app.config.ts`. Cela ne suffit pas à identifier la cause sans l’appareil et le message complet.

# Priorité critique — fermeture spontanée et APK sur les téléphones ciblés

- [ ] Identifier les Samsung Galaxy Z Fold et autres téléphones exacts où l’installation échoue ou l’app se ferme : modèle, version Android/One UI, version/date de l’APK, écran/jeu, action et moment précédant l’incident, résultat visible (écran Android, connexion, lobby, écran blanc); recueillir une trace Android si c’est une fermeture de processus.
- [ ] Reproduire et distinguer arrêt du processus Android, perte du renderer d’un jeu, retour d’accès Firebase/abonnement à la connexion et navigation normale. Localiser la cause prouvée avant de modifier; valider l’absence de fermeture répétée sur les appareils réellement visés.
- [ ] Préparer un APK courant depuis la source acceptée au Dashboard, en conservant le paquet et la signature existants; tester installation et usage sur le téléphone qui échouait et sur un téléphone qui fonctionne. Aucun build Dashboard sans autorisation/jeton correctement configuré en lieu sûr; aucun build natif dans le Sandbox.
- [ ] Auditer les fichiers/ressources obsolètes et supprimer uniquement ceux démontrés inutilisés, après contrôle des références dynamiques et des usages Expo; ne jamais supprimer ou réinitialiser les données Firebase/SQLite, les comptes, le solde, les schémas, les identifiants ou fichiers référencés. Refaire les contrôles après chaque suppression.
- [x] Mitigation appliquée : le démarrage ne précharge plus toutes les routes et tous les jeux pendant le splash/connexion; après déverrouillage seul `/xgame-loading` est préparé, puis le jeu choisi est préchargé sur son écran de transition. Tests source/typecheck/export Web passés; stabilité native non certifiée.
- [x] Nettoyage statique réversible : suppression des neuf helpers Expo démontrés sans référence, retrait du script `reset-project` pointant vers un fichier absent. Aucun asset de jeu, code actif, fichier de compte, solde ou donnée Firebase/SQLite supprimé.
- [x] Suites fonctionnelles déclarées exécutées : lancement/navigation 38/38, logique Crash Point/Wild West 8/8, vidéo 5/5, abonnement 43 cas, navigation/couleurs 200 cas, CORS 25/25; test Firestore isolé 12/12; 85/85 tests Node du dépôt passés. `pnpm check` passe. Le test `auth.logout` est ignoré par la configuration actuelle.
- [x] Accès Casino vérifiés : garde d’authentification globale, filtre Casino du lobby, deux cartes du menu vers `/casino` et sections `Exclusives`, `1xLive`, `Machines à sous Populaire`. Limite existante confirmée : les deux cartes aboutissent au même écran et les jeux restent des placeholders réservés à l’administration; aucun faux jeu n’a été activé.
- [ ] Le lint complet reste en échec : 130 erreurs et 169 avertissements (299 diagnostics). Les nouveaux helpers/tests responsive et le test d’icônes passent le lint ciblé sans diagnostic; `WildWestGoldGame.tsx` rapporte encore 22 erreurs et 4 avertissements, et `AviatorGameScreen.tsx` conserve une erreur `react-hooks/set-state-in-effect` vers la ligne 132 ainsi qu’un avertissement pour `TOKEN_COLORS` inutilisé. Aucun diagnostic global n’est masqué.
- [x] Dans `WildWestGoldGame.tsx`, retirer l’affectation `gameStateRef.current` du corps de rendu et la déplacer dans un effet dépendant de `mode`, `phase`, `safe` et `selected`, pour que le listener Firestore reçoive l’état à jour sans déclencher de boucle ni toucher à la logique de jeu. Le test de régression, les tests métier, TypeScript passent; le lint de ce fichier a une erreur `react-hooks/refs` de moins.

# Chargement stable et sans doublon

- [x] Le splash global des huit pictogrammes se joue une seule fois au démarrage et ne redémarre pas lors de l’ouverture d’un jeu. Chaque lancement présente au plus une séquence de chargement stable, liée à la préparation du jeu sélectionné, sans timer générique fixe de 2 secondes ni boucle de changement d’image toutes les 118 ms; une ressource déjà préparée est réutilisée sans second chargement. Exception préservée : Aviator garde son écran de connexion de 2,5 secondes, dans la limite antérieure de 3 secondes demandée. Contrôlé par le code et les tests de lancement.
- [x] Apple of Fortune attend les cinq assets locaux avant d’ouvrir l’écran et partage le cache avec `usePreloadGameAssets`, afin de ne pas afficher un second « Chargement… ». Crash conserve l’indicateur jusqu’au signal de réussite `onLoad` du WebView, puis le retire une seule fois. Crash Point charge la police d’icônes MaterialIcons dans la même transition, sans précharge redondante. Les contrôles d’accès restent actifs et aucun jeu non sélectionné n’est préchargé au démarrage. Tests lancement 38/38, logique 8/8, TypeScript et export Expo Web passent; lint ciblé des fichiers modifiés 0/0.
- [ ] Vérifier sur un APK Android physique la stabilité visuelle, l’absence de relance de loader et l’ouverture après readiness; la Preview et les tests de source seuls ne certifient pas ce comportement natif.

# Couleurs visibles et navigation de retour 1xGames

- [x] Audit statique des actions des cinq jeux — Apple of Fortune, Aviator, Crash, Crash Point et Wild West Gold. Les principaux CTA ont des fonds/libellés explicites ou des assets colorés; les commandes d’icône transparentes sont prévues ainsi. Défaut concret relevé : le bouton « Continuer » de victoire WWG a un libellé transparent sans fond dédié. L’audit source ne prouve pas le rendu APK.
- [x] Correctifs source des couleurs : vert des boutons principaux et du dépôt Aviator aligné sur `#17C653`, contour du gros bouton Aviator assorti à son état, bouton « Continuer » WWG rendu vert avec libellé contrasté (son action `closeWin` ne change pas) et surface enfant non interactive ajoutée aux fonds des CTA Aviator/AOF pour les peindre explicitement côté Android. Le bouton de récupération AOF reste bleu même inactif. Aucun handler de mise, gain ou solde n’a été modifié; les motifs de refus de mise déjà renvoyés sont maintenant visibles dans Aviator. Les tests de couleur/feedback sont inclus dans 85/85 tests Node; TypeScript et export Expo Web/JS Android passent.
- [x] Correctifs source des retours : les flèches Aviator, Crash Point et Wild West Gold utilisent `navigateTo1xGames`; la sortie de Crash ferme toujours les mises ouvertes avant la même destination, également utilisée par le retour matériel. AOF avait déjà `/?topTab=games`. La navigation cible le sous-onglet `1xGames`, pas une route d’historique indéterminée; test de régression inclus dans 85/85.
- [ ] Confirmer sur écrans de jeu et APK Android que les boutons ont bien leurs couleurs visibles et que chaque flèche atteint réellement `1xGames`. La Preview consultée affiche l’écran d’autorisation sans exposer les écrans de jeu; aucun appareil ou APK n’a été testé.
- [ ] Symptômes signalés sur l’APK Android : Aviator ne paraît pas coloré et le joueur ne peut pas miser; AOF « Récupérer les gains » ne paraît pas bleu. La capture reçue de WWG montre le bandeau et `2x`/`3x`, un grand plateau ocre, puis les commandes coupées en bas plutôt qu’un écran uniformément gris. Le layout et la peinture des couleurs sont corrigés dans la source; les trois petites icônes SVG n’utilisent plus de fetch d’URI. Cela ne démontre toujours pas le rendu APK ni une cause unique d’écran gris. Le dock AOF n’existe que pendant une manche active. Pour confirmer sur appareil, il faut encore l’identifiant/build installé, le modèle/Android et un logcat si le défaut persiste.
- [ ] Vérifier que l’APK compilée est réellement une mise à jour de l’ancienne : le package Android courant est `space.manus.onexapp.t233838180102903`, alors que l’APK historique documentée utilisait `com.rayan45.onexbetarn`; comparer aussi `versionCode` et certificat/keystore. Ne pas modifier package, version distante ou credentials sans preuve; aucun build n’est lancé ici.
- [ ] Ne pas déclarer l’application « sans plantage » sur les seuls tests statiques ou Preview : installer l’APK sur les appareils ciblés et reproduire les parcours de jeux sans solde réel; recueillir modèle/Android et logcat en cas de fermeture.

# Wild West Gold — plateau coupé sur Android

- [x] La capture utilisateur du 15 novembre montre la barre d’état, l’aide/bannière, les modes `2x`/`3x` et un grand plateau ocre; les cases sont peu discernables et les commandes basses ne sont pas dans le cadre. Le code place un plateau de 335 dp, six rangées de cases de 44 dp et des commandes de 102 dp dans une `View` non défilante, tandis que le parent coupe le débordement; cela rend le rognage crédible, sans prouver une fermeture native.
- [x] Adapter le layout WWG à la hauteur utile après safe-area/insets : conserver l’échelle de maquette sur les hauteurs suffisantes, réduire proportionnellement le plateau/cases en mode court, rendre seule la zone du plateau défilante avec indicateur et garder le panneau de commandes (dont « Jouer ») hors du ScrollView. Les assets, handlers `start`/`pick`/`collectWin`, règles de mise, solde et échanges BotX restent inchangés. Les 5 tests responsives WWG, les 13 tests WWG ciblés, `pnpm check` et l’export du bundle JavaScript Android sans APK passent.
- [x] Remplacer le chargement `SvgUri`/`fetch` des deux flèches de mode et du retour Bonus par les mêmes formes `Svg`/`Path` inline aux mêmes dimensions/couleurs. Test 1/1, TypeScript et exports Android JS/Web passent; seule la compatibilité d’icônes locales est traitée, pas la cause complète de l’écran gris.
- [x] Dans WWG, ancrer le plateau directement sous les sélecteurs `2x`/`3x` — sans grand espace vertical entre les modes et les colonnes — tout en conservant les dimensions responsives, les assets, les commandes, les mises, le solde et la logique existants. Remplacer le centrage vertical du contenu défilant par un ancrage en haut. Les tests responsives et la suite WWG ciblée passent à 13/13; `pnpm check` passe, et la capture Preview montre le plateau immédiatement sous `2x`/`3x`.
- [x] Dans WWG, placer le panneau bois contenant les boutons de mise et de jeu immédiatement sous la grille, sans espace blanc entre le bas du plateau et les commandes; garder le plateau responsive et défilable sur écran très court, et ne pas changer les assets, les mises, le solde ni les règles. Le `ScrollView` est limité à sa hauteur utile (flex-grow neutralisé); 13/13 tests ciblés, TypeScript et export JavaScript Android passent. La capture Preview après hard refresh confirme les six rangées et le panneau attenant; aucune APK n’a été compilée. Le rendu natif Android reste à confirmer.
- [ ] Rendre visibles sur APK Android les textures des 12 cases `2x` et des 18 cases `3x` avant et après un appui sur « Jouer ». Pour une mise inférieure ou égale au solde, le bouton doit faire apparaître la phase de jeu sans attendre Firebase; conserver la logique des mises, du solde et les callbacks existants. Le rendu source remplace maintenant le `ImageBackground` de chaque case par un enfant `Image` natif explicite et une couleur de secours; les handlers `start`/`pick` et leurs règles n’ont pas été modifiés. Les 15 tests WWG ciblés, `pnpm check` et l’export Android JavaScript passent; la Preview montre les textures des 12 cases `2x`. Les captures utilisateur `a4f22476-e8f5-4f93-9285-eb3b7c12fd01.jpg` (plateau vide APK) et `IMG_5596.PNG` (plateau en partie active) démontrent l’écart à résoudre. Le rendu natif n’est pas certifié; aucune APK n’a été compilée.
- [ ] Vérifier le rendu/les commandes sur l’APK Android réelle (Fold fermé et ouvert, sans solde réel); les tests de code et Preview Web ne certifient pas le rendu natif.

# Aviator sur Samsung Galaxy Z Fold — « Encaisser »

- [x] Examiner les deux vidéos Fold et intégrer le retour utilisateur : la zone de paris inférieure est comprimée et peut être coupée sur la surface courte; les extraits ne prouvent pas un pari actif. Le code n’affiche « Encaisser » que pour une mise active non encaissée pendant le vol; ce comportement doit rester distinct du problème de visibilité des boutons « Miser ».
- [x] Vérifier que les deux panneaux reçoivent chacun leur pari et leur propre callback `cashOut`, et que `placePendingBet` crée une mise active pendant un vol avant le crash. Le test Aviator 10/10, les deux tests Fold 2/2 et la suite Node 85/85 passent. Ne pas changer la logique de pari ou le solde pour masquer l’état.
- [x] Correctif responsive Fold codé : pour `usableHeight < 1000 dp`, calculer le graphe entre 120 et 320 dp en réservant 520 dp aux commandes; activer le défilement vertical imbriqué et son indicateur sur le ScrollView parent, sans doubler les safe areas. Le calcul/test ciblé passe; `pnpm check` et l’export Expo Web passent, et Preview répond HTTP 200. La logique de pari et le solde restent inchangés.
- [ ] Vérifier sur APK réel en Fold fermé et déplié que les deux actions restent visibles/atteignables et qu’un pari de démonstration actif fait bien apparaître « Encaisser »; ne pas engager de solde réel pour le test.
- [x] Recomposer les deux panneaux Aviator selon la maquette Android fournie : onglets « Miser / Auto » pleine largeur; à gauche, ligne − / montant / + et grille 2 × 2 de presets 100, 200, 500 et 1 000; à droite, un vrai `Pressable` vert fonctionnel « Miser » avec le montant XAF, large comme dans la référence (environ 55 % de la rangée) et de hauteur alignée sur les contrôles. Afficher 25 XAF à l’ouverture. Conserver le minimum de validation, les couleurs et états `Miser`/`Annuler`/`Encaisser`, les callbacks, la logique de mise et le solde inchangés; vérifier le rendu Preview. L’APK Android restera à valider sur appareil.
- [x] Apple of Fortune : ne modifier que « RÉCUPÉRER LES GAINS »; conserver son fond bleu #3E83C7 et sa surface native colorée, avec le même gabarit que « GAINS ACTUELS » (largeur 100 %, maximum 286 dp, hauteur 38 dp). Ne pas toucher au plateau, aux montants, aux transitions, à la logique ni au solde. La source est déjà alignée; test de garde-fou ajouté. Aucun APK compilé.
