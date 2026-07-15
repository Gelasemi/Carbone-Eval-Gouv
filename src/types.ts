export interface TreeSample {
  id: string;
  species: string; // Key corresponding to SpeciesInfo or custom
  customName?: string;
  dbh: number; // DBH (DHP) in cm
  height: number; // Height in m
  woodDensity: number; // Density in g/cm3
  agb: number; // Aboveground biomass in kg
  rootBiomass: number; // Root biomass in kg
  totalBiomass: number; // Total biomass in kg
  carbonStock: number; // Carbon stock in tonnes
  co2Equivalent: number; // CO2 equivalent in tonnes
}

export interface CountryProfile {
  name: string;
  forestAreaHectares: number; // Hectares of forest
  averageCaptureRate: number; // tCO2/ha/year
  emissionsScope1: number; // MtCO2/year
  emissionsScope2: number; // MtCO2/year
  emissionsScope3: number; // MtCO2/year
  eligiblePercentage: number; // % of capture eligible for credits
  carbonPrice: number; // USD per tonne
}

export interface SpeciesInfo {
  key: string;
  name: string;
  scientificName: string;
  woodDensity: number; // g/cm3
  description: string;
}

export const WOOD_SPECIES_PRESETS: SpeciesInfo[] = [
  {
    key: "ayous",
    name: "Ayous (Triplochiton scleroxylon)",
    scientificName: "Triplochiton scleroxylon",
    woodDensity: 0.37,
    description: "Bois léger et tendre, typique des forêts secondaires d'Afrique Centrale.",
  },
  {
    key: "iroko",
    name: "Iroko (Milicia excelsa)",
    scientificName: "Milicia excelsa",
    woodDensity: 0.64,
    description: "Bois dense de grande valeur, hautement résistant, largement réparti en Afrique.",
  },
  {
    key: "sapelli",
    name: "Sapelli (Entandrophragma cylindricum)",
    scientificName: "Entandrophragma cylindricum",
    woodDensity: 0.69,
    description: "Arbre majestueux de la forêt tropicale humide, bois dense de couleur brun-rouge.",
  },
  {
    key: "azobe",
    name: "Azobé (Lophira alata)",
    scientificName: "Lophira alata",
    woodDensity: 1.06,
    description: "Bois extrêmement lourd et dur, typique des forêts denses humides côtières d'Afrique.",
  },
  {
    key: "okoume",
    name: "Okoumé (Aucoumea klaineana)",
    scientificName: "Aucoumea klaineana",
    woodDensity: 0.43,
    description: "Arbre endémique d'Afrique équatoriale, bois tendre de forte croissance.",
  },
  {
    key: "acajou",
    name: "Acajou d'Afrique (Khaya ivorensis)",
    scientificName: "Khaya ivorensis",
    woodDensity: 0.57,
    description: "Espèce caractéristique des forêts denses humides sempervirentes.",
  }
];

export const COUNTRY_PRESETS: CountryProfile[] = [
  {
    name: "Cameroun",
    forestAreaHectares: 20000000,
    averageCaptureRate: 7.5,
    emissionsScope1: 45.2,
    emissionsScope2: 12.4,
    emissionsScope3: 28.5,
    eligiblePercentage: 65,
    carbonPrice: 25,
  },
  {
    name: "Gabon",
    forestAreaHectares: 23500000,
    averageCaptureRate: 8.2,
    emissionsScope1: 15.6,
    emissionsScope2: 3.2,
    emissionsScope3: 10.4,
    eligiblePercentage: 75,
    carbonPrice: 30,
  },
  {
    name: "RDC (Bassin du Congo)",
    forestAreaHectares: 152000000,
    averageCaptureRate: 7.8,
    emissionsScope1: 95.0,
    emissionsScope2: 18.5,
    emissionsScope3: 52.0,
    eligiblePercentage: 70,
    carbonPrice: 20,
  },
  {
    name: "Brésil (Amazonie)",
    forestAreaHectares: 490000000,
    averageCaptureRate: 6.2,
    emissionsScope1: 480.0,
    emissionsScope2: 110.0,
    emissionsScope3: 310.0,
    eligiblePercentage: 60,
    carbonPrice: 15,
  },
  {
    name: "Indonésie",
    forestAreaHectares: 91000000,
    averageCaptureRate: 6.8,
    emissionsScope1: 290.0,
    emissionsScope2: 75.0,
    emissionsScope3: 185.0,
    eligiblePercentage: 65,
    carbonPrice: 18,
  }
];
