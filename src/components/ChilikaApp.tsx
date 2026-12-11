"use client";

import React, { useMemo, useState } from "react";
import {
  BookOpen,
  Check,
  Copy,
  Database,
  Download,
  FileSpreadsheet,
  FlaskConical,
  Globe2,
  Image as ImageIcon,
  Info,
  Layers,
  MapPin,
  Microscope,
  Play,
  Search,
  Sparkles,
  Waves,
  X,
} from "lucide-react";
import ChilikaGisMap from "@/components/ChilikaGisMap";
import type { DistributionData } from "@/types/seaweed";

type TabId = "map" | "overview" | "data" | "gallery" | "publications";

interface GalleryItem {
  id: string;
  type: "image" | "video";
  src: string;
  title: string;
  caption: string;
  category: string;
}

const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "khordha",
    type: "image",
    src: "/images/image2.png",
    title: "Photographs of Data Collection in Khordha District",
    caption:
      "Field survey, littoral sampling, and geo-tagging of macroalgal beds along the Khordha district shoreline of Chilika Lake.",
    category: "Field Survey",
  },
  {
    id: "ganjam",
    type: "image",
    src: "/images/image1.png",
    title: "Photographs of Data Collection in Ganjam District",
    caption:
      "In-situ seaweed specimen collection and salinity-substratum documentation in the Southern Sector (Ganjam district).",
    category: "Field Survey",
  },
  {
    id: "extraction",
    type: "image",
    src: "/images/image3.png",
    title: "Sea Weed Extraction",
    caption:
      "Laboratory processing and bioactive compound extraction from harvested Chilika macroalgae.",
    category: "Laboratory Processing",
  },
  {
    id: "treated-plants",
    type: "image",
    src: "/images/image4.png",
    title: "Seaweed Treated Plants",
    caption:
      "Agricultural bio-stimulant efficacy trials demonstrating growth response in seaweed-extract treated plants.",
    category: "Bio-Stimulant Trials",
  },
  {
    id: "drone-video",
    type: "video",
    src: "/images/Video.mp4",
    title: "Underwater Drone for Seaweed Detection",
    caption:
      "Subsurface ROV / underwater drone footage capturing submerged macroalgal beds in Chilika Lagoon.",
    category: "Underwater Robotics",
  },
];

const PUBLICATION_CITATION =
  'Dash, Sarthak, Sugyanta Priyadarshini, Nisrutha Dulla, Bhargav Appasani, Amitkumar V. Jha, Lopamudra Ray, Snigdharani Panda, Nicu Bizon, and Alin Gheorghita Mazare. "Unveiling the research trajectory and key barriers in seaweed commercialization using bibliometric and fuzzy ISM-MICMAC methods (2000-2025)." Frontiers in Marine Science 13 (2026): 1754632.';

export default function ChilikaApp({ data }: { data: DistributionData }) {
  const [activeTab, setActiveTab] = useState<TabId>("map");
  const [searchQuery, setSearchQuery] = useState("");
  const [divisionFilter, setDivisionFilter] = useState<string>("ALL");
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [copied, setCopied] = useState(false);

  const tabs: { id: TabId; label: string; icon: React.ReactNode }[] = [
    {
      id: "map",
      label: "Geospatial Map",
      icon: <Globe2 className="w-4 h-4" />,
    },
    {
      id: "overview",
      label: "Project Overview",
      icon: <Info className="w-4 h-4" />,
    },
    {
      id: "data",
      label: "Species & Data",
      icon: <Database className="w-4 h-4" />,
    },
    {
      id: "gallery",
      label: "Gallery",
      icon: <ImageIcon className="w-4 h-4" />,
    },
    {
      id: "publications",
      label: "Publications",
      icon: <BookOpen className="w-4 h-4" />,
    },
  ];

  const flattenedRecords = useMemo(() => {
    const rows: {
      station: string;
      sector: string;
      lat: number;
      lng: number;
      salinity: string;
      substratum: string;
      species: string;
      division: string;
    }[] = [];
    for (const st of data.stations) {
      for (const sp of st.species) {
        rows.push({
          station: st.name,
          sector: st.sector,
          lat: st.lat,
          lng: st.lng,
          salinity: st.salinity,
          substratum: st.substratum,
          species: sp.name,
          division: sp.group,
        });
      }
    }
    return rows.filter((r) => {
      const matchesDivision =
        divisionFilter === "ALL" || r.division === divisionFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        r.station.toLowerCase().includes(q) ||
        r.sector.toLowerCase().includes(q) ||
        r.species.toLowerCase().includes(q) ||
        r.substratum.toLowerCase().includes(q);
      return matchesDivision && matchesQuery;
    });
  }, [data.stations, searchQuery, divisionFilter]);

  const handleCopyCitation = async () => {
    try {
      await navigator.clipboard.writeText(PUBLICATION_CITATION);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard is unavailable
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#060d18] text-slate-100 relative">
      {/* Subtle Ambient Background Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-40 -left-40 w-[520px] h-[520px] rounded-full bg-cyan-500/10 blur-[140px]" />
        <div className="absolute top-1/3 -right-40 w-[460px] h-[460px] rounded-full bg-emerald-500/10 blur-[140px]" />
      </div>

      {/* Top Navigation Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#060d18]/85 backdrop-blur-xl">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-emerald-500 p-[1px] shadow-lg shadow-cyan-500/20">
              <div className="w-full h-full rounded-[11px] bg-slate-950 flex items-center justify-center">
                <Waves className="w-5 h-5 text-cyan-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                  Chilika Seaweed GIS
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                  <Sparkles className="w-2.5 h-2.5" />
                  ICSSR Project
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Geo-Spatial Mapping of Seaweeds in Chilika Lagoon, Odisha, India
              </p>
            </div>
          </div>

          {/* Tab Navigation */}
          <nav className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition cursor-pointer ${
                    isActive
                      ? "bg-gradient-to-r from-cyan-500/20 to-emerald-500/15 text-cyan-200 border border-cyan-400/40 shadow-sm"
                      : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 border border-transparent"
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Compact KPI Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="bg-slate-900/65 border border-slate-800/80 rounded-2xl p-4 backdrop-blur-md flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/25">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Sampling Stations</p>
              <p className="text-xl font-bold text-white">
                {data.stations.length} Locations
              </p>
            </div>
          </div>

          <div className="bg-slate-900/65 border border-slate-800/80 rounded-2xl p-4 backdrop-blur-md flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
              <Microscope className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Macroalgal Taxa</p>
              <p className="text-xl font-bold text-white">
                {data.allSpecies.length} Key Species
              </p>
            </div>
          </div>

          <div className="bg-slate-900/65 border border-slate-800/80 rounded-2xl p-4 backdrop-blur-md flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/25">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Ecological Sectors</p>
              <p className="text-xl font-bold text-white">
                {data.sectors.length} Salinity Zones
              </p>
            </div>
          </div>

          <div className="bg-slate-900/65 border border-slate-800/80 rounded-2xl p-4 backdrop-blur-md flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-rose-500/15 text-rose-400 border border-rose-500/25">
              <Waves className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Salinity Gradient</p>
              <p className="text-xl font-bold text-white">0.5 – 34 ppt</p>
            </div>
          </div>
        </section>

        {/* TAB 1: GEOSPATIAL MAP */}
        {activeTab === "map" && (
          <ChilikaGisMap
            stations={data.stations}
            sectors={data.sectors}
            allSpecies={data.allSpecies}
          />
        )}

        {/* TAB 2: PROJECT OVERVIEW */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            <section className="bg-gradient-to-br from-slate-900/90 to-slate-950/90 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl">
              <div className="max-w-3xl space-y-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                  ICSSR Sponsored Research Project
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-white">
                  Geo-Spatial Mapping of Seaweeds in Chilika Lagoon
                </h2>
                <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
                  Chilika Lake, Asia&apos;s largest brackish water lagoon
                  spanning Khordha, Puri, and Ganjam districts in Odisha, hosts
                  a dynamic gradient from freshwater river inflows in the north
                  (0–5 ppt) to marine tidal exchange in the Outer Channel (30–34
                  ppt). This project maps macroalgal biodiversity, evaluates
                  underwater drone detection, extracts bioactive seaweed
                  compounds, and investigates commercialization pathways.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-7">
                <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-5 space-y-2">
                  <div className="w-9 h-9 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                    <Globe2 className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-white">
                    Geospatial &amp; Drone Mapping
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    Multi-station field sampling across Khordha and Ganjam
                    districts paired with underwater drone surveys and open-source
                    GIS visualization.
                  </p>
                </div>

                <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-5 space-y-2">
                  <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                    <FlaskConical className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-white">
                    Extraction &amp; Bio-Stimulants
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    Harvested red (Rhodophyta) and green (Chlorophyta) seaweeds
                    are processed for liquid extracts and tested on agricultural
                    crops.
                  </p>
                </div>

                <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-5 space-y-2">
                  <div className="w-9 h-9 rounded-lg bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-white">
                    Commercialization Analysis
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    Bibliometric and fuzzy ISM-MICMAC modeling (2000–2025) to
                    identify and overcome key barriers in seaweed
                    commercialization.
                  </p>
                </div>
              </div>
            </section>

            {/* Ecological Sectors Grid */}
            <section className="space-y-3">
              <h3 className="text-lg font-bold text-white">
                Chilika Ecological Sectors &amp; Salinity Gradients
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {data.sectors.map((sec) => (
                  <div
                    key={sec.name}
                    className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="w-3.5 h-3.5 rounded-full"
                        style={{ backgroundColor: sec.color }}
                      />
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-950 text-cyan-300 border border-slate-800">
                        {sec.salinityGradient}
                      </span>
                    </div>
                    <h4 className="font-bold text-white text-base">
                      {sec.name}
                    </h4>
                    <p className="text-xs font-medium text-cyan-400">
                      {sec.ecologicalZone}
                    </p>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {sec.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* TAB 3: SPECIES & DATA (from distributions.xlsx) */}
        {activeTab === "data" && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/75 border border-slate-800 rounded-2xl p-5">
              <div>
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
                  <h2 className="text-lg font-bold text-white">
                    Seaweed Distribution Dataset
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  Loaded dynamically from{" "}
                  <code className="text-cyan-300 font-mono">
                    distributions.xlsx
                  </code>{" "}
                  ({flattenedRecords.length} station-species records shown)
                </p>
              </div>
              <a
                href="/distributions.xlsx"
                download="distributions.xlsx"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-500/40 text-xs sm:text-sm font-semibold transition self-start sm:self-auto"
              >
                <Download className="w-4 h-4" />
                Download distributions.xlsx
              </a>
            </div>

            {/* Search & Filter */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search station, sector, species, or substratum..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>
              <select
                value={divisionFilter}
                onChange={(e) => setDivisionFilter(e.target.value)}
                className="px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-cyan-400"
              >
                <option value="ALL">All Algal Divisions</option>
                <option value="Rhodophyta">Rhodophyta (Red Seaweeds)</option>
                <option value="Chlorophyta">Chlorophyta (Green Seaweeds)</option>
              </select>
            </div>

            {/* Data Table */}
            <div className="overflow-x-auto bg-slate-900/70 border border-slate-800 rounded-2xl shadow-xl">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/70 text-slate-400 uppercase text-[11px] tracking-wider">
                    <th className="py-3.5 px-4">Station</th>
                    <th className="py-3.5 px-4">Sector</th>
                    <th className="py-3.5 px-4">Coordinates</th>
                    <th className="py-3.5 px-4">Salinity</th>
                    <th className="py-3.5 px-4">Species</th>
                    <th className="py-3.5 px-4">Division</th>
                    <th className="py-3.5 px-4">Substratum</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {flattenedRecords.map((row, idx) => (
                    <tr
                      key={`${row.station}-${row.species}-${idx}`}
                      className="hover:bg-slate-800/40 transition"
                    >
                      <td className="py-3 px-4 font-semibold text-white">
                        {row.station}
                      </td>
                      <td className="py-3 px-4 text-slate-300">{row.sector}</td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-400">
                        {row.lat.toFixed(4)}°N, {row.lng.toFixed(4)}°E
                      </td>
                      <td className="py-3 px-4 text-cyan-300 font-medium">
                        {row.salinity}
                      </td>
                      <td className="py-3 px-4 italic text-slate-100">
                        {row.species}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                            row.division === "Rhodophyta"
                              ? "bg-rose-500/15 text-rose-300 border-rose-500/40"
                              : "bg-emerald-500/15 text-emerald-300 border-emerald-500/40"
                          }`}
                        >
                          {row.division}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-400">
                        {row.substratum}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: GALLERY */}
        {activeTab === "gallery" && (
          <div className="space-y-6">
            <div className="bg-slate-900/75 border border-slate-800 rounded-2xl p-5">
              <h2 className="text-xl font-bold text-white">
                Field Survey, Laboratory &amp; Underwater Drone Gallery
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Visual documentation from data collection across Khordha and
                Ganjam districts, seaweed extraction, plant bio-stimulant
                trials, and underwater drone detection.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {GALLERY_ITEMS.map((item) => (
                <div
                  key={item.id}
                  className={`group bg-slate-900/75 border border-slate-800 rounded-2xl overflow-hidden shadow-xl flex flex-col ${
                    item.type === "video" ? "md:col-span-2 lg:col-span-2" : ""
                  }`}
                >
                  <div className="relative bg-slate-950 aspect-video overflow-hidden">
                    {item.type === "image" ? (
                      <button
                        onClick={() => setLightboxItem(item)}
                        className="w-full h-full block cursor-zoom-in"
                      >
                        <img
                          src={item.src}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                      </button>
                    ) : (
                      <video
                        src={item.src}
                        controls
                        preload="metadata"
                        className="w-full h-full object-cover"
                      />
                    )}
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-950/85 text-cyan-300 border border-slate-700/80 backdrop-blur-md flex items-center gap-1.5 pointer-events-none">
                      {item.type === "video" && <Play className="w-3 h-3" />}
                      {item.category}
                    </span>
                  </div>

                  <div className="p-4 space-y-1.5 flex-1">
                    <h3 className="font-bold text-white text-sm sm:text-base">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {item.caption}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: PUBLICATIONS */}
        {activeTab === "publications" && (
          <div className="space-y-5">
            <div className="bg-slate-900/75 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                    Frontiers in Marine Science
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-mono bg-slate-800 text-slate-300 border border-slate-700">
                    2026 &bull; Vol. 13 &bull; Article 1754632
                  </span>
                </div>

                <button
                  onClick={handleCopyCitation}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium transition cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      Copied Citation
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-cyan-400" />
                      Copy Citation
                    </>
                  )}
                </button>
              </div>

              <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug">
                Unveiling the research trajectory and key barriers in seaweed
                commercialization using bibliometric and fuzzy ISM-MICMAC
                methods (2000-2025)
              </h2>

              <div className="text-sm text-slate-300 leading-relaxed">
                <span className="text-slate-400 font-semibold">Authors: </span>
                Dash, Sarthak, Sugyanta Priyadarshini, Nisrutha Dulla, Bhargav
                Appasani, Amitkumar V. Jha, Lopamudra Ray, Snigdharani Panda,
                Nicu Bizon, and Alin Gheorghita Mazare
              </div>

              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 font-mono text-xs text-slate-300 leading-relaxed">
                {PUBLICATION_CITATION}
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {[
                  "Seaweed Commercialization",
                  "Bibliometric Analysis (2000–2025)",
                  "Fuzzy ISM-MICMAC",
                  "Marine Macroalgae",
                  "Chilika Lagoon",
                ].map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-lg text-xs bg-emerald-500/10 text-emerald-300 border border-emerald-500/25"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Lightbox Modal for Gallery Images */}
      {lightboxItem && lightboxItem.type === "image" && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setLightboxItem(null)}
              className="absolute top-3 right-3 z-10 p-2 rounded-full bg-slate-950/80 text-slate-200 hover:text-white border border-slate-700 cursor-pointer"
              aria-label="Close lightbox"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={lightboxItem.src}
              alt={lightboxItem.title}
              className="w-full max-h-[75vh] object-contain bg-black"
            />
            <div className="p-4 border-t border-slate-800">
              <h3 className="font-bold text-white">{lightboxItem.title}</h3>
              <p className="text-xs text-slate-400 mt-1">
                {lightboxItem.caption}
              </p>
            </div>
          </div>
        </div>
      )}

      <footer className="relative z-10 border-t border-slate-800/80 bg-slate-950/60 py-4 px-4 text-center text-xs text-slate-500">
        Geo-Spatial Mapping of Seaweeds in Chilika Lagoon &bull; Powered by
        Next.js, Leaflet GIS &amp; distributions.xlsx
      </footer>
    </div>
  );
}
