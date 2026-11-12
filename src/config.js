export const APP_VERSION = '1.0.0';

export const GRID_RADIUS = 2; // 19 hexagones (prise en main mobile idéale à un pouce)

export const TILES = {
  rock: {
    id: 'rock',
    family: 'terrain',
    tier: 0,
    name: 'Monolithe Moussu',
    shortName: 'Friche',
    emoji: '🪨',
    symbol: '⛰',
    baseScore: 0,
    evolvesTo: null,
    description: 'Ancienne pierre aride. Purifie-la avec un Bassin Cristallin, une Tour Éolienne ou le Rayon d’Or pour faire éclore un Jardin (+150 pts).'
  },
  flora_1: {
    id: 'flora_1',
    family: 'flora',
    tier: 1,
    roman: 'I',
    name: 'Pousse Sauvage',
    shortName: 'Pousse',
    emoji: '🌱',
    symbol: '🌱',
    baseScore: 15,
    mergeScore: 65,
    solarCharge: 8,
    evolvesTo: 'flora_2',
    description: 'Jeune pousse mellifère. Réunis-en 3 connectées pour cultiver un Jardin Hydroponique.'
  },
  flora_2: {
    id: 'flora_2',
    family: 'flora',
    tier: 2,
    roman: 'II',
    name: 'Jardin Hydroponique',
    shortName: 'Jardin',
    emoji: '🌿',
    symbol: '🌿',
    baseScore: 40,
    mergeScore: 190,
    solarCharge: 16,
    evolvesTo: 'flora_3',
    description: 'Terrasse en bois et céramique irriguée. 3 Jardins fusionnent en Serre Art-Nouveau.'
  },
  flora_3: {
    id: 'flora_3',
    family: 'flora',
    tier: 3,
    roman: 'III',
    name: 'Serre Art-Nouveau',
    shortName: 'Serre',
    emoji: '🏛️',
    symbol: '🏛',
    baseScore: 110,
    mergeScore: 520,
    solarCharge: 28,
    evolvesTo: 'flora_4',
    description: 'Biodôme de laiton et vitraux solaires. 3 Serres s’élèvent en Tour Héliotrope.'
  },
  flora_4: {
    id: 'flora_4',
    family: 'flora',
    tier: 4,
    roman: 'IV',
    name: 'Tour Héliotrope',
    shortName: 'Tour',
    emoji: '🌬️',
    symbol: '🌬',
    baseScore: 300,
    mergeScore: 1450,
    solarCharge: 50,
    evolvesTo: 'flora_5',
    purifiesAdjacentRock: true,
    description: 'Tour-forêt verticale à voiles éoliennes. Son éclosion purifie les Monolithes adjacents !'
  },
  flora_5: {
    id: 'flora_5',
    family: 'flora',
    tier: 5,
    roman: 'V',
    name: 'Arbre-Monde Solaire',
    shortName: 'Arbre-Monde',
    emoji: '🌳',
    symbol: '🌳',
    baseScore: 850,
    mergeScore: 4200,
    solarCharge: 100,
    evolvesTo: 'flora_6',
    purifiesAdjacentRock: true,
    description: 'Sanctuaire géant couronné d’anneaux dorés. Recharge intégralement le Rayon d’Or.'
  },
  flora_6: {
    id: 'flora_6',
    family: 'flora',
    tier: 6,
    roman: 'VI',
    name: 'Citadelle d’Héliopolis',
    shortName: 'Citadelle',
    emoji: '☀️',
    symbol: '👑',
    baseScore: 2500,
    mergeScore: 8000,
    solarCharge: 100,
    evolvesTo: null,
    purifiesAdjacentRock: true,
    description: 'Merveille ultime de symbiose entre canopée vivante, cascades et énergie pure.'
  },
  water_1: {
    id: 'water_1',
    family: 'water',
    tier: 1,
    roman: 'I',
    name: 'Goutte de Rosée',
    shortName: 'Rosée',
    emoji: '💧',
    symbol: '💧',
    baseScore: 20,
    mergeScore: 220,
    solarCharge: 10,
    evolvesTo: 'water_2',
    description: 'Irrigue chaque plante voisine (+15 pts × niveau) dès la pose. 3 Rosées forment un Bassin Cristallin.'
  },
  water_2: {
    id: 'water_2',
    family: 'water',
    tier: 2,
    roman: 'II',
    name: 'Bassin Cristallin',
    shortName: 'Bassin',
    emoji: '🪷',
    symbol: '🪷',
    baseScore: 95,
    mergeScore: 720,
    solarCharge: 30,
    evolvesTo: 'water_3',
    purifiesAdjacentRock: true,
    auraMultiplier: 1.5,
    description: 'Purifie les Monolithes voisins à sa création et amplifie de +50 % les fusions adjacentes !'
  },
  water_3: {
    id: 'water_3',
    family: 'water',
    tier: 3,
    roman: 'III',
    name: 'Source Céleste',
    shortName: 'Source',
    emoji: '🌊',
    symbol: '🌊',
    baseScore: 340,
    mergeScore: 2200,
    solarCharge: 70,
    evolvesTo: null,
    purifiesAdjacentRock: true,
    auraMultiplier: 2.0,
    description: 'Cascade sacrée suspendue. Double les points de toutes les fusions adjacentes (×2) !'
  },
  solar_1: {
    id: 'solar_1',
    family: 'solar',
    tier: 1,
    roman: 'I',
    name: 'Prisme Solaire',
    shortName: 'Prisme',
    emoji: '🔶',
    symbol: '🔶',
    baseScore: 20,
    mergeScore: 250,
    solarCharge: 14,
    evolvesTo: 'solar_2',
    description: 'Capte l’énergie de chaque plante et point d’eau voisin (+18 pts × niveau & +12 % Rayon d’Or).'
  },
  solar_2: {
    id: 'solar_2',
    family: 'solar',
    tier: 2,
    roman: 'II',
    name: 'Arche Héliostat',
    shortName: 'Arche',
    emoji: '⚡',
    symbol: '⚡',
    baseScore: 110,
    mergeScore: 850,
    solarCharge: 45,
    evolvesTo: 'solar_3',
    solarHarvestBonus: 50,
    description: 'Arche en vitrail photovoltaïque. Chaque fusion voisine déclenche +50 pts et +15 % Rayon d’Or.'
  },
  solar_3: {
    id: 'solar_3',
    family: 'solar',
    tier: 3,
    roman: 'III',
    name: 'Cœur Hélios',
    shortName: 'Cœur Hélios',
    emoji: '🌟',
    symbol: '🌟',
    baseScore: 400,
    mergeScore: 2600,
    solarCharge: 100,
    evolvesTo: null,
    solarHarvestBonus: 120,
    description: 'Réacteur solaire organique. Génère +120 pts et +30 % Rayon d’Or à chaque fusion adjacente.'
  },
  pollinator: {
    id: 'pollinator',
    family: 'wildcard',
    tier: 1,
    roman: '★',
    name: 'Bourdon Solaire',
    shortName: 'Joker',
    emoji: '🐝',
    symbol: '🐝',
    baseScore: 35,
    mergeScore: 0,
    solarCharge: 20,
    evolvesTo: null,
    description: 'Joker symbiotique ! Complète n’importe quelle fusion de 2+ tuiles voisines identiques, ou pollinise ses voisins avant de germer.'
  }
};

export const ECO_TIERS = [
  { level: 1, threshold: 0, title: 'Terrasse d’Argile', atmosphere: 'dawn' },
  { level: 2, threshold: 260, title: 'Clairière d’Aube', atmosphere: 'morning' },
  { level: 3, threshold: 750, title: 'Jardins Suspendus', atmosphere: 'zenith' },
  { level: 4, threshold: 1650, title: 'Sanctuaire Héliotrope', atmosphere: 'golden' },
  { level: 5, threshold: 3100, title: 'Canopée d’Émeraude', atmosphere: 'dusk' },
  { level: 6, threshold: 5200, title: 'Archipel Bioluminescent', atmosphere: 'biolum' },
  { level: 7, threshold: 8200, title: 'Utopie d’Héliopolis', atmosphere: 'dawn' },
  { level: 8, threshold: 12500, title: 'Symphonie Biosolaire', atmosphere: 'golden' }
];

export const RELICS = [
  {
    id: 'mycelium',
    name: 'Réseau Mycélien',
    icon: '✦',
    previewTile: 'flora_5',
    summary: 'Fusions de 4+ tuiles : score ×2 et +35 % Rayon d’Or.',
    description: 'Les hyphes souterrains relient vos racines : réunir 4 tuiles ou plus d’un coup double le gain de fusion et gave la jauge solaire.'
  },
  {
    id: 'stained_glass',
    name: 'Vitrail d’Hector',
    icon: '◆',
    previewTile: 'solar_2',
    summary: 'Prismes & Arches Solaires : rayons ×2 points.',
    description: 'Inspiré de l’Art Nouveau, ce vitrail double l’Harmonie récoltée par les Prismes et Arches Solaires sur leurs voisins.'
  },
  {
    id: 'mist_catcher',
    name: 'Capteur de Brume',
    icon: '●',
    previewTile: 'water_1',
    summary: 'Rosées ×2 points d’irrigation et +15 % Rayon d’Or.',
    description: 'Des voiles de lin condensent la rosée des nuages : chaque Goutte de Rosée double son irrigation et charge le Rayon d’Or.'
  },
  {
    id: 'hive',
    name: 'Ruche Symbiotique',
    icon: '★',
    previewTile: 'pollinator',
    summary: '2× plus de Bourdons Solaires (Jokers) + +30 pts par voisin.',
    description: 'Les pollinisateurs affluent vers vos fleurs : fréquence des Jokers doublée et bonus de pollinisation accru.'
  },
  {
    id: 'wind_sails',
    name: 'Voiles de Nausicaä',
    icon: '✦',
    previewTile: 'flora_4',
    summary: 'Cascades (Combo ×2+) : +130 pts bonus par chaînage.',
    description: 'Les courants ascendants récompensent les réactions en chaîne avec une vague d’Harmonie supplémentaire.'
  },
  {
    id: 'terracotta_humus',
    name: 'Humus Volcanique',
    icon: '✦',
    previewTile: 'flora_2',
    summary: '+40 % de points sur toutes les fusions végétales.',
    description: 'Un compost riche en biochar qui accélère la croissance et magnifie chaque fusion de la famille Flore.'
  },
  {
    id: 'sun_capacitor',
    name: 'Condenseur d’Or',
    icon: '★',
    previewTile: 'solar_1',
    summary: 'Gain de jauge Rayon d’Or augmenté de +40 % partout.',
    description: 'Des cristaux de pérovskite pure stockent le moindre rayon lumineux pour déclencher le Rayon d’Or beaucoup plus souvent.'
  },
  {
    id: 'hanging_roots',
    name: 'Racines Suspendues',
    icon: '✦',
    previewTile: 'flora_3',
    summary: '+25 pts immédiats en posant sur l’anneau extérieur.',
    description: 'Les terrasses du bord de l’île s’épanouissent au-dessus des nuages, offrant un bonus constant à chaque pose périphérique.'
  }
];

export const ATMOSPHERES = {
  dawn: {
    skyTop: '#FDF3DC',
    skyMid: '#F4DFB6',
    skyBottom: '#B8E0D2',
    sunColor: 'rgba(255, 219, 128, 0.55)',
    cloudColor: 'rgba(255, 252, 244, 0.72)',
    rayColor: 'rgba(255, 234, 167, 0.22)'
  },
  morning: {
    skyTop: '#F6FBF4',
    skyMid: '#D8F3DC',
    skyBottom: '#8ECAE6',
    sunColor: 'rgba(255, 228, 132, 0.50)',
    cloudColor: 'rgba(255, 255, 255, 0.75)',
    rayColor: 'rgba(255, 245, 190, 0.20)'
  },
  zenith: {
    skyTop: '#FFF9E6',
    skyMid: '#CBEFE3',
    skyBottom: '#72C3DC',
    sunColor: 'rgba(255, 210, 105, 0.52)',
    cloudColor: 'rgba(255, 253, 248, 0.78)',
    rayColor: 'rgba(255, 236, 153, 0.24)'
  },
  golden: {
    skyTop: '#FFEBC6',
    skyMid: '#F7C58E',
    skyBottom: '#D98A6C',
    sunColor: 'rgba(255, 183, 77, 0.60)',
    cloudColor: 'rgba(255, 243, 224, 0.68)',
    rayColor: 'rgba(255, 213, 128, 0.28)'
  },
  dusk: {
    skyTop: '#2A4D4E',
    skyMid: '#3E7B76',
    skyBottom: '#E29578',
    sunColor: 'rgba(255, 190, 118, 0.45)',
    cloudColor: 'rgba(255, 232, 214, 0.30)',
    rayColor: 'rgba(255, 209, 102, 0.16)'
  },
  biolum: {
    skyTop: '#112A28',
    skyMid: '#1B433E',
    skyBottom: '#2B675E',
    sunColor: 'rgba(111, 255, 233, 0.28)',
    cloudColor: 'rgba(149, 213, 178, 0.18)',
    rayColor: 'rgba(111, 255, 233, 0.12)'
  }
};

/**
 * PRNG déterministe (Mulberry32) pour le Défi du Jour et les tests reproductibles.
 */
export function createRng(seedNumber) {
  let state = seedNumber >>> 0;
  return function nextRandom() {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function dateKeyToSeed(dateKey) {
  let hash = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    hash ^= dateKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
