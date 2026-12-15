import { useCallback } from 'react';
import { AppLanguage, useBetStore } from '@/store/useBetStore';

type TranslationKey =
  | 'language'
  | 'french'
  | 'english'
  | 'myPanel'
  | 'panelSubtitle'
  | 'administration'
  | 'adminPanel'
  | 'createMatch'
  | 'coupon'
  | 'manageCoupons'
  | 'users'
  | 'database'
  | 'restrictedAccess'
  | 'usersAdminOnly'
  | 'addMatchToCoupon'
  | 'popular'
  | 'favorites'
  | 'coupons'
  | 'history'
  | 'menu'
  | 'balance'
  | 'betDetails'
  | 'betInformation'
  | 'accepted'
  | 'live'
  | 'won'
  | 'lost'
  | 'paid'
  | 'sell'
  | 'stake'
  | 'potentialGain'
  | 'events'
  | 'settings'
  | 'save'
  | 'cancel'
  | 'back'
  | 'profile'
  | 'deposit'
  | 'liveEvents'
  | 'preMatch'
  | 'bestEsports'
  | 'slots'
  | 'bestSlots'
  | 'liveCasino'
  | 'promoCodes'
  | 'promoPoints'
  | 'subscription'
  | 'subscriptionSubtitle'
  | 'userManagement'
  | 'userManagementSubtitle'
  | 'support'
  | 'supportSubtitle'
  | 'authenticator'
  | 'logout'
  | 'logoutSubtitle'
  | 'rechargeAccount'
  | 'enterRechargeAmount'
  | 'recharge'
  | 'ageNoticeTitle'
  | 'ageNoticeMessage'
  | 'ageNoticeAccept';

const catalog: Record<TranslationKey, Record<AppLanguage, string>> = {
  language: { fr: 'Langue', en: 'Language' },
  french: { fr: 'Français', en: 'French' },
  english: { fr: 'English', en: 'English' },
  myPanel: { fr: 'Mon Panel', en: 'My Panel' },
  panelSubtitle: { fr: 'Matchs, coupons, retraits et plus', en: 'Matches, coupons, withdrawals and more' },
  administration: { fr: 'Administration', en: 'Administration' },
  adminPanel: { fr: 'Panel Admin', en: 'Admin Panel' },
  createMatch: { fr: 'Créer match', en: 'Create match' },
  coupon: { fr: 'Coupon', en: 'Coupon' },
  manageCoupons: { fr: 'Gérer coupons', en: 'Manage coupons' },
  users: { fr: 'Utilisateurs', en: 'Users' },
  database: { fr: 'SQLite', en: 'SQLite' },
  restrictedAccess: { fr: 'Accès restreint', en: 'Restricted access' },
  usersAdminOnly: { fr: "La gestion des utilisateurs est réservée à l'administrateur.", en: 'User management is restricted to administrators.' },
  addMatchToCoupon: { fr: 'Ajoutez au moins 1 match au coupon', en: 'Add at least one match to the coupon' },
  popular: { fr: 'Populaires', en: 'Popular' },
  favorites: { fr: 'Favoris', en: 'Favorites' },
  coupons: { fr: 'Coupons', en: 'Coupons' },
  history: { fr: 'Historique', en: 'History' },
  menu: { fr: 'Menu', en: 'Menu' },
  balance: { fr: 'Solde', en: 'Balance' },
  betDetails: { fr: 'Informations sur le pari', en: 'Bet information' },
  betInformation: { fr: 'Informations sur le pari', en: 'Bet information' },
  accepted: { fr: 'Accepté', en: 'Accepted' },
  live: { fr: 'En direct', en: 'Live' },
  won: { fr: 'Gagné', en: 'Won' },
  lost: { fr: 'Perdu', en: 'Lost' },
  paid: { fr: 'Payé', en: 'Paid' },
  sell: { fr: 'Vendre', en: 'Sell' },
  stake: { fr: 'Mise', en: 'Stake' },
  potentialGain: { fr: 'Gain potentiel', en: 'Potential win' },
  events: { fr: 'Événements', en: 'Events' },
  settings: { fr: 'Paramètres', en: 'Settings' },
  save: { fr: 'Enregistrer', en: 'Save' },
  cancel: { fr: 'Annuler', en: 'Cancel' },
  back: { fr: 'Retour', en: 'Back' },
  profile: { fr: 'Profil personnel', en: 'Personal profile' },
  deposit: { fr: 'Dépôt', en: 'Deposit' },
  liveEvents: { fr: 'Pariez sur les événements en direct', en: 'Bet on live events' },
  preMatch: { fr: 'Avant-match', en: 'Pre-match' },
  bestEsports: { fr: "Les meilleurs événements d'e-sport", en: 'The best esports events' },
  slots: { fr: 'Machines à sous', en: 'Slots' },
  bestSlots: { fr: 'Les meilleures machines à sous', en: 'The best slot games' },
  liveCasino: { fr: 'Casino En Direct', en: 'Live Casino' },
  promoCodes: { fr: 'Codes promo', en: 'Promo codes' },
  promoPoints: { fr: 'Points promo : 0 PTS', en: 'Promo points: 0 PTS' },
  subscription: { fr: 'Mon abonnement', en: 'My subscription' },
  subscriptionSubtitle: { fr: 'Consulter votre durée et votre échéance', en: 'View your duration and expiry date' },
  userManagement: { fr: 'Gestion des Utilisateurs', en: 'User management' },
  userManagementSubtitle: { fr: 'Activer, suspendre et supprimer des comptes', en: 'Activate, suspend and delete accounts' },
  support: { fr: 'Assistance', en: 'Support' },
  supportSubtitle: { fr: 'Contactez-nous, nous vous aiderons', en: 'Contact us, we will help you' },
  authenticator: { fr: 'Authentificateur', en: 'Authenticator' },
  logout: { fr: 'Se déconnecter', en: 'Log out' },
  logoutSubtitle: { fr: 'Quitter la session actuelle', en: 'Leave the current session' },
  rechargeAccount: { fr: 'Recharger le compte', en: 'Top up account' },
  enterRechargeAmount: { fr: 'Entrez le montant à recharger (₣) :', en: 'Enter the amount to top up (₣):' },
  recharge: { fr: 'Recharger', en: 'Top up' },
  ageNoticeTitle: { fr: 'Attention', en: 'Attention' },
  ageNoticeMessage: {
    fr: 'Les jeux de casino et les paris ne sont pas autorisés pour les personnes de moins de 21 ans',
    en: 'Casino games and betting are not permitted for people under 21',
  },
  ageNoticeAccept: { fr: "J'accepte", en: 'I accept' },
};

export function translate(key: TranslationKey, language: AppLanguage): string {
  return catalog[key]?.[language] ?? catalog[key]?.fr ?? key;
}

export function useAppLanguage() {
  const language = useBetStore((state) => state.language);
  const setLanguage = useBetStore((state) => state.setLanguage);
  const t = useCallback((key: TranslationKey) => translate(key, language), [language]);
  return { language, setLanguage, t };
}

export type { TranslationKey };
