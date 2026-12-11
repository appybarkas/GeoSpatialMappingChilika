"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import type * as LeafletType from "leaflet";
import {
  Compass,
  Layers,
  MapPin,
  RotateCcw,
  SlidersHorizontal,
  Waves,
} from "lucide-react";
import type { SectorInfo, SpeciesEntry, Station } from "@/types/seaweed";

interface ChilikaGisMapProps {
  stations: Station[];
  sectors: SectorInfo[];
  allSpecies: SpeciesEntry[];
}

type BasemapKey = "satellite" | "dark" | "osm" | "topo";

const BASEMAPS: Record<
  BasemapKey,
  { label: string; url: string; attribution: string; maxZoom: number }
> = {
  satellite: {
    label: "Satellite (Earth)",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: "Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics",
    maxZoom: 18,
  },
  dark: {
    label: "Dark GIS",
    url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    attribution: "&copy; OpenStreetMap contributors &copy; CARTO",
    maxZoom: 19,
  },
  osm: {
    label: "OpenStreetMap",
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: "&copy; OpenStreetMap contributors",
    maxZoom: 19,
  },
  topo: {
    label: "Topographic",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
    attribution: "Tiles &copy; Esri &mdash; Esri, USGS, NOAA",
    maxZoom: 18,
  },
};

// Real-world geographic polygons for Chilika Lake's 4 ecological sectors
const SECTOR_POLYGONS: Record<
  string,
  { coords: [number, number][]; color: string; info: string }
> = {
  "Northern Sector": {
    coords: [
      [19.89, 85.33],
      [19.88, 85.44],
      [19.84, 85.51],
      [19.79, 85.53],
      [19.73, 85.45],
      [19.71, 85.35],
      [19.76, 85.29],
      [19.84, 85.29],
    ],
    color: "#0284c7",
    info: "Northern Sector • Salinity: 0–5 ppt (Freshwater River Inflow)",
  },
  "Central Sector": {
    coords: [
      [19.76, 85.29],
      [19.71, 85.35],
      [19.73, 85.45],
      [19.65, 85.39],
      [19.61, 85.27],
      [19.64, 85.19],
      [19.71, 85.19],
    ],
    color: "#059669",
    info: "Central Sector • Salinity: 5–20 ppt (Highest Macroalgal Biomass)",
  },
  "Southern Sector": {
    coords: [
      [19.64, 85.19],
      [19.61, 85.27],
      [19.55, 85.22],
      [19.49, 85.14],
      [19.52, 85.08],
      [19.59, 85.11],
      [19.62, 85.16],
    ],
    color: "#d97706",
    info: "Southern Sector • Salinity: 8–20 ppt (Sheltered Brackish Agarophyte Zone)",
  },
  "Outer Channel Sector": {
    coords: [
      [19.73, 85.45],
      [19.79, 85.53],
      [19.74, 85.57],
      [19.66, 85.48],
      [19.65, 85.39],
    ],
    color: "#db2777",
    info: "Outer Channel Sector • Salinity: 30–34 ppt (Marine Tidal Inlet)",
  },
};

function getDominanceColor(dominance: Station["dominance"]): string {
  if (dominance === "Rhodophyta") return "#f43f5e";
  if (dominance === "Chlorophyta") return "#22c55e";
  return "#a855f7";
}

export default function ChilikaGisMap({
  stations,
  sectors,
  allSpecies,
}: ChilikaGisMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<LeafletType.Map | null>(null);
  const leafletRef = useRef<typeof LeafletType | null>(null);
  const tileLayerRef = useRef<LeafletType.TileLayer | null>(null);
  const labelsLayerRef = useRef<LeafletType.TileLayer | null>(null);
  const sectorLayerGroupRef = useRef<LeafletType.LayerGroup | null>(null);
  const stationLayerGroupRef = useRef<LeafletType.LayerGroup | null>(null);

  const [selectedSpecies, setSelectedSpecies] = useState<string>("ALL");
  const [selectedGroup, setSelectedGroup] = useState<string>("ALL");
  const [selectedSector, setSelectedSector] = useState<string>("ALL");
  const [basemap, setBasemap] = useState<BasemapKey>("satellite");
  const [showSectors, setShowSectors] = useState<boolean>(true);
  const [selectedStation, setSelectedStation] = useState<Station | null>(
    stations[0] ?? null
  );
  const [cursorCoords, setCursorCoords] = useState<{ lat: string; lng: string }>({
    lat: "19.6800",
    lng: "85.2700",
  });
  const [mapReady, setMapReady] = useState(false);

  const filteredStations = useMemo(() => {
    return stations.filter((st) => {
      if (selectedSector !== "ALL" && st.sector !== selectedSector) {
        return false;
      }
      const matchingSpecies = st.species.filter((sp) => {
        const matchSp =
          selectedSpecies === "ALL" || sp.name === selectedSpecies;
        const matchGr = selectedGroup === "ALL" || sp.group === selectedGroup;
        return matchSp && matchGr;
      });
      return matchingSpecies.length > 0;
    });
  }, [stations, selectedSpecies, selectedGroup, selectedSector]);

  // Initialize Leaflet map once on mount
  useEffect(() => {
    let isMounted = true;

    async function initMap() {
      if (!mapContainerRef.current || mapInstanceRef.current) return;
      const L = (await import("leaflet")).default;
      if (!isMounted || !mapContainerRef.current) return;

      leafletRef.current = L;

      const map = L.map(mapContainerRef.current, {
        center: [19.68, 85.28],
        zoom: 10,
        minZoom: 8,
        maxZoom: 18,
        zoomControl: false,
      });

      L.control.zoom({ position: "bottomright" }).addTo(map);
      L.control.scale({ position: "bottomleft", imperial: false }).addTo(map);

      const initialTile = L.tileLayer(BASEMAPS.satellite.url, {
        attribution: BASEMAPS.satellite.attribution,
        maxZoom: BASEMAPS.satellite.maxZoom,
      }).addTo(map);
      tileLayerRef.current = initialTile;

      // Subtle place labels overlay for satellite view
      const labels = L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/light_only_labels/{z}/{x}/{y}{r}.png",
        {
          attribution: "",
          maxZoom: 18,
          pane: "overlayPane",
        }
      ).addTo(map);
      labelsLayerRef.current = labels;

      sectorLayerGroupRef.current = L.layerGroup().addTo(map);
      stationLayerGroupRef.current = L.layerGroup().addTo(map);

      map.on("mousemove", (e: LeafletType.LeafletMouseEvent) => {
        setCursorCoords({
          lat: e.latlng.lat.toFixed(4),
          lng: e.latlng.lng.toFixed(4),
        });
      });

      mapInstanceRef.current = map;
      setMapReady(true);
    }

    initMap();

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update basemap tile layer
  useEffect(() => {
    const map = mapInstanceRef.current;
    const L = leafletRef.current;
    if (!map || !L || !mapReady) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const cfg = BASEMAPS[basemap];
    tileLayerRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: cfg.maxZoom,
    }).addTo(map);
    tileLayerRef.current.bringToBack();

    if (labelsLayerRef.current) {
      if (basemap === "satellite") {
        if (!map.hasLayer(labelsLayerRef.current)) {
          labelsLayerRef.current.addTo(map);
        }
      } else {
        if (map.hasLayer(labelsLayerRef.current)) {
          map.removeLayer(labelsLayerRef.current);
        }
      }
    }
  }, [basemap, mapReady]);

  // Render ecological sector polygons
  useEffect(() => {
    const L = leafletRef.current;
    const group = sectorLayerGroupRef.current;
    if (!L || !group || !mapReady) return;

    group.clearLayers();
    if (!showSectors) return;

    Object.entries(SECTOR_POLYGONS).forEach(([name, poly]) => {
      const isHighlighted =
        selectedSector === "ALL" || selectedSector === name;

      const polygon = L.polygon(poly.coords, {
        color: poly.color,
        weight: isHighlighted ? 2 : 1,
        opacity: isHighlighted ? 0.85 : 0.3,
        fillColor: poly.color,
        fillOpacity: isHighlighted ? 0.22 : 0.06,
        dashArray: "4 4",
      });

      polygon.bindTooltip(poly.info, {
        sticky: true,
        className: "sector-tooltip",
      });

      polygon.on("click", () => {
        setSelectedSector((prev) => (prev === name ? "ALL" : name));
      });

      polygon.addTo(group);
    });

    // Nalabana Island reference marker
    const nalabana = L.circleMarker([19.692, 85.298], {
      radius: 5,
      color: "#cbd5e1",
      weight: 1.5,
      fillColor: "#1e293b",
      fillOpacity: 0.9,
    });
    nalabana.bindTooltip("Nalabana Bird Sanctuary (Core Island)", {
      direction: "top",
      className: "sector-tooltip",
    });
    nalabana.addTo(group);
  }, [showSectors, selectedSector, mapReady]);

  // Render filtered sampling stations
  useEffect(() => {
    const L = leafletRef.current;
    const group = stationLayerGroupRef.current;
    if (!L || !group || !mapReady) return;

    group.clearLayers();

    filteredStations.forEach((st) => {
      const color = getDominanceColor(st.dominance);
      const isSelected = selectedStation?.name === st.name;

      if (isSelected) {
        L.circleMarker([st.lat, st.lng], {
          radius: 17,
          color,
          weight: 2,
          opacity: 0.7,
          fillColor: color,
          fillOpacity: 0.18,
        }).addTo(group);
      }

      const marker = L.circleMarker([st.lat, st.lng], {
        radius: isSelected ? 10 : 8,
        color: "#ffffff",
        weight: isSelected ? 2.5 : 2,
        fillColor: color,
        fillOpacity: 0.95,
      });

      marker.bindTooltip(
        `<div style="font-weight:700;color:#38bdf8;margin-bottom:2px;">${st.name}</div>
         <div style="font-size:11px;color:#cbd5e1;">${st.sector} &bull; ${st.salinity}</div>
         <div style="font-size:11px;color:#94a3b8;margin-top:2px;">${st.species.length} recorded species</div>`,
        {
          direction: "top",
          offset: [0, -6],
          className: "sector-tooltip",
        }
      );

      marker.on("click", () => {
        setSelectedStation(st);
        mapInstanceRef.current?.flyTo([st.lat, st.lng], 12, {
          duration: 0.8,
        });
      });

      marker.addTo(group);
    });
  }, [filteredStations, selectedStation, mapReady]);

  const handleResetView = () => {
    mapInstanceRef.current?.flyTo([19.68, 85.28], 10, { duration: 0.8 });
    setSelectedSpecies("ALL");
    setSelectedGroup("ALL");
    setSelectedSector("ALL");
  };

  const handleSelectStation = (st: Station) => {
    setSelectedStation(st);
    mapInstanceRef.current?.flyTo([st.lat, st.lng], 12, { duration: 0.8 });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left GIS Control Sidebar */}
      <aside className="lg:col-span-4 xl:col-span-3 flex flex-col gap-4 bg-slate-900/75 border border-slate-800/80 rounded-2xl p-5 backdrop-blur-xl shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-cyan-500/15 border border-cyan-500/30 text-cyan-400">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white tracking-wide">
                GIS Layer Controls
              </h2>
              <p className="text-xs text-slate-400">
                {filteredStations.length} of {stations.length} stations visible
              </p>
            </div>
          </div>
          <button
            onClick={handleResetView}
            title="Reset filters & map view"
            className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 hover:text-white border border-slate-700/70 transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Filters */}
        <div className="space-y-3">
          <div>
            <label
              htmlFor="speciesFilter"
              className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5"
            >
              Filter by Seaweed Species
            </label>
            <select
              id="speciesFilter"
              value={selectedSpecies}
              onChange={(e) => setSelectedSpecies(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-950/90 border border-slate-700/80 text-sm text-slate-100 focus:outline-none focus:border-cyan-400 transition"
            >
              <option value="ALL">
                All Recorded Seaweeds ({allSpecies.length} Key Taxa)
              </option>
              {allSpecies.map((sp) => (
                <option key={sp.name} value={sp.name}>
                  {sp.name} ({sp.group === "Rhodophyta" ? "Red" : "Green"})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="groupFilter"
              className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5"
            >
              Filter by Algal Division
            </label>
            <select
              id="groupFilter"
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-950/90 border border-slate-700/80 text-sm text-slate-100 focus:outline-none focus:border-cyan-400 transition"
            >
              <option value="ALL">
                All Divisions (Chlorophyta &amp; Rhodophyta)
              </option>
              <option value="Rhodophyta">Rhodophyta (Red Seaweeds)</option>
              <option value="Chlorophyta">Chlorophyta (Green Seaweeds)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="sectorFilter"
              className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5"
            >
              Filter by Ecological Sector
            </label>
            <select
              id="sectorFilter"
              value={selectedSector}
              onChange={(e) => setSelectedSector(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-950/90 border border-slate-700/80 text-sm text-slate-100 focus:outline-none focus:border-cyan-400 transition"
            >
              <option value="ALL">All 4 Ecological Sectors</option>
              {sectors.map((sec) => (
                <option key={sec.name} value={sec.name}>
                  {sec.name} ({sec.salinityGradient})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Legend */}
        <div className="bg-slate-950/75 border border-slate-800 rounded-xl p-3.5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
              <Waves className="w-3.5 h-3.5 text-cyan-400" />
              Ecological Sectors
            </span>
            <label className="flex items-center gap-1.5 text-[11px] text-slate-400 cursor-pointer">
              <input
                type="checkbox"
                checked={showSectors}
                onChange={(e) => setShowSectors(e.target.checked)}
                className="accent-cyan-400 rounded"
              />
              Overlay
            </label>
          </div>
          <div className="space-y-1.5 text-xs text-slate-300">
            {sectors.map((sec) => (
              <div key={sec.name} className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-sm shrink-0 opacity-85"
                  style={{ backgroundColor: sec.color }}
                />
                <span className="truncate">
                  {sec.name} ({sec.salinityGradient})
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-800 pt-2.5">
            <p className="text-xs font-semibold text-slate-200 mb-2">
              Station Dominance
            </p>
            <div className="space-y-1.5 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#f43f5e] border border-white shrink-0" />
                <span>Rhodophyta (Red Algae)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#22c55e] border border-white shrink-0" />
                <span>Chlorophyta (Green Algae)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#a855f7] border border-white shrink-0" />
                <span>Mixed Red &amp; Green Assemblage</span>
              </div>
            </div>
          </div>
        </div>

        {/* Selected Station Details */}
        <div className="bg-gradient-to-br from-slate-950 to-slate-900 border border-cyan-500/25 rounded-xl p-4 flex-1">
          {selectedStation ? (
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400">
                    Selected Station
                  </span>
                  <h3 className="text-base font-bold text-white">
                    {selectedStation.name}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {selectedStation.sector}
                  </p>
                </div>
                <span
                  className="px-2 py-0.5 rounded-full text-[11px] font-semibold border"
                  style={{
                    color: getDominanceColor(selectedStation.dominance),
                    borderColor: getDominanceColor(selectedStation.dominance),
                    backgroundColor: `${getDominanceColor(
                      selectedStation.dominance
                    )}20`,
                  }}
                >
                  {selectedStation.dominance}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs bg-slate-900/70 p-2.5 rounded-lg border border-slate-800">
                <div>
                  <span className="text-slate-400 block text-[10px]">
                    Coordinates
                  </span>
                  <span className="font-mono text-slate-200">
                    {selectedStation.lat.toFixed(4)}°N,{" "}
                    {selectedStation.lng.toFixed(4)}°E
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">
                    Salinity Range
                  </span>
                  <span className="font-semibold text-cyan-300">
                    {selectedStation.salinity}
                  </span>
                </div>
              </div>

              <div className="text-xs">
                <span className="text-slate-400 block text-[10px] uppercase tracking-wider mb-0.5">
                  Substratum
                </span>
                <p className="text-slate-200">{selectedStation.substratum}</p>
              </div>

              <div>
                <span className="text-slate-400 block text-[10px] uppercase tracking-wider mb-1.5">
                  Recorded Species ({selectedStation.species.length})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedStation.species.map((sp) => (
                    <span
                      key={sp.name}
                      className={`px-2 py-0.5 rounded-md text-[11px] font-medium border ${
                        sp.group === "Rhodophyta"
                          ? "bg-rose-500/15 text-rose-300 border-rose-500/40"
                          : "bg-emerald-500/15 text-emerald-300 border-emerald-500/40"
                      }`}
                    >
                      {sp.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400">
              Click any sampling station marker on the map to inspect local
              substratum, salinity range, coordinates, and recorded seaweed
              species.
            </p>
          )}
        </div>
      </aside>

      {/* Right Interactive Map Canvas */}
      <div className="lg:col-span-8 xl:col-span-9 flex flex-col gap-3">
        {/* Top Map Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/75 border border-slate-800/80 rounded-2xl px-4 py-3 backdrop-blur-xl">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5 mr-1">
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              Basemap:
            </span>
            {(Object.keys(BASEMAPS) as BasemapKey[]).map((key) => (
              <button
                key={key}
                onClick={() => setBasemap(key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                  basemap === key
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm"
                    : "bg-slate-800/60 text-slate-300 hover:bg-slate-800 border border-slate-700/60"
                }`}
              >
                {BASEMAPS[key].label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-slate-300 bg-slate-950/80 px-3 py-1.5 rounded-lg border border-slate-800">
            <Compass className="w-3.5 h-3.5 text-cyan-400" />
            <span>
              Lat: {cursorCoords.lat}° N | Lon: {cursorCoords.lng}° E
            </span>
          </div>
        </div>

        {/* Map Container */}
        <div className="relative w-full h-[540px] lg:h-[640px] rounded-2xl overflow-hidden border border-slate-800 shadow-2xl bg-slate-950">
          <div ref={mapContainerRef} className="w-full h-full z-0" />
        </div>

        {/* Quick Station Jump Pills */}
        <div className="flex items-center gap-2 flex-wrap bg-slate-900/60 border border-slate-800/80 rounded-xl px-4 py-2.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1 mr-1">
            <MapPin className="w-3.5 h-3.5 text-cyan-400" />
            Stations:
          </span>
          {filteredStations.map((st) => (
            <button
              key={st.name}
              onClick={() => handleSelectStation(st)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer flex items-center gap-1.5 ${
                selectedStation?.name === st.name
                  ? "bg-cyan-500/20 text-cyan-200 border border-cyan-400/50"
                  : "bg-slate-800/70 text-slate-300 hover:bg-slate-800 border border-slate-700/60"
              }`}
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: getDominanceColor(st.dominance) }}
              />
              {st.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
