export type VehicleId =
  | 'backhoe'
  | 'excavator'
  | 'bulldozer'
  | 'dump-truck'
  | 'mobile-crane'
  | 'road-roller'
  | 'concrete-mixer'
  | 'tractor'
  | 'bicycle'
  | 'car'
  | 'motorcycle'
  | 'boat'
  | 'helicopter'
  | 'spaceship'
  | 'sports-car'
  | 'monster-truck'
  | 'police-car'
  | 'fire-truck'
  | 'school-bus'
  | 'ice-cream-truck'
  | 'xuv700'
  | 'honda-city'
  | 'innova'
  | 'thar'
  | 'swift'
  | 'nexon';

export type VehicleCategory = 'construction' | 'transport' | 'cars';

export type VehicleDefinition = {
  id: VehicleId;
  name: string;
  tamilName: string;
  category: VehicleCategory;
  /** True for all 8 construction fleet machines (including shared tractor). */
  inConstructionFleet: boolean;
  /** True for garage transport catalogue (including shared tractor). */
  inGarageTransport: boolean;
  cost: number;
  freeInYard: boolean;
  defaultColor: string;
  toolSummary: string;
  firstUseAdventure: string;
  maxSpeed: number;
  bucketCapacity: number;
};

/**
 * All 14 distinct vehicles (8 construction machines + 6 other vehicles;
 * `tractor` appears in both lists with ONE shared ID and ownership record).
 */
export const VEHICLES: VehicleDefinition[] = [
  {
    id: 'backhoe',
    name: 'Backhoe',
    tamilName: 'பின் தோண்டி வண்டி',
    category: 'construction',
    inConstructionFleet: true,
    inGarageTransport: false,
    cost: 0,
    freeInYard: true,
    defaultColor: '#FACC15',
    toolSummary: 'Front shovel and rear digging arm on one drivable machine',
    firstUseAdventure: 'mega-builders',
    maxSpeed: 5.5,
    bucketCapacity: 3,
  },
  {
    id: 'excavator',
    name: 'Tracked Excavator',
    tamilName: 'சங்கிலி தோண்டி',
    category: 'construction',
    inConstructionFleet: true,
    inGarageTransport: false,
    cost: 0,
    freeInYard: true,
    defaultColor: '#F59E0B',
    toolSummary: 'Rotate upper cabin, dig trenches and lift rocks',
    firstUseAdventure: 'mega-builders',
    maxSpeed: 3.8,
    bucketCapacity: 4,
  },
  {
    id: 'bulldozer',
    name: 'Bulldozer',
    tamilName: 'மண் தள்ளி',
    category: 'construction',
    inConstructionFleet: true,
    inGarageTransport: false,
    cost: 0,
    freeInYard: true,
    defaultColor: '#EAB308',
    toolSummary: 'Lower front blade and push banks of soil flat',
    firstUseAdventure: 'mega-builders',
    maxSpeed: 4.2,
    bucketCapacity: 4,
  },
  {
    id: 'dump-truck',
    name: 'Dump Truck',
    tamilName: 'மண் லாரி',
    category: 'construction',
    inConstructionFleet: true,
    inGarageTransport: false,
    cost: 0,
    freeInYard: true,
    defaultColor: '#EA580C',
    toolSummary: 'Accept soil loads, drive across the site and tip bed',
    firstUseAdventure: 'mega-builders',
    maxSpeed: 6.2,
    bucketCapacity: 9,
  },
  {
    id: 'mobile-crane',
    name: 'Mobile Crane',
    tamilName: 'நகரும் பளுதூக்கி',
    category: 'construction',
    inConstructionFleet: true,
    inGarageTransport: false,
    cost: 0,
    freeInYard: true,
    defaultColor: '#F97316',
    toolSummary: 'Turn boom, raise hook and snap beams or swings into place',
    firstUseAdventure: 'mega-builders',
    maxSpeed: 4.5,
    bucketCapacity: 1,
  },
  {
    id: 'road-roller',
    name: 'Road Roller',
    tamilName: 'சாலை உருளை',
    category: 'construction',
    inConstructionFleet: true,
    inGarageTransport: false,
    cost: 0,
    freeInYard: true,
    defaultColor: '#FB923C',
    toolSummary: 'Compact loose soil into a smooth, driveable road',
    firstUseAdventure: 'mega-builders',
    maxSpeed: 4.0,
    bucketCapacity: 0,
  },
  {
    id: 'concrete-mixer',
    name: 'Concrete Mixer',
    tamilName: 'கலவை வண்டி',
    category: 'construction',
    inConstructionFleet: true,
    inGarageTransport: false,
    cost: 0,
    freeInYard: true,
    defaultColor: '#38BDF8',
    toolSummary: 'Spin drum, align chute and pour concrete into forms',
    firstUseAdventure: 'mega-builders',
    maxSpeed: 5.0,
    bucketCapacity: 6,
  },
  {
    id: 'tractor',
    name: 'Tractor',
    tamilName: 'டிராக்டர்',
    category: 'construction',
    inConstructionFleet: true,
    inGarageTransport: true,
    cost: 40,
    freeInYard: true,
    defaultColor: '#16A34A',
    toolSummary: 'Plough farm rows and tow a crop or soil trailer',
    firstUseAdventure: 'happy-farm',
    maxSpeed: 5.4,
    bucketCapacity: 6,
  },
  {
    id: 'bicycle',
    name: 'Bicycle',
    tamilName: 'மிதிவண்டி',
    category: 'transport',
    inConstructionFleet: false,
    inGarageTransport: true,
    cost: 0,
    freeInYard: false,
    defaultColor: '#0EA5E9',
    toolSummary: 'Zip along village trails and deliveries',
    firstUseAdventure: 'island-builders',
    maxSpeed: 6.4,
    bucketCapacity: 0,
  },
  {
    id: 'car',
    name: 'Town Car',
    tamilName: 'கார்',
    category: 'transport',
    inConstructionFleet: false,
    inGarageTransport: true,
    cost: 60,
    freeInYard: false,
    defaultColor: '#EF4444',
    toolSummary: 'Cruise town routes and garage display',
    firstUseAdventure: 'town-trails',
    maxSpeed: 7.4,
    bucketCapacity: 0,
  },
  {
    id: 'motorcycle',
    name: 'Scooter Racer',
    tamilName: 'இருசக்கர வண்டி',
    category: 'transport',
    inConstructionFleet: false,
    inGarageTransport: true,
    cost: 80,
    freeInYard: false,
    defaultColor: '#8B5CF6',
    toolSummary: 'Ride closed practice tracks with assisted turns',
    firstUseAdventure: 'turbo-racers',
    maxSpeed: 8.0,
    bucketCapacity: 0,
  },
  {
    id: 'boat',
    name: 'Sailboat',
    tamilName: 'படகு',
    category: 'transport',
    inConstructionFleet: false,
    inGarageTransport: true,
    cost: 100,
    freeInYard: false,
    defaultColor: '#0284C7',
    toolSummary: 'Sail pirate coves and water crossings',
    firstUseAdventure: 'pirate-treasure',
    maxSpeed: 6.5,
    bucketCapacity: 0,
  },
  {
    id: 'helicopter',
    name: 'Sky Hopper',
    tamilName: 'வானூர்தி',
    category: 'transport',
    inConstructionFleet: false,
    inGarageTransport: true,
    cost: 140,
    freeInYard: false,
    defaultColor: '#10B981',
    toolSummary: 'Guided aerial landmark tours above the islands',
    firstUseAdventure: 'wild-wonders',
    maxSpeed: 8.5,
    bucketCapacity: 0,
  },
  {
    id: 'spaceship',
    name: 'Star Hopper',
    tamilName: 'விண்கலம்',
    category: 'transport',
    inConstructionFleet: false,
    inGarageTransport: true,
    cost: 160,
    freeInYard: false,
    defaultColor: '#6366F1',
    toolSummary: 'Assisted planet routes in Galaxy Explorers',
    firstUseAdventure: 'galaxy-explorers',
    maxSpeed: 9.0,
    bucketCapacity: 0,
  },
  {
    id: 'sports-car',
    name: 'Turbo Sports Car',
    tamilName: 'வேக விளையாட்டு கார்',
    category: 'cars',
    inConstructionFleet: false,
    inGarageTransport: true,
    cost: 0,
    freeInYard: true,
    defaultColor: '#EF4444',
    toolSummary: 'Low-slung turbo racer with rear spoiler and fast boost',
    firstUseAdventure: 'mega-builders',
    maxSpeed: 9.5,
    bucketCapacity: 0,
  },
  {
    id: 'monster-truck',
    name: 'Monster Truck',
    tamilName: 'மான்ஸ்டர் லாரி',
    category: 'cars',
    inConstructionFleet: false,
    inGarageTransport: true,
    cost: 0,
    freeInYard: true,
    defaultColor: '#7C3AED',
    toolSummary: 'Giant lifted chunky wheels that roll right over dirt mounds',
    firstUseAdventure: 'mega-builders',
    maxSpeed: 8.2,
    bucketCapacity: 0,
  },
  {
    id: 'police-car',
    name: 'Police Cruiser',
    tamilName: 'காவல் கார்',
    category: 'cars',
    inConstructionFleet: false,
    inGarageTransport: true,
    cost: 0,
    freeInYard: true,
    defaultColor: '#1D4ED8',
    toolSummary: 'Flashing red and blue roof lights with patrol siren',
    firstUseAdventure: 'mega-builders',
    maxSpeed: 8.8,
    bucketCapacity: 0,
  },
  {
    id: 'fire-truck',
    name: 'Fire Truck',
    tamilName: 'தீயணைப்பு வண்டி',
    category: 'cars',
    inConstructionFleet: false,
    inGarageTransport: true,
    cost: 0,
    freeInYard: true,
    defaultColor: '#DC2626',
    toolSummary: 'Bright red rescue truck with extending roof ladder',
    firstUseAdventure: 'mega-builders',
    maxSpeed: 7.8,
    bucketCapacity: 0,
  },
  {
    id: 'school-bus',
    name: 'School Bus',
    tamilName: 'பள்ளிப் பேருந்து',
    category: 'cars',
    inConstructionFleet: false,
    inGarageTransport: true,
    cost: 0,
    freeInYard: true,
    defaultColor: '#FACC15',
    toolSummary: 'Classic yellow bus for picking up friends around the yard',
    firstUseAdventure: 'mega-builders',
    maxSpeed: 6.8,
    bucketCapacity: 0,
  },
  {
    id: 'ice-cream-truck',
    name: 'Ice Cream Truck',
    tamilName: 'ஐஸ்கிரீம் வண்டி',
    category: 'cars',
    inConstructionFleet: false,
    inGarageTransport: true,
    cost: 0,
    freeInYard: true,
    defaultColor: '#F472B6',
    toolSummary: 'Pastel treat van with a giant roof cone and happy chime',
    firstUseAdventure: 'mega-builders',
    maxSpeed: 6.8,
    bucketCapacity: 0,
  },
  {
    id: 'xuv700',
    name: 'XUV 700',
    tamilName: 'எக்ஸ்யூவி 700',
    category: 'cars',
    inConstructionFleet: false,
    inGarageTransport: true,
    cost: 0,
    freeInYard: true,
    defaultColor: '#1E3A8A',
    toolSummary: 'Bold family SUV with sunroof and smooth highway power',
    firstUseAdventure: 'mega-builders',
    maxSpeed: 8.8,
    bucketCapacity: 0,
  },
  {
    id: 'honda-city',
    name: 'Honda City',
    tamilName: 'ஹோண்டா சிட்டி',
    category: 'cars',
    inConstructionFleet: false,
    inGarageTransport: true,
    cost: 0,
    freeInYard: true,
    defaultColor: '#DC2626',
    toolSummary: 'Sleek city sedan built for smooth town roads',
    firstUseAdventure: 'mega-builders',
    maxSpeed: 8.6,
    bucketCapacity: 0,
  },
  {
    id: 'innova',
    name: 'Innova',
    tamilName: 'இன்னோவா',
    category: 'cars',
    inConstructionFleet: false,
    inGarageTransport: true,
    cost: 0,
    freeInYard: true,
    defaultColor: '#94A3B8',
    toolSummary: 'Spacious family cruiser for road trips around the town',
    firstUseAdventure: 'mega-builders',
    maxSpeed: 8.2,
    bucketCapacity: 0,
  },
  {
    id: 'thar',
    name: 'Thar 4x4',
    tamilName: 'தார் 4x4',
    category: 'cars',
    inConstructionFleet: false,
    inGarageTransport: true,
    cost: 0,
    freeInYard: true,
    defaultColor: '#111827',
    toolSummary: 'Rugged off-road 4x4 jeep with chunky tires and spare wheel',
    firstUseAdventure: 'mega-builders',
    maxSpeed: 8.4,
    bucketCapacity: 0,
  },
  {
    id: 'swift',
    name: 'Swift',
    tamilName: 'ஸ்விஃப்ட்',
    category: 'cars',
    inConstructionFleet: false,
    inGarageTransport: true,
    cost: 0,
    freeInYard: true,
    defaultColor: '#2563EB',
    toolSummary: 'Zippy hatchback that turns fast through town streets',
    firstUseAdventure: 'mega-builders',
    maxSpeed: 8.5,
    bucketCapacity: 0,
  },
  {
    id: 'nexon',
    name: 'Nexon EV',
    tamilName: 'நெக்ஸான் ஈவி',
    category: 'cars',
    inConstructionFleet: false,
    inGarageTransport: true,
    cost: 0,
    freeInYard: true,
    defaultColor: '#0D9488',
    toolSummary: 'Quiet electric SUV with instant zoom',
    firstUseAdventure: 'mega-builders',
    maxSpeed: 8.7,
    bucketCapacity: 0,
  },
];

export const VEHICLE_BY_ID: Record<VehicleId, VehicleDefinition> = VEHICLES.reduce(
  (acc, v) => {
    acc[v.id] = v;
    return acc;
  },
  {} as Record<VehicleId, VehicleDefinition>,
);

export const CONSTRUCTION_FLEET = VEHICLES.filter((v) => v.inConstructionFleet);
export const FUN_CARS = VEHICLES.filter((v) => v.category === 'cars');

export type CompanionId = 'puppy' | 'dinosaur' | 'dragon' | 'robot';

export type CompanionDefinition = {
  id: CompanionId;
  name: string;
  tamilName: string;
  bodyColor: string;
  accentColor: string;
  cheerText: string;
  stages: [string, string, string];
};

export const COMPANIONS: CompanionDefinition[] = [
  {
    id: 'puppy',
    name: 'Pip the Puppy',
    tamilName: 'நாய்க்குட்டி',
    bodyColor: '#D97706',
    accentColor: '#FEF3C7',
    cheerText: 'Woof! Let us explore together!',
    stages: ['Playful Pup', 'Trail Scout', 'Golden Guide'],
  },
  {
    id: 'dinosaur',
    name: 'Dino Sprout',
    tamilName: 'டைனோசர்',
    bodyColor: '#16A34A',
    accentColor: '#86EFAC',
    cheerText: 'Stomp! You are doing great!',
    stages: ['Hatchling', 'Leaf Explorer', 'Gentle Giant'],
  },
  {
    id: 'dragon',
    name: 'Ember Dragon',
    tamilName: 'டிராகன்',
    bodyColor: '#EC4899',
    accentColor: '#FDE047',
    cheerText: 'Sparkle! Watch this clue!',
    stages: ['Tiny Spark', 'Cloud Glider', 'Star Guardian'],
  },
  {
    id: 'robot',
    name: 'Beep Bot',
    tamilName: 'ரோபோ நண்பன்',
    bodyColor: '#38BDF8',
    accentColor: '#E0F2FE',
    cheerText: 'Beep-boop! Ready to build!',
    stages: ['Mini Bot', 'Turbo Helper', 'Wonder Mech'],
  },
];

export function getCompanionStage(uniqueMissionsCompleted: number): 0 | 1 | 2 {
  if (uniqueMissionsCompleted >= 15) return 2;
  if (uniqueMissionsCompleted >= 5) return 1;
  return 0;
}

export type HouseItemCategory =
  | 'light'
  | 'bed'
  | 'chair'
  | 'table'
  | 'shelf'
  | 'plant'
  | 'wall-art'
  | 'rug'
  | 'room'
  | 'trophy';

export type HouseItemDefinition = {
  id: string;
  name: string;
  tamilName: string;
  category: HouseItemCategory;
  cost: number;
  color: string;
  icon: string;
  /** Starter items are granted free to both profiles. */
  starter?: boolean;
};

export const HOUSE_CATALOGUE: HouseItemDefinition[] = [
  { id: 'house-lamp', name: 'Cozy Lamp', tamilName: 'விளக்கு', category: 'light', cost: 10, color: '#FDE047', icon: 'lamp' },
  { id: 'house-rug', name: 'Rainbow Rug', tamilName: 'கம்பளம்', category: 'rug', cost: 20, color: '#FB7185', icon: 'rug' },
  { id: 'house-plant', name: 'Sunny Plant', tamilName: 'செடி', category: 'plant', cost: 15, color: '#22C55E', icon: 'flower-tulip-outline', starter: true },
  { id: 'house-chair', name: 'Comfy Chair', tamilName: 'நாற்காலி', category: 'chair', cost: 25, color: '#38BDF8', icon: 'chair-rolling', starter: true },
  { id: 'house-table', name: 'Craft Table', tamilName: 'மேசை', category: 'table', cost: 30, color: '#B45309', icon: 'table-furniture' },
  { id: 'house-shelf', name: 'Trophy Shelf', tamilName: 'அலமாரி', category: 'shelf', cost: 25, color: '#92400E', icon: 'bookshelf', starter: true },
  { id: 'house-bed', name: 'Star Bed', tamilName: 'படுக்கை', category: 'bed', cost: 40, color: '#6366F1', icon: 'bed-outline' },
  { id: 'house-art', name: 'Island Painting', tamilName: 'ஓவியம்', category: 'wall-art', cost: 20, color: '#EC4899', icon: 'image-frame' },
  { id: 'house-lantern', name: 'Garden Lantern', tamilName: 'தோட்ட விளக்கு', category: 'light', cost: 15, color: '#F59E0B', icon: 'lantern' },
  { id: 'house-cactus', name: 'Mini Cactus', tamilName: 'கள்ளிச்செடி', category: 'plant', cost: 15, color: '#10B981', icon: 'cactus' },
  { id: 'house-beanbag', name: 'Cloud Beanbag', tamilName: 'மெத்தை', category: 'chair', cost: 20, color: '#A855F7', icon: 'sofa-single-outline' },
  { id: 'house-desk', name: 'Explorer Desk', tamilName: 'படிப்பு மேசை', category: 'table', cost: 35, color: '#0F766E', icon: 'desk' },
  { id: 'house-room-sunroom', name: 'Sunroom Wing', tamilName: 'சூரிய அறை', category: 'room', cost: 100, color: '#FACC15', icon: 'home-plus-outline' },
  { id: 'house-room-workshop', name: 'Toy Workshop', tamilName: 'பட்டறை அறை', category: 'room', cost: 100, color: '#EA580C', icon: 'hammer-wrench' },
];

export const HOUSE_ITEM_BY_ID: Record<string, HouseItemDefinition> = HOUSE_CATALOGUE.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<string, HouseItemDefinition>,
);

export type HouseSnapSlot = {
  id: string;
  room: 'main' | 'sunroom' | 'workshop' | 'garden';
  label: string;
  position: [number, number, number];
};

export const HOUSE_SNAP_SLOTS: HouseSnapSlot[] = [
  { id: 'main-1', room: 'main', label: 'Left Corner', position: [-3, 0, -2] },
  { id: 'main-2', room: 'main', label: 'Center Spot', position: [0, 0, -1] },
  { id: 'main-3', room: 'main', label: 'Right Corner', position: [3, 0, -2] },
  { id: 'main-4', room: 'main', label: 'Window Nook', position: [-2.5, 0, 1.5] },
  { id: 'main-5', room: 'main', label: 'Reading Spot', position: [2.5, 0, 1.5] },
  { id: 'garden-1', room: 'garden', label: 'Garden Path', position: [-4, 0, 4.5] },
  { id: 'garden-2', room: 'garden', label: 'Pool Side', position: [3.5, 0, 4.5] },
  { id: 'sunroom-1', room: 'sunroom', label: 'Sun Corner', position: [-6, 0, 0] },
  { id: 'workshop-1', room: 'workshop', label: 'Bench Spot', position: [6, 0, 0] },
];

export type AchievementDefinition = {
  id: string;
  title: string;
  tamilTitle: string;
  description: string;
  icon: string;
};

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first-fix',
    title: 'First Fix',
    tamilTitle: 'முதல் சாதனை',
    description: 'Complete your very first story mission',
    icon: 'wrench-outline',
  },
  {
    id: 'kind-helper',
    title: 'Kind Helper',
    tamilTitle: 'அன்பு உதவியாளர்',
    description: 'Complete 5 story missions across any adventures',
    icon: 'hand-heart-outline',
  },
  {
    id: 'map-reader',
    title: 'Map Reader',
    tamilTitle: 'வரைபட நிபுணர்',
    description: 'Explore at least 3 different adventures',
    icon: 'map-search-outline',
  },
  {
    id: 'creative-builder',
    title: 'Creative Builder',
    tamilTitle: 'படைப்புச் சிற்பி',
    description: 'Place an item in your Dream House or save a yard/drawing',
    icon: 'home-heart',
  },
  {
    id: 'friendly-explorer',
    title: 'Friendly Explorer',
    tamilTitle: 'நட்பு ஆய்வாளர்',
    description: 'Reach companion stage 2 by finishing 5 unique missions',
    icon: 'paw',
  },
  {
    id: 'master-operator',
    title: 'Master Operator',
    tamilTitle: 'இயந்திர வீரர்',
    description: 'Complete the Build a Playground project in Construction Yard',
    icon: 'excavator',
  },
];

export const COIN_AWARDS = {
  storyMission: 20,
  hiddenDiscovery: 10,
  challengeMission: 30,
  chapterComplete: 100,
} as const;

export const VEHICLE_PAINT_COLORS = [
  { id: 'sun', label: 'Yellow', hex: '#FACC15' },
  { id: 'coral', label: 'Orange', hex: '#F97316' },
  { id: 'sky', label: 'Blue', hex: '#0EA5E9' },
  { id: 'leaf', label: 'Green', hex: '#16A34A' },
  { id: 'berry', label: 'Pink', hex: '#EC4899' },
  { id: 'royal', label: 'Purple', hex: '#8B5CF6' },
] as const;

export const VEHICLE_WHEEL_STYLES = ['standard', 'chunky', 'tracks'] as const;
export type VehicleWheelStyle = (typeof VEHICLE_WHEEL_STYLES)[number];
