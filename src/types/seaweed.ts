export type AlgalDivision = "Rhodophyta" | "Chlorophyta";
export type DominanceType = "Rhodophyta" | "Chlorophyta" | "Mixed";

export interface SpeciesEntry {
  name: string;
  group: AlgalDivision;
}

export interface Station {
  name: string;
  sector: string;
  lat: number;
  lng: number;
  salinity: string;
  substratum: string;
  dominance: DominanceType;
  species: SpeciesEntry[];
}

export interface SectorInfo {
  name: string;
  salinityGradient: string;
  ecologicalZone: string;
  description: string;
  color: string;
}

export interface DistributionData {
  stations: Station[];
  sectors: SectorInfo[];
  allSpecies: SpeciesEntry[];
}
