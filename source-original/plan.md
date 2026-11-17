# Couleurs et abonnements — modification du projet existant

Le projet Expo/React Native conserve son design, ses cinq thèmes et ses modes de fond. Les logos du header, les assets Poker et les mécanismes de paris restent inchangés. Les icônes des rails header/footer restent neutres hors sélection ; les images et libellés Types de sports suivent tous la couleur d’accent, sans clic.

Le formulaire existant UsersManagementTab demande une durée entière en jours pour tout nouveau compte utilisateur. Le profil Firestore conserve subscriptionStartedAt, fourni par serverTimestamp, et subscriptionDurationDays. La date d’échéance est dérivée de ces deux valeurs. Le renouvellement administrateur redémarre une période à la validation et réactive le statut. La création Firebase Auth se fait dans une instance secondaire sans remplacer la session administrateur.

La couche firebase.ts valide le rôle de l’administrateur sur le serveur et rejette les connexions expirées. Son écoute de session combine profil temps réel, revalidation périodique, retour au premier plan et alarme d’échéance. subscriptionClock.ts synchronise une horloge serveur via un document limité à un horodatage ; le calcul local n’autorise pas le renouvellement. Les règles Firestore utilisent request.time pour protéger côté serveur les droits et le contenu distant. Un compte expiré ne reçoit aucune permission de modifier son rôle, son statut ou sa durée. La désactivation est une restriction d’accès calculée : pas de suppression du compte ni de cron nécessaire.

Les anciens comptes sans période d’abonnement sont conservés sans mutation automatique et marqués « Durée non définie ». L’administrateur peut leur attribuer une période. Les administrateurs restent exempts. Cette compatibilité doit rester explicite et ne doit pas masquer l’absence d’une migration des comptes anciens.

## Structure

- src/utils/subscription.ts : validation de durée et calcul des échéances/jours restants.
- src/services/subscriptionClock.ts : temps serveur et projection monotone.
- src/services/subscriptionAccess.ts : lecture personnelle de l’abonnement.
- src/services/firebase.ts : création, renouvellement admin et contrôle continu d’accès.
- src/components/admin/UsersManagementTab.tsx : création et renouvellement avec durée.
- src/components/tabs/MenuTab.tsx et src/app/mon-abonnement.tsx : accès utilisateur et détail en lecture seule.
- firestore.rules et firebase.json : protection serveur préparée ; déploiement à certifier séparément selon les accès réels disponibles.

Ne pas déployer une nouvelle politique sur un projet Firebase existant sans connaître les règles actuelles et sans vérifier la compatibilité. Aucune connexion admin, aucun mot de passe et aucun jeton ne doit apparaître dans les livrables.
