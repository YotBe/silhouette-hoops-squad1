import type { Kit } from '../art/kit';
import type { Sport } from '../art/portrait';

/**
 * Clubs, franchises and national teams, reduced to a name and shirt colours.
 * No crests or sponsors.
 */
export interface Team {
  name: string;
  sport: Sport;
  kit: Kit;
}

const INK = '#17120f';
const WHITE = '#ffffff';
const NAVY = '#1b2a5e';
const RED = '#d5202c';
const ROYAL = '#1d4fb8';
const SKY = '#8ccbf0';
const YELLOW = '#ffd400';
const GREEN = '#0a7a3c';

const fc = (name: string, kit: Kit): Team => ({ name, sport: 'football', kit });
const hoops = (name: string, kit: Kit): Team => ({ name, sport: 'nba', kit });

export const TEAMS = {
  /* ── Spain ── */
  barca: fc('Barcelona', { base: '#a50044', alt: '#004d98', pattern: 'stripes', trim: YELLOW, num: YELLOW }),
  real: fc('Real Madrid', { base: WHITE, trim: '#c8a14a', num: NAVY }),
  atleti: fc('Atlético', { base: WHITE, alt: '#d11a2a', pattern: 'stripes', trim: NAVY, num: NAVY }),
  sevilla: fc('Sevilla', { base: WHITE, trim: RED, num: RED }),
  valencia: fc('Valencia', { base: WHITE, trim: INK, num: INK }),
  villarreal: fc('Villarreal', { base: '#ffe14d', trim: ROYAL, num: ROYAL }),
  athletic: fc('Athletic Club', { base: WHITE, alt: '#d11a2a', pattern: 'stripes', trim: INK, num: INK }),
  realsoc: fc('Real Sociedad', { base: WHITE, alt: ROYAL, pattern: 'stripes', num: INK }),

  /* ── England ── */
  manutd: fc('Man United', { base: '#da1f2b', trim: INK, num: WHITE }),
  liverpool: fc('Liverpool', { base: '#c8102e', trim: WHITE, num: WHITE }),
  arsenal: fc('Arsenal', { base: '#ef0107', alt: WHITE, pattern: 'sleeves', trim: WHITE, num: WHITE }),
  chelsea: fc('Chelsea', { base: '#0b4bb3', trim: WHITE, num: WHITE }),
  city: fc('Man City', { base: SKY, trim: WHITE, num: WHITE, numOutline: '#1c2c5b' }),
  spurs: fc('Tottenham', { base: WHITE, trim: '#132257', num: '#132257' }),
  newcastle: fc('Newcastle', { base: WHITE, alt: INK, pattern: 'stripes', num: INK }),
  everton: fc('Everton', { base: ROYAL, trim: WHITE, num: WHITE }),
  leeds: fc('Leeds', { base: WHITE, trim: YELLOW, num: ROYAL }),
  westham: fc('West Ham', { base: '#7a263a', alt: SKY, pattern: 'sleeves', trim: SKY, num: WHITE }),
  villa: fc('Aston Villa', { base: '#7a1236', alt: '#95bfe5', pattern: 'sleeves', trim: '#95bfe5', num: WHITE }),
  leicester: fc('Leicester', { base: '#1a4fc4', trim: '#c8a14a', num: WHITE }),
  southampton: fc('Southampton', { base: WHITE, alt: RED, pattern: 'stripes', trim: INK, num: INK }),
  brighton: fc('Brighton', { base: WHITE, alt: '#0f5fc2', pattern: 'stripes', num: INK }),
  coventry: fc('Coventry', { base: '#7ec8ee', trim: NAVY, num: NAVY }),
  bolton: fc('Bolton', { base: WHITE, trim: NAVY, num: NAVY }),
  birmingham: fc('Birmingham', { base: '#1546b0', trim: WHITE, num: WHITE }),
  derby: fc('Derby', { base: WHITE, trim: INK, num: INK }),
  celtic: fc('Celtic', { base: WHITE, alt: '#1c8a4a', pattern: 'hoops', num: INK }),

  /* ── Germany ── */
  bayern: fc('Bayern', { base: '#dc052d', trim: WHITE, num: WHITE }),
  dortmund: fc('Dortmund', { base: '#fde100', trim: INK, num: INK }),
  leverkusen: fc('Leverkusen', { base: '#e32219', trim: INK, num: WHITE }),
  wolfsburg: fc('Wolfsburg', { base: '#65b32e', trim: WHITE, num: WHITE }),
  bremen: fc('Werder Bremen', { base: '#1d9053', trim: WHITE, num: WHITE }),
  hamburg: fc('Hamburg', { base: WHITE, trim: RED, num: '#17408b' }),

  /* ── France ── */
  psg: fc('PSG', { base: '#1a3a78', alt: RED, pattern: 'centre', trim: RED, num: WHITE }),
  monaco: fc('Monaco', { base: WHITE, alt: '#e3202b', pattern: 'diagonal', trim: '#e3202b', num: INK }),
  marseille: fc('Marseille', { base: WHITE, trim: '#2faee0', num: '#2faee0' }),
  lyon: fc('Lyon', { base: WHITE, trim: '#da1f2b', num: '#1a3a78' }),
  lille: fc('Lille', { base: '#e01e13', trim: NAVY, num: WHITE }),
  rennes: fc('Rennes', { base: '#e13327', alt: INK, pattern: 'halves', trim: INK, num: WHITE }),
  metz: fc('Metz', { base: '#7d1f3b', trim: WHITE, num: WHITE }),
  caen: fc('Caen', { base: RED, alt: '#1a3a9c', pattern: 'stripes', num: WHITE }),
  boulogne: fc('Boulogne', { base: RED, trim: INK, num: INK }),
  nimes: fc('Nîmes', { base: '#c4161c', trim: WHITE, num: WHITE }),
  auxerre: fc('Auxerre', { base: WHITE, trim: ROYAL, num: ROYAL }),
  bordeaux: fc('Bordeaux', { base: NAVY, trim: WHITE, num: WHITE, collar: 'v' }),
  cannes: fc('Cannes', { base: '#e3202b', trim: WHITE, num: WHITE }),
  montpellier: fc('Montpellier', { base: '#1b3f8f', trim: '#f27a1a', num: '#f27a1a' }),

  /* ── Italy ── */
  juve: fc('Juventus', { base: WHITE, alt: INK, pattern: 'stripes', trim: INK, num: YELLOW }),
  milan: fc('AC Milan', { base: RED, alt: INK, pattern: 'stripes', trim: INK, num: WHITE }),
  inter: fc('Inter', { base: '#1d55c4', alt: INK, pattern: 'stripes', trim: INK, num: WHITE }),
  roma: fc('Roma', { base: '#8e1f2f', trim: '#f0bc42', num: '#f0bc42' }),
  napoli: fc('Napoli', { base: '#2ba5e0', trim: WHITE, num: WHITE }),
  fiorentina: fc('Fiorentina', { base: '#5b2a91', trim: RED, num: WHITE }),
  parma: fc('Parma', { base: '#ffd91a', alt: '#1d3f9c', pattern: 'hoops', num: WHITE }),
  samp: fc('Sampdoria', { base: ROYAL, alt: WHITE, pattern: 'band', trim: WHITE, num: INK }),
  brescia: fc('Brescia', { base: '#2456bd', trim: WHITE, num: WHITE, collar: 'v' }),
  bologna: fc('Bologna', { base: '#1b2f6b', alt: RED, pattern: 'stripes', num: WHITE }),
  vicenza: fc('Vicenza', { base: WHITE, alt: RED, pattern: 'stripes', num: INK }),
  palermo: fc('Palermo', { base: '#f4a6c6', trim: INK, num: INK }),
  lazio: fc('Lazio', { base: '#9bd3f2', trim: WHITE, num: NAVY }),

  /* ── Netherlands, Belgium, Portugal ── */
  ajax: fc('Ajax', { base: WHITE, alt: RED, pattern: 'centre', trim: RED, num: INK }),
  psv: fc('PSV', { base: WHITE, alt: RED, pattern: 'stripes', num: INK }),
  feyenoord: fc('Feyenoord', { base: RED, alt: WHITE, pattern: 'halves', num: INK }),
  groningen: fc('Groningen', { base: WHITE, trim: '#1f9d55', num: '#1f9d55' }),
  genk: fc('Genk', { base: '#1650b5', trim: WHITE, num: WHITE }),
  charleroi: fc('Charleroi', { base: INK, alt: WHITE, pattern: 'stripes', num: RED }),
  liege: fc('Standard Liège', { base: '#d5202c', trim: WHITE, num: WHITE }),
  porto: fc('Porto', { base: WHITE, alt: '#1653b8', pattern: 'stripes', num: INK }),
  benfica: fc('Benfica', { base: '#e3202b', trim: WHITE, num: WHITE }),
  sporting: fc('Sporting CP', { base: WHITE, alt: '#0a8f4c', pattern: 'hoops', num: INK }),
  vitoria: fc('Vitória SC', { base: WHITE, trim: INK, num: INK }),

  /* ── Rest of Europe ── */
  basel: fc('Basel', { base: RED, alt: '#1d3f9c', pattern: 'halves', num: WHITE }),
  salzburg: fc('Salzburg', { base: WHITE, trim: RED, num: RED }),
  bryne: fc('Bryne', { base: '#cf1f2b', trim: WHITE, num: WHITE }),
  molde: fc('Molde', { base: '#1c57c0', trim: WHITE, num: WHITE }),
  malmo: fc('Malmö', { base: '#9fd2f0', trim: WHITE, num: NAVY }),
  zagreb: fc('Dinamo Zagreb', { base: '#1553c5', trim: WHITE, num: WHITE }),
  lech: fc('Lech Poznań', { base: '#1d55b8', trim: WHITE, num: WHITE }),
  olympiacos: fc('Olympiacos', { base: WHITE, alt: RED, pattern: 'stripes', num: INK }),
  galatasaray: fc('Galatasaray', { base: '#a32638', alt: '#fdb913', pattern: 'halves', num: WHITE }),
  fenerbahce: fc('Fenerbahçe', { base: '#14306b', alt: '#ffe600', pattern: 'stripes', num: WHITE }),
  trabzon: fc('Trabzonspor', { base: '#6d1f3c', alt: '#4fb3e8', pattern: 'stripes', num: WHITE }),
  rubin: fc('Rubin Kazan', { base: '#8e1f3a', trim: '#1f7a4c', num: WHITE }),
  batumi: fc('Dinamo Batumi', { base: WHITE, trim: '#1c57c0', num: '#1c57c0' }),

  /* ── The Americas ── */
  miami: fc('Inter Miami', { base: '#f7a8c9', trim: INK, num: INK }),
  galaxy: fc('LA Galaxy', { base: WHITE, trim: NAVY, num: NAVY }),
  lafc: fc('LAFC', { base: INK, trim: '#c8a14a', num: '#c8a14a' }),
  nycfc: fc('New York City', { base: SKY, trim: NAVY, num: NAVY }),
  nyrb: fc('NY Red Bulls', { base: WHITE, trim: RED, num: NAVY }),
  orlando: fc('Orlando City', { base: '#5b2a91', trim: '#f0bc42', num: WHITE }),
  chicago: fc('Chicago Fire', { base: '#c8102e', alt: WHITE, pattern: 'band', trim: NAVY, num: NAVY }),
  dcunited: fc('D.C. United', { base: INK, trim: RED, num: WHITE }),
  monterrey: fc('Monterrey', { base: WHITE, alt: NAVY, pattern: 'stripes', num: INK }),
  queretaro: fc('Querétaro', { base: '#1d4fb8', alt: INK, pattern: 'stripes', num: WHITE }),
  santos: fc('Santos', { base: WHITE, trim: INK, num: INK }),
  gremio: fc('Grêmio', { base: '#57b5e8', alt: INK, pattern: 'stripes', num: WHITE }),
  flamengo: fc('Flamengo', { base: RED, alt: INK, pattern: 'hoops', num: WHITE }),
  fluminense: fc('Fluminense', { base: '#7d1f3b', alt: '#1f7a4c', pattern: 'stripes', num: WHITE }),
  atleticomg: fc('Atlético MG', { base: INK, alt: WHITE, pattern: 'stripes', num: YELLOW }),
  corinthians: fc('Corinthians', { base: WHITE, trim: INK, num: INK }),
  cruzeiro: fc('Cruzeiro', { base: '#1a48ab', trim: WHITE, num: WHITE }),
  saopaulo: fc('São Paulo', { base: WHITE, alt: RED, pattern: 'band', trim: INK, num: INK }),
  boca: fc('Boca Juniors', { base: '#1a3a8f', alt: YELLOW, pattern: 'band', trim: YELLOW, num: '#1a3a8f' }),
  argentinos: fc('Argentinos Jrs', { base: '#d5202c', trim: WHITE, num: WHITE }),
  newells: fc("Newell's", { base: RED, alt: INK, pattern: 'halves', num: WHITE }),
  independiente: fc('Independiente', { base: '#c4122b', trim: WHITE, num: WHITE }),
  rosario: fc('Rosario Central', { base: '#14306b', alt: YELLOW, pattern: 'stripes', num: WHITE }),
  nacional: fc('Nacional', { base: WHITE, trim: '#1d3f9c', num: RED }),
  danubio: fc('Danubio', { base: WHITE, trim: INK, num: INK }),

  /* ── Asia ── */
  alnassr: fc('Al Nassr', { base: '#ffe014', trim: '#1d3f9c', num: '#1d3f9c' }),
  alhilal: fc('Al Hilal', { base: '#1553c5', trim: WHITE, num: WHITE }),
  alittihad: fc('Al Ittihad', { base: '#ffe014', alt: INK, pattern: 'stripes', num: WHITE }),
  vissel: fc('Vissel Kobe', { base: '#8e1f2f', trim: WHITE, num: WHITE }),
  emirates: fc('Emirates Club', { base: '#1f9d55', trim: WHITE, num: WHITE }),
  shandong: fc('Shandong', { base: '#f27a1a', trim: WHITE, num: WHITE }),

  /* ── National teams ── */
  argentina: fc('Argentina', { base: WHITE, alt: '#74b9ea', pattern: 'stripes', num: INK }),
  brazil: fc('Brazil', { base: '#ffdf00', trim: '#0a8f43', num: '#0a8f43' }),
  portugal: fc('Portugal', { base: RED, trim: GREEN, num: '#f6d45a' }),
  france: fc('France', { base: '#1b3fa8', trim: '#e3202b', num: WHITE }),
  spain: fc('Spain', { base: '#c8102e', trim: '#ffc400', num: '#ffc400' }),
  germany: fc('Germany', { base: WHITE, trim: INK, num: INK }),
  england: fc('England', { base: WHITE, trim: NAVY, num: NAVY }),
  italy: fc('Italy', { base: '#1d6fd6', trim: WHITE, num: WHITE }),
  netherlands: fc('Netherlands', { base: '#f36c21', trim: INK, num: INK }),
  croatia: fc('Croatia', { base: WHITE, alt: '#e3202b', pattern: 'checks', trim: '#1b3fa8', num: '#1b3fa8' }),
  belgium: fc('Belgium', { base: '#d11a2a', trim: YELLOW, num: YELLOW }),
  uruguay: fc('Uruguay', { base: '#6cb8e6', trim: INK, num: INK }),
  colombia: fc('Colombia', { base: '#ffd100', trim: '#0a3c8f', num: '#0a3c8f' }),
  chile: fc('Chile', { base: '#d5202c', trim: NAVY, num: WHITE }),
  egypt: fc('Egypt', { base: '#d2122e', trim: INK, num: WHITE }),
  norway: fc('Norway', { base: '#c8202c', trim: NAVY, num: WHITE }),
  poland: fc('Poland', { base: WHITE, trim: RED, num: RED }),
  wales: fc('Wales', { base: '#d3222e', trim: GREEN, num: WHITE }),
  nigeria: fc('Nigeria', { base: '#1f9d55', trim: WHITE, num: WHITE }),
  cameroon: fc('Cameroon', { base: GREEN, trim: '#e3202b', num: YELLOW }),
  ivory: fc('Ivory Coast', { base: '#f7801e', trim: GREEN, num: WHITE }),
  senegal: fc('Senegal', { base: WHITE, trim: '#1f9d55', num: '#1f9d55' }),
  skorea: fc('South Korea', { base: '#e3202b', trim: INK, num: WHITE }),
  japan: fc('Japan', { base: '#1b3f9c', trim: WHITE, num: WHITE }),
  georgia: fc('Georgia', { base: WHITE, trim: RED, num: RED }),
  sweden: fc('Sweden', { base: YELLOW, trim: ROYAL, num: ROYAL }),
  mexico: fc('Mexico', { base: '#0b7a4b', trim: RED, num: WHITE }),
  usa: fc('USA', { base: WHITE, trim: NAVY, num: NAVY }),
  ussr: fc('USSR', { base: INK, trim: '#3a332e', num: WHITE }),

  /* ── NBA ── */
  lakers: hoops('Lakers', { base: '#fdb927', trim: '#552583', num: '#552583' }),
  celtics: hoops('Celtics', { base: '#007a33', trim: WHITE, num: WHITE }),
  bulls: hoops('Bulls', { base: '#ce1141', trim: INK, num: INK, numOutline: WHITE }),
  warriors: hoops('Warriors', { base: '#1d428a', trim: '#ffc72c', num: '#ffc72c' }),
  sixers: hoops('76ers', { base: '#006bb6', trim: '#ed174c', num: WHITE }),
  heat: hoops('Heat', { base: '#98002e', trim: '#f9a01b', num: WHITE }),
  cavs: hoops('Cavaliers', { base: '#6f263d', trim: '#ffb81c', num: '#ffb81c' }),
  knicks: hoops('Knicks', { base: '#1d5fc4', trim: '#f58426', num: '#f58426', numOutline: WHITE }),
  nets: hoops('Nets', { base: INK, trim: WHITE, num: WHITE }),
  rockets: hoops('Rockets', { base: '#ce1141', trim: '#c4ced4', num: WHITE }),
  sanantonio: hoops('Spurs', { base: INK, trim: '#c4ced4', num: '#c4ced4' }),
  mavs: hoops('Mavericks', { base: '#0b5cc0', trim: '#c4ced4', num: WHITE }),
  suns: hoops('Suns', { base: '#e56020', trim: '#1d1160', num: WHITE, numOutline: '#1d1160' }),
  thunder: hoops('Thunder', { base: '#1b8fe0', trim: '#ef3b24', num: WHITE }),
  sonics: hoops('SuperSonics', { base: '#00653a', trim: '#ffc200', num: '#ffc200' }),
  blazers: hoops('Trail Blazers', { base: INK, trim: '#e03a3e', num: WHITE }),
  nuggets: hoops('Nuggets', { base: '#0e2240', trim: '#fec524', num: '#fec524' }),
  jazz: hoops('Jazz', { base: '#3e2680', trim: '#6cc6e6', num: WHITE }),
  hornets: hoops('Hornets', { base: '#17a2a8', alt: WHITE, pattern: 'pinstripes', trim: '#3b2480', num: WHITE, numOutline: '#3b2480' }),
  magic: hoops('Magic', { base: '#0b66c3', alt: WHITE, pattern: 'pinstripes', trim: INK, num: WHITE, numOutline: INK }),
  raptors: hoops('Raptors', { base: '#ce1141', trim: INK, num: WHITE }),
  wolves: hoops('Timberwolves', { base: '#14305c', trim: '#78be20', num: WHITE }),
  bucks: hoops('Bucks', { base: '#00471b', trim: '#eee1c6', num: '#eee1c6' }),
  pacers: hoops('Pacers', { base: '#fdbb30', trim: '#14305c', num: '#14305c' }),
  hawks: hoops('Hawks', { base: '#e03a3e', trim: '#fdb927', num: WHITE }),
  pistons: hoops('Pistons', { base: '#1d42ba', trim: '#c8102e', num: WHITE }),
  grizzlies: hoops('Grizzlies', { base: '#5d76a9', trim: '#12173f', num: WHITE }),
  pelicans: hoops('Pelicans', { base: '#14305c', trim: '#b4975a', num: WHITE }),
  clippers: hoops('Clippers', { base: '#c8102e', trim: '#1d42ba', num: WHITE }),
  kings: hoops('Kings', { base: '#5a2d81', trim: '#c4ced4', num: WHITE }),
  wizards: hoops('Wizards', { base: '#e31837', trim: '#14305c', num: WHITE }),
  fever: hoops('Fever', { base: '#14305c', trim: '#e03a3e', num: '#ffc633' }),
  aces: hoops('Aces', { base: INK, trim: '#c8102e', num: WHITE }),
} satisfies Record<string, Team>;

export type TeamId = keyof typeof TEAMS;

/** National teams never appear in a career path. */
export const NATIONS: ReadonlySet<TeamId> = new Set<TeamId>([
  'argentina', 'brazil', 'portugal', 'france', 'spain', 'germany', 'england', 'italy', 'netherlands', 'croatia',
  'belgium', 'uruguay', 'colombia', 'chile', 'egypt', 'norway', 'poland', 'wales', 'nigeria', 'cameroon', 'ivory', 'senegal',
  'skorea', 'japan', 'georgia', 'sweden', 'mexico', 'usa', 'ussr',
]);
