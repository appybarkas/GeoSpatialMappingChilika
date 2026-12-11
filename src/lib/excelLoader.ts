import path from "path";
import fs from "fs";
import * as XLSX from "xlsx";
import type {
  AlgalDivision,
  DistributionData,
  DominanceType,
  SectorInfo,
  SpeciesEntry,
  Station,
} from "@/types/seaweed";

interface StationRow {
  "Station Name": string;
  Sector: string;
  Latitude: number;
  Longitude: number;
  Salinity: string;
  Substratum: string;
  Dominance: string;
}

interface SpeciesDistRow {
  "Station Name": string;
  "Species Name": string;
  "Algal Division": string;
}

interface SectorRow {
  Sector: string;
  "Salinity Gradient": string;
  "Ecological Zone": string;
  Description: string;
  Color: string;
}

export function loadDistributionsFromExcel(): DistributionData {
  const filePath = path.join(process.cwd(), "distributions.xlsx");
  const fileBuffer = fs.readFileSync(filePath);
  const workbook = XLSX.read(fileBuffer, { type: "buffer" });

  const stationRows = XLSX.utils.sheet_to_json<StationRow>(
    workbook.Sheets["Stations"]
  );
  const speciesDistRows = XLSX.utils.sheet_to_json<SpeciesDistRow>(
    workbook.Sheets["Species_Distribution"]
  );
  const sectorRows = XLSX.utils.sheet_to_json<SectorRow>(
    workbook.Sheets["Sectors"]
  );

  const speciesByStation = new Map<string, SpeciesEntry[]>();
  const uniqueSpeciesMap = new Map<string, AlgalDivision>();

  for (const row of speciesDistRows) {
    const stationName = String(row["Station Name"] ?? "").trim();
    const speciesName = String(row["Species Name"] ?? "").trim();
    const division = (
      String(row["Algal Division"] ?? "").trim() === "Rhodophyta"
        ? "Rhodophyta"
        : "Chlorophyta"
    ) as AlgalDivision;

    if (!stationName || !speciesName) continue;

    if (!speciesByStation.has(stationName)) {
      speciesByStation.set(stationName, []);
    }
    speciesByStation.get(stationName)!.push({
      name: speciesName,
      group: division,
    });
    uniqueSpeciesMap.set(speciesName, division);
  }

  const stations: Station[] = stationRows.map((row) => {
    const name = String(row["Station Name"] ?? "").trim();
    const rawDom = String(row.Dominance ?? "").trim();
    const dominance: DominanceType =
      rawDom === "Rhodophyta" || rawDom === "Chlorophyta" ? rawDom : "Mixed";

    return {
      name,
      sector: String(row.Sector ?? "").trim(),
      lat: Number(row.Latitude),
      lng: Number(row.Longitude),
      salinity: String(row.Salinity ?? "").trim(),
      substratum: String(row.Substratum ?? "").trim(),
      dominance,
      species: speciesByStation.get(name) ?? [],
    };
  });

  const sectors: SectorInfo[] = sectorRows.map((row) => ({
    name: String(row.Sector ?? "").trim(),
    salinityGradient: String(row["Salinity Gradient"] ?? "").trim(),
    ecologicalZone: String(row["Ecological Zone"] ?? "").trim(),
    description: String(row.Description ?? "").trim(),
    color: String(row.Color ?? "#38bdf8").trim(),
  }));

  const allSpecies: SpeciesEntry[] = Array.from(uniqueSpeciesMap.entries()).map(
    ([name, group]) => ({ name, group })
  );

  return { stations, sectors, allSpecies };
}
