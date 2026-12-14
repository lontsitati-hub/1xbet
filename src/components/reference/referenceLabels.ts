import { useAppLanguage } from '@/services/appLanguage';

const EN: Record<string, string> = {
  'Populaires': 'Popular', 'Populaire': 'Popular', 'E-sport': 'Esports',
  'Types de sports': 'Sports', 'Tout': 'All', 'Football': 'Football', 'Zone de jeux': 'Game zone',
  'Basket-\nball': 'Basketball', 'Basket-ball': 'Basketball',
  'Hockey\nsur glace': 'Ice hockey', 'Hockey sur glace': 'Ice hockey',
  'Tennis de\ntable': 'Table tennis', 'Volleyball': 'Volleyball',
  'Événements à venir': 'Upcoming events', 'Matchs': 'Matches',
  'Populaire EN DIRECT': 'Popular LIVE', 'Le meilleur en Avant-match': 'Top pre-match',
  'Tournois EN DIRECT': 'LIVE tournaments', 'Recommandé': 'Recommended',
  'Casino populaire': 'Popular casino', 'Nouveautés casino': 'New casino games',
  'Catégories': 'Categories', 'Exclusives casino': 'Casino exclusives',
  'Casino en direct': 'Live casino', 'Sélectionnés pour vous': 'Selected for you',
  'Disciplines': 'Disciplines', 'E-sport EN DIRECT': 'LIVE esports',
  'E-sport - Avant-match': 'Pre-match esports', 'Tournois - EN DIRECT': 'LIVE tournaments',
  'Tournois - Avant-match': 'Pre-match tournaments', 'Machines à sous. Populaire': 'Popular slots',
  'Exclusives': 'Exclusives', 'Tendance': 'Trending', 'Pour vous': 'For you',
  'Meilleur': 'Top games', 'Machines à sous': 'Slots', 'Escalier du succès': 'Stairway to success',
  'Dés': 'Dice', 'Jeux de cartes': 'Card games', 'Loteries': 'Lotteries', 'Autres jeux': 'Other games',
  'Machines à\nsous': 'Slots', 'Casino en\ndirect': 'Live casino', 'Jeux TV': 'TV games',
  'Chasse &\npêche': 'Hunting & fishing', 'Ligue des nations de l’UEFA': 'UEFA Nations League',
  'Coupe du Golfe des nations': 'Gulf Cup of Nations', 'Matchs amicaux. Équipes nationales': 'International friendlies',
  'Démonstration': 'Demo', 'Paris d’avant-match': 'Pre-match betting',
  'EN DIRECT': 'LIVE', 'Italie. Série A': 'Italy. Serie A', 'Portugal. Primeira Liga': 'Portugal. Primeira Liga',
  'France. Ligue 1': 'France. Ligue 1', 'Handicap': 'Handicap',
  'Information': 'Information', 'Rappel local': 'Local reminder', 'Favoris': 'Favorites', 'Main 1': 'Hand 1', 'Main 2': 'Hand 2',
  'Paniers et gains': 'Buckets and wins', 'Filtrer les sports': 'Filter sports',
};

export function useReferenceLabel() {
  const { language } = useAppLanguage();
  return (label: string) => language === 'en' ? EN[label] || label : label;
}
