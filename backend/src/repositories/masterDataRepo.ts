export interface VehicleMakeItem {
  id: string;
  name: string;
  country: string;
  models: {
    id: string;
    name: string;
    bodyType: string;
    variants: string[];
    generations: string[];
  }[];
}

export const PAKISTAN_MASTER_CITIES = [
  { id: 'karachi', name: 'Karachi', province: 'Sindh' },
  { id: 'lahore', name: 'Lahore', province: 'Punjab' },
  { id: 'islamabad', name: 'Islamabad', province: 'ICT' },
  { id: 'rawalpindi', name: 'Rawalpindi', province: 'Punjab' },
  { id: 'faisalabad', name: 'Faisalabad', province: 'Punjab' },
  { id: 'multan', name: 'Multan', province: 'Punjab' },
  { id: 'peshawar', name: 'Peshawar', province: 'KPK' },
  { id: 'quetta', name: 'Quetta', province: 'Balochistan' },
  { id: 'hyderabad', name: 'Hyderabad', province: 'Sindh' },
  { id: 'sialkot', name: 'Sialkot', province: 'Punjab' },
  { id: 'gujranwala', name: 'Gujranwala', province: 'Punjab' },
];

export const VEHICLE_MAKES_TREE: VehicleMakeItem[] = [
  {
    id: 'toyota',
    name: 'Toyota',
    country: 'Japan',
    models: [
      {
        id: 'corolla',
        name: 'Corolla',
        bodyType: 'Sedan',
        variants: ['GLi 1.3', 'XLi 1.3', 'Altis 1.6 X', 'Altis Grande X 1.8 CVT'],
        generations: ['11th Gen (E170)', '12th Gen (E210)'],
      },
      {
        id: 'yaris',
        name: 'Yaris',
        bodyType: 'Sedan',
        variants: ['GLi MT 1.3', 'GLi CVT 1.3', 'ATIV CVT 1.3', 'ATIV X CVT 1.5'],
        generations: ['XP150 Facelift'],
      },
      {
        id: 'fortuner',
        name: 'Fortuner',
        bodyType: 'SUV',
        variants: ['2.7 G', '2.7 V', '2.8 Sigma 4', 'Legender'],
        generations: ['2nd Gen (AN160)'],
      },
      {
        id: 'prius',
        name: 'Prius',
        bodyType: 'Sedan',
        variants: ['S 1.8 Hybrid', 'S Touring Selection', 'A Touring'],
        generations: ['4th Gen (XW50)', '5th Gen (XW60)'],
      },
    ],
  },
  {
    id: 'honda',
    name: 'Honda',
    country: 'Japan',
    models: [
      {
        id: 'civic',
        name: 'Civic',
        bodyType: 'Sedan',
        variants: ['Standard 1.5 Turbo', 'Oriel 1.5 Turbo', 'RS 1.5L VTEC Turbo'],
        generations: ['10th Gen (FC)', '11th Gen (FE)'],
      },
      {
        id: 'city',
        name: 'City',
        bodyType: 'Sedan',
        variants: ['1.2L LS MT', '1.2L LS CVT', '1.5L Aspire MT', '1.5L Aspire CVT'],
        generations: ['5th Gen (GM2)', '6th Gen (GM6)'],
      },
      {
        id: 'hrv',
        name: 'HR-V',
        bodyType: 'Crossover',
        variants: ['VTi', 'VTi-S'],
        generations: ['3rd Gen'],
      },
    ],
  },
  {
    id: 'suzuki',
    name: 'Suzuki',
    country: 'Japan',
    models: [
      {
        id: 'alto',
        name: 'Alto',
        bodyType: 'Hatchback',
        variants: ['VX', 'VXR', 'VXR AGS', 'VXL AGS'],
        generations: ['8th Gen (HA36S)'],
      },
      {
        id: 'cultus',
        name: 'Cultus',
        bodyType: 'Hatchback',
        variants: ['VXR', 'VXL', 'Auto Gear Shift (AGS)'],
        generations: ['2nd Gen (Celerio)'],
      },
      {
        id: 'swift',
        name: 'Swift',
        bodyType: 'Hatchback',
        variants: ['GL MT', 'GL CVT', 'GLX CVT'],
        generations: ['3rd Gen'],
      },
    ],
  },
  {
    id: 'kia',
    name: 'Kia',
    country: 'South Korea',
    models: [
      {
        id: 'sportage',
        name: 'Sportage',
        bodyType: 'SUV',
        variants: ['Alpha', 'FWD', 'AWD', 'Black Limited Edition'],
        generations: ['4th Gen (QL)'],
      },
      {
        id: 'picanto',
        name: 'Picanto',
        bodyType: 'Hatchback',
        variants: ['1.0 MT', '1.0 AT'],
        generations: ['3rd Gen'],
      },
      {
        id: 'stonic',
        name: 'Stonic',
        bodyType: 'Crossover',
        variants: ['EX', 'EX+'],
        generations: ['1st Gen'],
      },
    ],
  },
  {
    id: 'hyundai',
    name: 'Hyundai',
    country: 'South Korea',
    models: [
      {
        id: 'tucson',
        name: 'Tucson',
        bodyType: 'SUV',
        variants: ['FWD GLS', 'GLS Sport', 'Ultimate AWD'],
        generations: ['3rd Gen (TL)'],
      },
      {
        id: 'elantra',
        name: 'Elantra',
        bodyType: 'Sedan',
        variants: ['GL', 'GLS 2.0', 'Hybrid'],
        generations: ['6th Gen', '7th Gen'],
      },
    ],
  },
  {
    id: 'haval',
    name: 'Haval',
    country: 'China',
    models: [
      {
        id: 'h6',
        name: 'H6',
        bodyType: 'SUV',
        variants: ['1.5T', '2.0T AWD', '1.5L Turbo HEV Hybrid'],
        generations: ['3rd Gen'],
      },
      {
        id: 'jolion',
        name: 'Jolion',
        bodyType: 'Crossover',
        variants: ['1.5T', 'HEV Hybrid'],
        generations: ['1st Gen'],
      },
    ],
  },
  {
    id: 'byd',
    name: 'BYD',
    country: 'China',
    models: [
      {
        id: 'atto3',
        name: 'Atto 3',
        bodyType: 'Crossover',
        variants: ['Advance 49.9 kWh', 'Extended Range 60.4 kWh'],
        generations: ['1st Gen'],
      },
      {
        id: 'seal',
        name: 'Seal',
        bodyType: 'Sedan',
        variants: ['Dynamic', 'Premium'],
        generations: ['1st Gen'],
      },
    ],
  },
];

export const VEHICLE_MASTER_FEATURES = [
  'ABS + EBD',
  'Dual Airbags',
  '6+ Airbags',
  'Cruise Control',
  'Adaptive Cruise Control (ADAS)',
  'Panoramic Sunroof',
  'Push Start / Smart Key',
  'Alloy Rims',
  'Climate Control',
  'Apple CarPlay & Android Auto',
  '360° Camera',
  'Hill Start Assist',
  'Vehicle Stability Control',
  'Immobilizer Key',
];

export const VEHICLE_MASTER_TAXONOMY = {
  categories: ['Used Cars', 'New Cars', 'SUVs', 'Luxury Cars', 'Electric Cars', 'Hybrid Cars'],
  bodyTypes: ['Sedan', 'Hatchback', 'SUV', 'Crossover', 'Pickup', 'MPV', 'Coupe'],
  fuelTypes: ['Petrol', 'Hybrid', 'Electric', 'Diesel', 'CNG'],
  transmissions: ['Automatic', 'CVT', 'DCT', 'Manual'],
  colors: ['Super White', 'Pearl White', 'Lunar Silver', 'Graphite Grey', 'Attitude Black', 'Deep Blue'],
};
