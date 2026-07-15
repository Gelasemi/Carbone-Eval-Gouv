import { TreeSample } from "./types";

/**
 * Calculates aboveground biomass (AGB), root biomass, total biomass, carbon stock,
 * and CO2 equivalent of a single tree based on DBH, height, and species wood density.
 * 
 * Formula (Chave et al. 2014):
 * AGB (kg) = 0.0673 * (woodDensity * dbh^2 * height)^0.976
 * Root Biomass (kg) = 0.24 * AGB
 * Carbon Stock (tonnes) = 0.5 * Total Biomass (converted to tonnes)
 * CO2 Equivalent (tonnes) = Carbon Stock * 3.67
 */
export function calculateTreeCarbon(
  dbh: number, // DHP in cm
  height: number, // Height in meters
  woodDensity: number // Density in g/cm3 (equivalent to t/m3)
) {
  // AGB in kg
  const powerVal = woodDensity * Math.pow(dbh, 2) * height;
  const agb = 0.0673 * Math.pow(powerVal, 0.976);
  
  // Root biomass (24% of AGB)
  const rootBiomass = 0.24 * agb;
  
  // Total biomass in kg
  const totalBiomass = agb + rootBiomass;
  
  // Carbon stock (50% of dry biomass) in tonnes (1 kg = 0.001 tonne)
  const carbonStock = (0.5 * totalBiomass) / 1000;
  
  // CO2 equivalent (3.67 * carbon stock) in tonnes
  const co2Equivalent = carbonStock * 3.67;

  return {
    agb,
    rootBiomass,
    totalBiomass,
    carbonStock,
    co2Equivalent,
  };
}

/**
 * Generates a random unique ID for inventory items.
 */
export function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}
