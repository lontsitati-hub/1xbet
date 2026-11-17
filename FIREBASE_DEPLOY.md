# Préparer Firebase Hosting et l’API Manus de coupons

## Architecture retenue

Firebase Hosting reste l’hébergement du client Expo Web et Firebase Authentication reste l’identité. Le nouveau service Manus/MySQL ne remplace que le stockage des coupons partagés. Les routes déjà utilisées par le reste de l’application (`/api/sports/football/**`, `/api/trpc`, authentification, `/manus-storage/**`) doivent continuer à être servies par leur backend actuel; ne les redirigez pas vers l’API de coupons Manus.

Le client peut contacter l’API Manus par `EXPO_PUBLIC_COUPON_API_URL`, configurée au moment du build et contenant l’origin HTTPS du service sans suffixe `/api`. Si cette variable est vide, le client conserve exactement son comportement Firestore actuel. Une fois l’URL configurée, les nouvelles publications vont dans Manus; une lecture d’un ancien code absent de MySQL se replie vers Firestore uniquement pour la réponse structurée `404` / `coupon_not_found`, jamais pour une route invalide ou une panne. Avant chaque publication Manus, le client lit le document Firestore correspondant et refuse le code s’il appartient à un autre UID; un ancien document du même propriétaire reste intact. Firestore n’est pas supprimé et aucune donnée existante n’est modifiée.

## Préparation actuelle

- Le projet Firebase confirmé est `onexbet-7eebd`; le service Manus vérifie le Firebase ID token de ce projet.
- Les origines par défaut `https://onexbet-7eebd.web.app` et `https://onexbet-7eebd.firebaseapp.com` sont autorisées par CORS. Ajouter séparément tout domaine Hosting personnalisé réellement utilisé.
- Le build Expo Web produit le client dans `dist/client`; la sortie du serveur OneXBet existant et ses routes métier restent distinctes de la nouvelle API Manus.
- `firebase.hosting.template.json` est un fragment d’exemple et n’active rien dans `firebase.json`. Il garde des réécritures Cloud Run pour les routes backend existantes, puis le fallback SPA. Ne pas les remplacer par la nouvelle API des coupons.
- Le site Firebase public testé renvoyait actuellement du HTML pour `/api/health` et `/data/club-logos-index.json`; vérifier ces deux chemins avant toute nouvelle publication, car la réponse HTML ne prouve pas qu’une API ou l’index JSON fonctionne.

## Étapes de mise en service

1. L’export/import Firestore est facultatif : sans migration, le client continue de lire les anciens coupons sur Firestore quand Manus répond `404 coupon_not_found`. Ne supprimer aucun document historique.
2. Si une copie de l’historique dans MySQL est souhaitée, exporter `coupon_shares`, garder l’export brut en lieu sûr puis le normaliser selon le document `FIRESTORE_IMPORT_FORMAT.md` fourni avec le backend Manus séparé. Vérifier les codes, UIDs, payloads et dates avant revue; le script insère les codes absents, conserve les enregistrements identiques et annule en cas de collision. Il n’écrit jamais dans Firestore.
3. L’infrastructure Manus signale un déploiement réussi au checkpoint `36fead2`, mais l’origin HTTPS permanente n’est pas encore confirmée : le domaine candidat historique répond `404` à `/api/health`. Vérifier le domaine exact avant de configurer le client; la page Preview n’est pas une URL de production et ne pas lancer de publication redondante avant ce contrôle.
4. Autoriser les origines Firebase exactes dans CORS, puis définir `EXPO_PUBLIC_COUPON_API_URL` pour le build de production. Cette valeur est publique et doit être l’origin seulement, par exemple `https://api.example.tld`.
5. Garder les réécritures Hosting actuelles pour les API existantes de l’application. Conserver les sections `functions` et `firestore` dans `firebase.json` et vérifier que le fallback SPA ne masque pas leurs routes.
6. Tester avec le compte Firebase réel : authentification, partage d’un nouveau code vers Manus, rechargement d’un code Manus, repli Firestore sur un ancien code, logo JSON et API sport. Ne supprimer aucun document Firestore après migration.

Pour le fragment Hosting, les URL propres et les en-têtes de cache, voir la [documentation officielle Firebase Hosting](https://firebase.google.com/docs/hosting/full-config). Le format et le script d’import contrôlé sont documentés dans le dépôt backend Manus séparé; aucune migration n’est requise pour continuer à lire les anciens codes.
