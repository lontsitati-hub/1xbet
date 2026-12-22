// Logos NBA importés depuis NBA2.zip. Utilisés uniquement en fallback quand l’API ne fournit pas de logo.
export const NBA_LOGOS: Record<string, number> = {
  "Atlanta Hawks": require('@/assets/images/nba-teams/Eastern Conference/Atlanta Hawks/atlanta-hawks_small_circle.png'),
  "Boston Celtics": require('@/assets/images/nba-teams/Eastern Conference/Boston Celtics/boston-celtics_small_circle.png'),
  "Brooklyn Nets": require('@/assets/images/nba-teams/Eastern Conference/Brooklyn Nets/brooklyn-nets_small_circle.png'),
  "Charlotte Hornets": require('@/assets/images/nba-teams/Eastern Conference/Charlotte Hornets/charlotte-hornets_small_circle.png'),
  "Chicago Bulls": require('@/assets/images/nba-teams/Eastern Conference/Chicago Bulls/chicago-bulls_small_circle.png'),
  "Cleveland Cavaliers": require('@/assets/images/nba-teams/Eastern Conference/Cleveland Cavaliers/cleveland-cavaliers_small_circle.png'),
  "Dallas Mavericks": require('@/assets/images/nba-teams/Western Conference/Dallas Mavericks/dallas-mavericks_small_circle.png'),
  "Denver Nuggets": require('@/assets/images/nba-teams/Western Conference/Denver Nuggets/denver-nuggets_small_circle.png'),
  "Detroit Pistons": require('@/assets/images/nba-teams/Eastern Conference/Detroit Pistons/detroit-pistons_small_circle.png'),
  "Golden State Warriors": require('@/assets/images/nba-teams/Western Conference/Golden State Warriors/golden-state-warriors_small_circle.png'),
  "Houston Rockets": require('@/assets/images/nba-teams/Western Conference/Houston Rockets/houston-rockets_small_circle.png'),
  "Indiana Pacers": require('@/assets/images/nba-teams/Eastern Conference/Indiana Pacers/indiana-pacers_small_circle.png'),
  "LA Clippers": require('@/assets/images/nba-teams/Western Conference/LA Clippers/la-clippers_small_circle.png'),
  "Los Angeles Lakers": require('@/assets/images/nba-teams/Western Conference/Los Angeles Lakers/los-angeles-lakers_small_circle.png'),
  "Memphis Grizzlies": require('@/assets/images/nba-teams/Western Conference/Memphis Grizzlies/memphis-grizzlies_small_circle.png'),
  "Miami Heat": require('@/assets/images/nba-teams/Eastern Conference/Miami Heat/miami-heat_small_circle.png'),
  "Milwaukee Bucks": require('@/assets/images/nba-teams/Eastern Conference/Milwaukee Bucks/milwaukee-bucks_small_circle.png'),
  "Minnesota Timberwolves": require('@/assets/images/nba-teams/Western Conference/Minnesota Timberwolves/minnesota-timberwolves_small_circle.png'),
  "New Orleans Pelicans": require('@/assets/images/nba-teams/Western Conference/New Orleans Pelicans/new-orleans-pelicans_small_circle.png'),
  "New York Knicks": require('@/assets/images/nba-teams/Eastern Conference/New York Knicks/new-york-knicks_small_circle.png'),
  "Oklahoma City Thunder": require('@/assets/images/nba-teams/Western Conference/Oklahoma City Thunder/oklahoma-city-thunder_small_circle.png'),
  "Orlando Magic": require('@/assets/images/nba-teams/Eastern Conference/Orlando Magic/orlando-magic_small_circle.png'),
  "Philadelphia 76ers": require('@/assets/images/nba-teams/Eastern Conference/Philadelphia 76ers/philadelphia-76ers_small_circle.png'),
  "Phoenix Suns": require('@/assets/images/nba-teams/Western Conference/Phoenix Suns/phoenix-suns_small_circle.png'),
  "Portland Trail Blazers": require('@/assets/images/nba-teams/Western Conference/Portland Trail Blazers/portland-trail-blazers_small_circle.png'),
  "Sacramento Kings": require('@/assets/images/nba-teams/Western Conference/Sacramento Kings/sacramento-kings_small_circle.png'),
  "San Antonio Spurs": require('@/assets/images/nba-teams/Western Conference/San Antonio Spurs/san-antonio-spurs_small_circle.png'),
  "Toronto Raptors": require('@/assets/images/nba-teams/Eastern Conference/Toronto Raptors/toronto-raptors_small_circle.png'),
  "Utah Jazz": require('@/assets/images/nba-teams/Western Conference/Utah Jazz/utah-jazz_small_circle.png'),
  "Washington Wizards": require('@/assets/images/nba-teams/Eastern Conference/Washington Wizards/washington-wizards_small_circle.png'),
};

const normalizeNbaTeamName = (value: string) => value
  .replace(/^nba\s*[:·-]\s*/i, '')
  .replace(/^los angeles clippers$/i, 'LA Clippers')
  .trim()
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '');

const NBA_LOGOS_NORMALIZED = Object.entries(NBA_LOGOS).reduce<Record<string, number>>((accumulator, [name, source]) => {
  accumulator[normalizeNbaTeamName(name)] = source;
  return accumulator;
}, {});

export function getNbaLogo(teamName?: string): number | undefined {
  if (!teamName) return undefined;
  return NBA_LOGOS_NORMALIZED[normalizeNbaTeamName(teamName)];
}
