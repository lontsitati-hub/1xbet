# Analyse — Championnats dynamiques, clubs associés et API sportive

## Objet

Cette note analyse la modification demandée sans modifier le code source : depuis l’icône Football de la section « Types de sports », afficher des championnats dynamiques, associer à chaque championnat ses clubs, puis afficher les matchs fournis par une API sportive.

## Constat dans le projet

Le clic sur Football existe déjà dans `src/components/tabs/PopularTab.tsx` et redirige vers `/championships`.

L’écran `src/app/championships.tsx` existe déjà, mais sa source de données est principalement statique : tableaux `featured`, `countries`, `leagues` et génération artificielle de `longLeagueRows`. Les compteurs et identifiants sont donc de démonstration et ne reflètent pas les matchs réellement disponibles.

La persistance locale contient déjà les champs nécessaires à une partie du besoin : la table SQLite `mache` dans `src/services/db.ts` stocke notamment `sport`, `homeTeam`, `awayTeam`, `homeLogo`, `awayLogo`, `league`, `date`, `score` et les cotes. Le panneau administrateur écrit ces données avec `insertMache()`.

Le panneau administrateur permet déjà de choisir un championnat dans `RECOGNIZED_CHAMPIONSHIPS`, de créer un championnat personnalisé et de sélectionner des logos d’équipes. Cependant, le championnat est actuellement stocké surtout comme un libellé texte. Aucun identifiant canonique de championnat ou de club provenant d’une API n’est conservé dans le modèle SQLite.

## API déjà présentes

Il n’existe pas d’intégration actuelle de flux de matchs avec une API sportive.

Les appels réseau repérés sont les suivants :

- `src/components/admin/CreateMatchTab.tsx` utilise l’endpoint de recherche ESPN pour l’autocomplétion de noms d’équipes et de logos.
- `src/components/admin/LogoPickerModal.tsx` utilise TheSportsDB, ESPN et SofaScore pour rechercher des clubs et leurs logos.
- `src/data/popularMatches.ts` contient des matchs mockés avec des URLs de logos API-Sports, mais ce fichier n’est pas un flux distant de matchs.
- `src/constants/teamLogos.ts` contient un catalogue local de clubs, sélections et compétitions, avec des logos et libellés.
- `src/utils/logoResolver.ts` valide certaines URLs de logos, mais ne récupère aucun calendrier ni résultat.
- Firebase/Firestore est utilisé pour l’authentification, les profils et les droits, pas pour les matchs sportifs.
- `axios` est déclaré dans `package.json`, mais aucune utilisation applicative active n’a été identifiée dans `src`.

Conclusion : le projet possède déjà des sources de logos et des données locales de matchs, mais pas d’API de fixtures/live scores reliée à l’écran Championnats.

## Correspondance championnat → clubs

Le raisonnement est cohérent, mais il faut distinguer trois relations :

1. Un championnat possède un identifiant stable et un libellé.
2. Un championnat possède des clubs participants, eux-mêmes identifiés de manière stable.
3. Un match appartient à un championnat et référence deux clubs avec leurs identifiants, noms, logos et pays.

Le rapprochement par nom seul serait fragile : accents, traductions, sponsors, variantes comme « Ligue 1 », « Ligue 1 (France) » ou « Ligue 1 Uber Eats », noms abrégés et changements de saison peuvent créer des doublons ou des associations erronées.

La structure cible devrait donc conserver, au minimum, un identifiant externe de championnat, un identifiant externe pour chaque équipe et la saison. Le libellé et les logos serviraient à l’affichage, mais ne devraient pas être la seule clé de rapprochement.

Le catalogue actuel de `teamLogos.ts` peut servir de fallback visuel et de compatibilité avec les matchs créés manuellement. Il ne doit pas être remplacé brutalement par les données de l’API, car il couvre aussi FIFA, Mortal Kombat, sélections et clubs spécifiques au projet.

## API évaluées

### API-Football / API-Sports

La documentation officielle annonce plus de 1 200 compétitions et coupes, avec fixtures, équipes, logos, livescore, événements, classements et statistiques. Les matchs et événements sont annoncés comme mis à jour toutes les 15 secondes. Le plan gratuit annoncé est limité à 100 requêtes par jour, sans carte bancaire, tout en donnant accès aux endpoints et compétitions avec des limites de saisons.[1]

Cette API correspond bien au besoin fonctionnel : liste de compétitions, équipes d’une compétition, fixtures par compétition/date, logos et statuts live. Sa limite principale est le quota quotidien. Une application mobile ne doit donc pas interroger directement l’API à chaque rendu ou pour chaque ligne. Il faudrait prévoir cache, synchronisation mesurée, déduplication et idéalement une couche serveur/proxy pour protéger la clé API.

### TheSportsDB

TheSportsDB propose une API JSON gratuite avec ligues, équipes, événements et visuels. La documentation expose précisément des opérations utiles pour le besoin : toutes les ligues, équipes d’une ligue, événements suivants d’une ligue, calendrier par jour ou par saison, badges de ligue et logos d’équipes.[2]

Un test en lecture seule des endpoints publics a confirmé qu’ils retournent des données structurées : une ligue peut fournir son identifiant et sa saison, les équipes fournissent `idTeam`, `idLeague`, nom et badge, et les événements fournissent `idEvent`, `idLeague`, équipes, date, badges et scores lorsqu’ils existent.

La limite importante est que la page officielle réserve les livescores « 2min » et certaines fonctions avancées à l’offre Premium. TheSportsDB peut donc convenir pour le catalogue championnat → clubs → calendrier, mais il faut vérifier précisément la fraîcheur et la couverture attendues avant de le choisir comme source principale de live.[3]

### football-data.org

football-data.org modélise clairement les compétitions, saisons, équipes et matchs. La documentation prévoit des filtres par statut, dates et saison. Le plan gratuit documenté est limité à certaines compétitions et à 10 requêtes par minute pour les clients enregistrés.[4]

Cette API est propre pour un catalogue de compétitions européennes et des calendriers, mais elle est moins adaptée à l’objectif de couverture très large visible dans la vidéo, notamment pour les compétitions africaines ou très spécifiques. Elle n’est pas la meilleure correspondance si l’objectif est de reproduire une liste extensive de championnats et de live scores.

## Recommandation d’architecture

Le besoin est techniquement faisable, mais il ne faut pas connecter directement une API à l’écran en remplaçant les tableaux existants sans couche de normalisation.

La logique devrait être séparée en quatre niveaux :

- **Source distante** : récupération des compétitions, équipes, logos et matchs.
- **Normalisation** : conversion des réponses API vers un modèle interne commun.
- **Cache/persistance** : conservation locale des derniers résultats et des identifiants externes.
- **Interface** : regroupement par championnat, compteurs, favoris, filtres live/avant-match et cartes de matchs.

Le panneau administrateur devrait rester compatible avec les matchs manuels. Un match créé manuellement doit continuer à apparaître même s’il n’a pas d’identifiant API. Inversement, un match API ne doit pas être transformé automatiquement en coupon ou en match administrateur sans décision explicite.

## Points de vigilance

- L’API-Football gratuite ne permettrait pas un rafraîchissement agressif pour tous les championnats avec seulement 100 requêtes par jour.
- L’exposition d’une clé API dans une application mobile est un risque ; une couche serveur est préférable.
- Les noms de championnats de l’API et ceux du panneau administrateur ne correspondent pas toujours exactement.
- Les logos peuvent venir de domaines différents et certains sont des URLs dynamiques ; le résolveur actuel devra rester compatible.
- Les matchs API ont souvent des statuts, fuseaux horaires, saisons et identifiants distincts des valeurs actuelles du type `BetEvent`.
- La cote 1X2 n’est pas toujours fournie par les offres gratuites ou peut être disponible via un endpoint séparé. Il ne faut pas supposer que chaque match API possède automatiquement les cotes affichées dans la vidéo.
- Les événements live, les événements pré-match et les matchs simulés FIFA/Mortal Kombat/Poker doivent rester distingués.
- Les favoris actuels sont conservés uniquement dans l’état React local de `championships.tsx`; leur persistance devra être décidée séparément.

## Conclusion

Le raisonnement est bon sur le principe : la liste des championnats doit être dérivée de données réelles, chaque championnat doit être relié à ses clubs et les matchs doivent être affichés dans le même écran.

La première décision importante n’est pas visuelle mais structurelle : choisir une source de vérité et introduire des identifiants stables pour championnat, saison, équipe et match. Pour la couverture et les données live, API-Football/API-Sports est la candidate la plus proche du besoin, avec une contrainte forte de 100 requêtes par jour en gratuit.[1] TheSportsDB est une alternative intéressante pour les ligues, clubs, badges et calendriers, mais sa couverture live gratuite doit être considérée comme insuffisante tant qu’elle n’est pas validée pour le niveau de fraîcheur recherché.[2][3]

Aucun fichier source du projet n’a été modifié dans le cadre de cette analyse.

## Mise en œuvre retenue

TheSportsDB a été branchée dans `src/services/sportsApi.ts` avec le token public gratuit documenté dans ses exemples. L’écran `src/app/championships.tsx` charge les ligues en mode Avant-match, récupère les événements à l’ouverture d’une ligue, affiche les clubs et badges renvoyés par l’API, puis conserve les matchs locaux et le fallback existant si le réseau ou l’API échoue. Aucun secret API-Football n’est stocké dans le projet.

## Ajustements demandés d’après la vidéo

- Les ligues utilisent maintenant les données détaillées `search_all_leagues.php?s=Soccer`, ce qui permet d’afficher un badge de compétition lorsqu’il est fourni.
- Les compteurs sont affichés avec le nombre d’événements réellement chargés. Avant le premier chargement d’une ligue, le compteur affiche `—` plutôt que d’inventer un nombre.
- Pour les événements TheSportsDB qui ne fournissent pas de cotes, les marchés V1/X/V2 utilisent une valeur pseudo-aléatoire stable comprise entre 1,00 et 10,00. La valeur est dérivée de l’identifiant du match et du marché afin de rester stable pendant les re-rendus. Ces cotes sont des valeurs d’affichage et ne constituent pas des cotes réelles fournies par l’API.

## Corrections finales alignées sur la vidéo

- Le mode initial de l’écran Championnats est maintenant `Avant-match`, comme dans l’état observé de la vidéo.
- Les compteurs des douze premières ligues sont préchargés en arrière-plan avec leurs événements ; les autres affichent `—` jusqu’à leur ouverture afin de ne pas inventer de données ni saturer l’API gratuite.
- Les badges détaillés des ligues sont affichés lorsqu’ils sont fournis.
- Les dates sont formatées au format `JJ.MM.AAAA (HH:MM)` et les cartes indiquent `Soon` ou `LIVE` selon le statut disponible.
- Une tentative de récupération du livescore est ajoutée, mais TheSportsDB a répondu que cet endpoint demande une clé Premium. Le fallback local reste donc nécessaire pour le mode live gratuit.
- Les cotes V1/X/V2 TheSportsDB restent pseudo-aléatoires stables entre 1,00 et 10,00, car l’API gratuite ne fournit pas de cotes.

## Références

[1]: https://www.api-football.com/ "API-Football — couverture, endpoints et plan gratuit"
[2]: https://www.thesportsdb.com/docs_api_guide "TheSportsDB — guide officiel des endpoints"
[3]: https://www.thesportsdb.com/free_sports_api "TheSportsDB — offre API gratuite et fonctionnalités Premium"
[4]: https://www.football-data.org/documentation/api "football-data.org — documentation officielle de l’API"
