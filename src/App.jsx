import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  BookOpen,
  Crown,
  Database,
  ExternalLink,
  Gauge,
  LoaderCircle,
  MapIcon,
  Plus,
  Radar,
  RefreshCw,
  Search,
  Shield,
  Swords,
  Trash2,
  Users,
  X,
} from "lucide-react";
import {
  initialPri,
  priSubsectors,
  sideMissions,
  worldSubsectors,
  worlds as seedWorlds,
} from "./data/worlds.js";

const WORLD_STORAGE_KEY = "drinax-regency-world-overrides-v2";
const PRI_STORAGE_KEY = "drinax-regency-pri-v2";
const CUSTOM_SIDE_MISSION_STORAGE_KEY = "drinax-regency-custom-side-missions-v1";
const CUSTOM_WORLDS_STORAGE_KEY = "drinax-regency-custom-worlds-v1";
const CUSTOM_SUBSECTORS_STORAGE_KEY = "drinax-regency-custom-subsectors-v1";
const TRAVELLER_MAP_SECTOR = "Trojan Reach";
const TRAVELLER_WIKI_API = "https://wiki.travellerrpg.com/api.php";
const TRAVELLER_WIKI_BASE = "https://wiki.travellerrpg.com";

const attitudeOptions = ["Haven", "Friendly", "Tolerant", "Neutral", "Suspicious", "Unfriendly", "Hostile"];
const travellerWikiTitleOverrides = {
  Chalchiutlicu: "Chalchiutlicue",
};

const subsectorOffsets = {
  Sindal: { x: 16, y: 10 },
  Tlaiowaha: { x: 16, y: 20 },
  Borderlands: { x: 24, y: 20 },
};

const statusStyles = {
  Haven: "bg-phosphor text-void",
  Neutral: "bg-caution text-void",
  Hostile: "bg-threat text-void",
};

const statusRowStyles = {
  Haven: "border-l-phosphor",
  Neutral: "border-l-caution",
  Hostile: "border-l-threat",
};

const EXTENDED_HEX_DIGITS = "0123456789ABCDEFGHJKLMNPQRSTUVWXYZ";

const starportDescriptions = {
  A: "Excellent starport with refined fuel, overhaul facilities, and major shipyards.",
  B: "Good starport with refined fuel, maintenance facilities, and spacecraft shipyards.",
  C: "Routine starport with unrefined fuel and basic repair facilities.",
  D: "Poor starport with unrefined fuel and limited facilities.",
  E: "Frontier starport with little more than a marked landing area.",
  X: "No starport facilities are available.",
};

const atmosphereDescriptions = {
  0: "None. Vacc suits are required outside sealed habitats.",
  1: "Trace. Vacc suits are required.",
  2: "Very thin and tainted. Respirators and filters are required.",
  3: "Very thin. Respirators are required.",
  4: "Thin and tainted. Filters are required.",
  5: "Thin, but normally breathable.",
  6: "Standard breathable atmosphere.",
  7: "Standard and tainted. Filters are required.",
  8: "Dense, but normally breathable.",
  9: "Dense and tainted. Filters are required.",
  A: "Exotic. Air supply is required.",
  B: "Corrosive. Vacc suits are required.",
  C: "Insidious. Highly dangerous even to protected equipment.",
  D: "Dense, high-pressure atmosphere.",
  E: "Thin, low-pressure atmosphere.",
  F: "Unusual atmosphere with referee-specific hazards.",
};

const populationDescriptions = {
  0: "No standing population.",
  1: "Tiny population, usually a few sophonts.",
  2: "Hundreds of sophonts.",
  3: "Thousands of sophonts.",
  4: "Tens of thousands of sophonts.",
  5: "Hundreds of thousands of sophonts.",
  6: "Millions of sophonts.",
  7: "Tens of millions of sophonts.",
  8: "Hundreds of millions of sophonts.",
  9: "Billions of sophonts.",
  A: "Tens of billions of sophonts.",
  B: "Hundreds of billions of sophonts.",
  C: "Trillions of sophonts.",
};

const governmentDescriptions = {
  0: "No formal government structure.",
  1: "Company or corporate control.",
  2: "Participating democracy.",
  3: "Self-perpetuating oligarchy.",
  4: "Representative democracy.",
  5: "Feudal technocracy.",
  6: "Captive government or colony.",
  7: "Balkanized authority with rival governments or factions.",
  8: "Civil service bureaucracy.",
  9: "Impersonal bureaucracy.",
  A: "Charismatic dictator.",
  B: "Non-charismatic dictator.",
  C: "Charismatic oligarchy.",
  D: "Religious dictatorship.",
  E: "Religious autocracy.",
  F: "Totalitarian oligarchy.",
};

const lawDescriptions = {
  0: "No notable restrictions.",
  1: "Minimal law controls.",
  2: "Light restrictions on weapons and sensitive technology.",
  3: "Moderate restrictions; heavy weapons and advanced tech are controlled.",
  4: "Noticeable controls on weapons, travel, and technology.",
  5: "Concealable weapons and many controlled goods are restricted.",
  6: "Strong controls; most firearms and offworld contact may be limited.",
  7: "Severe controls; movement and information are closely managed.",
  8: "Very severe controls; offworld access is tightly restricted.",
};

const tradeCodeDefinitions = {
  Ag: {
    name: "Agricultural",
    summary: "A food-producing world with favorable conditions for crops, ranching, or other biological exports.",
  },
  An: {
    name: "Ancients Site",
    summary: "A world with a notable Ancients site, relic, or archaeological concern.",
  },
  As: {
    name: "Asteroid",
    summary: "An asteroid belt or planetoid mainworld rather than a full terrestrial planet.",
  },
  Ba: {
    name: "Barren",
    summary: "No significant population, government, or law level.",
  },
  De: {
    name: "Desert",
    summary: "A dry world with no free-standing water on the surface.",
  },
  Fl: {
    name: "Fluid Oceans",
    summary: "Surface oceans or seas are made of non-water liquids such as ammonia or hydrocarbons.",
  },
  Ga: {
    name: "Garden",
    summary: "A broadly habitable world with comfortable air, water, and temperatures.",
  },
  Hi: {
    name: "High Population",
    summary: "Population is in the billions or higher.",
  },
  Ht: {
    name: "High Technology",
    summary: "Local technology is above the common interstellar baseline.",
  },
  Ic: {
    name: "Ice-Capped",
    summary: "Most water is locked in ice caps or frozen surface deposits.",
  },
  In: {
    name: "Industrial",
    summary: "A major industrial world with significant manufacturing output.",
  },
  Lo: {
    name: "Low Population",
    summary: "Population is below ten thousand sophonts.",
  },
  Lt: {
    name: "Low Technology",
    summary: "Local technology is below the common interstellar baseline.",
  },
  Na: {
    name: "Non-Agricultural",
    summary: "The world cannot reliably feed itself and depends on food imports.",
  },
  Ni: {
    name: "Non-Industrial",
    summary: "Population and industry are too small for a self-supporting industrial base.",
  },
  Po: {
    name: "Poor",
    summary: "A resource-limited world, usually with thin atmosphere and little surface water.",
  },
  Ri: {
    name: "Rich",
    summary: "A comfortable, high-value market with favorable social and environmental conditions.",
  },
  Va: {
    name: "Vacuum",
    summary: "Little or no atmosphere; vacc suits or sealed habitats are required.",
  },
  Wa: {
    name: "Water World",
    summary: "At least 90 percent of the surface is covered by water.",
  },
};

const fieldCodeDefinitions = {
  AC: {
    name: "Allegiance Code",
    summary: "Campaign rating for how firmly a world supports Drinax, from 0 to 9.",
  },
  AV: {
    name: "Asset Value",
    summary: "Campaign value produced by SOC cubed, multiplied by AC.",
  },
  Allegiance: {
    name: "Allegiance",
    summary: "Traveller Map polity or ownership code for the system.",
  },
  Bases: {
    name: "Bases",
    summary: "Traveller Map base codes for naval, scout, research, pirate, or other installations.",
  },
  Cx: {
    name: "Culture Extension",
    summary: "Traveller Map culture extension, summarizing local homogeneity, acceptance, strangeness, and symbols.",
  },
  Economics: {
    name: "Economics Extension",
    summary: "Traveller Map economic profile for resources, labor, infrastructure, and efficiency.",
  },
  Ex: {
    name: "Economics Extension",
    summary: "Traveller Map economic profile for resources, labor, infrastructure, and efficiency.",
  },
  FS: {
    name: "Fighting Strength",
    summary: "Campaign combat value for local forces or forces loyal to the world.",
  },
  Importance: {
    name: "Importance",
    summary: "Traveller Map importance score for strategic and economic significance.",
  },
  Ix: {
    name: "Importance",
    summary: "Traveller Map importance score for strategic and economic significance.",
  },
  Nobility: {
    name: "Nobility",
    summary: "Imperial noble-rank codes associated with the world.",
  },
  PBG: {
    name: "Population-Belts-Gas Giants",
    summary: "Three compact values: population multiplier, planetoid belts, and gas giants.",
  },
  PRI: {
    name: "Piracy Response Index",
    summary: "Subsector patrol pressure in the campaign tracker.",
  },
  SOC: {
    name: "Maximum Social Standing",
    summary: "Highest local social standing Drinax can leverage for campaign asset value.",
  },
  Stellar: {
    name: "Stellar Data",
    summary: "Primary and companion star classifications for the system.",
  },
  "Trade Codes": {
    name: "Trade Codes",
    summary: "Short Traveller remarks describing a world's environment, economy, and population profile.",
  },
  "Traveller Hex": {
    name: "Traveller Hex",
    summary: "Sector-map coordinates after converting the campaign subsector hex to Traveller Map coordinates.",
  },
  UWP: {
    name: "Universal World Profile",
    summary: "Compact Traveller profile: starport, size, atmosphere, hydrographics, population, government, law, and tech level.",
  },
  Worlds: {
    name: "World Count",
    summary: "Number of worlds or significant planetary bodies in the system.",
  },
  Zone: {
    name: "Travel Zone",
    summary: "Amber and red warnings for dangerous or interdicted worlds.",
  },
};

const seedWorldNameLookup = makeWorldNameLookup(seedWorlds);

function makeWorldNameLookup(worlds) {
  return new Map(worlds.map((world) => [world.name.toLowerCase(), world.name]));
}

function uniqueSortedNames(values) {
  const namesByKey = new Map();
  values.forEach((value) => {
    const name = String(value ?? "").trim();
    if (name) {
      namesByKey.set(name.toLowerCase(), name);
    }
  });
  return [...namesByKey.values()].sort((left, right) => left.localeCompare(right));
}

function safeReadStorage(key, fallback) {
  if (typeof window === "undefined") {
    return fallback;
  }

  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function clamp(value, min, max) {
  const next = Number.parseInt(value, 10);
  if (Number.isNaN(next)) {
    return min;
  }
  return Math.min(Math.max(next, min), max);
}

function clampDecimal(value, min, max) {
  const next = Number.parseFloat(value);
  if (Number.isNaN(next)) {
    return min;
  }
  return Math.min(Math.max(next, min), max);
}

function calculateAv(world) {
  return Math.pow(Number(world.max_soc) || 0, 3) * (Number(world.allegiance_code) || 0);
}

function formatNumber(value) {
  return new Intl.NumberFormat("en-US").format(value);
}

function valueOrDash(value) {
  if (value === undefined || value === null || value === "") {
    return "-";
  }
  return value;
}

function getExtendedHexValue(code) {
  const normalized = String(code ?? "").trim().toUpperCase();
  const index = EXTENDED_HEX_DIGITS.indexOf(normalized);
  return index >= 0 ? index : null;
}

function formatExtendedHexValue(code) {
  const value = getExtendedHexValue(code);
  return value === null ? "unknown" : `${value}`;
}

function describeHydrographics(code) {
  const value = getExtendedHexValue(code);
  if (value === null) {
    return "Unknown hydrographics code.";
  }
  if (value === 0) {
    return "0%-5% surface liquid, usually a desert world.";
  }
  if (value === 10) {
    return "96%-100% surface liquid, almost entirely ocean.";
  }
  if (value > 10) {
    return `Extended hydrographics code ${code}; referee-specific surface liquid profile.`;
  }
  return `${value * 10 - 4}%-${value * 10 + 5}% surface liquid coverage.`;
}

function describeSize(code) {
  const value = getExtendedHexValue(code);
  if (value === null) {
    return "Unknown world size code.";
  }
  if (value > 10) {
    return `Extended size code ${code}; referee-specific world diameter.`;
  }
  const diameterKm = value === 0 ? 800 : value * 1600;
  return `Diameter class ${code}, roughly ${formatNumber(diameterKm)} km.`;
}

function describePopulation(code) {
  const normalized = String(code ?? "").trim().toUpperCase();
  const value = getExtendedHexValue(normalized);
  if (populationDescriptions[normalized]) {
    return populationDescriptions[normalized];
  }
  if (value === null) {
    return "Unknown population code.";
  }
  return `Population exponent ${value}; roughly 10^${value} sophonts before the PBG multiplier.`;
}

function describeGovernment(code) {
  const normalized = String(code ?? "").trim().toUpperCase();
  const value = getExtendedHexValue(normalized);
  if (governmentDescriptions[normalized]) {
    return governmentDescriptions[normalized];
  }
  if (value === null) {
    return "Unknown government code.";
  }
  return `Extended government code ${code}; referee-specific authority type.`;
}

function describeLaw(code) {
  const normalized = String(code ?? "").trim().toUpperCase();
  const value = getExtendedHexValue(normalized);
  if (lawDescriptions[normalized]) {
    return lawDescriptions[normalized];
  }
  if (value === null) {
    return "Unknown law level code.";
  }
  return `Law restriction level ${value}; higher values mean tighter controls on weapons, travel, and information.`;
}

function describeTechLevel(code) {
  const value = getExtendedHexValue(code);
  if (value === null) {
    return "Unknown technology level code.";
  }

  const band =
    value <= 3
      ? "pre-industrial or early industrial"
      : value <= 6
        ? "industrial"
        : value <= 9
          ? "early interstellar"
          : value <= 11
            ? "mature interstellar"
            : "advanced interstellar";

  return `Tech Level ${value}, generally ${band} capability.`;
}

function describeUwpSegment(segment, code) {
  const normalized = String(code ?? "").trim().toUpperCase();

  switch (segment) {
    case "starport":
      return starportDescriptions[normalized] ?? `Nonstandard starport code ${code}.`;
    case "size":
      return describeSize(normalized);
    case "atmosphere":
      return atmosphereDescriptions[normalized] ?? `Atmosphere code ${code}; referee-specific atmosphere profile.`;
    case "hydrographics":
      return describeHydrographics(normalized);
    case "population":
      return describePopulation(normalized);
    case "government":
      return describeGovernment(normalized);
    case "law":
      return describeLaw(normalized);
    case "tech":
      return describeTechLevel(normalized);
    default:
      return `UWP code ${code}.`;
  }
}

function parseUwp(value) {
  const compact = String(value ?? "")
    .trim()
    .toUpperCase()
    .replace(/[^0-9A-Z]/g, "");

  if (compact.length < 8) {
    return [];
  }

  return [
    { key: "starport", label: "Starport", code: compact[0] },
    { key: "size", label: "Size", code: compact[1] },
    { key: "atmosphere", label: "Atmosphere", code: compact[2] },
    { key: "hydrographics", label: "Hydrographics", code: compact[3] },
    { key: "population", label: "Population", code: compact[4] },
    { key: "government", label: "Government", code: compact[5] },
    { key: "law", label: "Law", code: compact[6] },
    { key: "tech", label: "Tech Level", code: compact[7] },
  ].map((segment) => ({
    ...segment,
    value: formatExtendedHexValue(segment.code),
    summary: describeUwpSegment(segment.key, segment.code),
  }));
}

function canonicalizeTradeCode(code) {
  const normalized = String(code ?? "").trim();
  if (!normalized) {
    return "";
  }
  if (tradeCodeDefinitions[normalized]) {
    return normalized;
  }

  const titleCase = `${normalized.slice(0, 1).toUpperCase()}${normalized.slice(1).toLowerCase()}`;
  return tradeCodeDefinitions[titleCase] ? titleCase : normalized;
}

function getTradeCodeTokens(value) {
  return String(value ?? "")
    .split(/\s+/)
    .map((token) => token.replace(/^[([{"']+|[\])}"',.;]+$/g, ""))
    .map(canonicalizeTradeCode)
    .filter((token) => token && token !== "-" && token.toLowerCase() !== "none");
}

function getTradeCodeDefinition(code) {
  const canonicalCode = canonicalizeTradeCode(code);
  return (
    tradeCodeDefinitions[canonicalCode] ?? {
      name: "Uncatalogued Code",
      summary: "No local legend entry exists for this code yet. Check the Traveller record or campaign notes.",
    }
  );
}

function getTradeCodesFromWorlds(worlds) {
  return [...new Set(worlds.flatMap((world) => getTradeCodeTokens(world.trade_codes)))].sort((left, right) =>
    left.localeCompare(right)
  );
}

function getFieldDefinition(label) {
  if (label === "Culture") {
    return fieldCodeDefinitions.Cx;
  }
  if (label === "Remarks") {
    return fieldCodeDefinitions["Trade Codes"];
  }
  return fieldCodeDefinitions[label] ?? null;
}

function formatMissionCount(count) {
  return `${count} ${count === 1 ? "mission" : "missions"}`;
}

function getPatronNames(missions) {
  return [...new Set((missions ?? []).flatMap((mission) => mission.patrons ?? []))];
}

function formatPatrons(patrons) {
  return patrons.length ? patrons.join(", ") : "No named patron";
}

function getMissionSearchText(missions) {
  return (missions ?? [])
    .map((mission) => `${mission.title} ${mission.objective} ${mission.worlds.join(" ")} ${mission.patrons.join(" ")}`)
    .join(" ");
}

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function splitList(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }

  return String(value)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function normalizeWorldNames(value, worldNameLookup = seedWorldNameLookup) {
  return splitList(value).map((worldName) => worldNameLookup.get(worldName.toLowerCase()) ?? worldName);
}

function makeCustomMissionId(title) {
  return `custom-${Date.now().toString(36)}-${slugify(title) || "side-mission"}`;
}

function makeCustomWorldId(world, existingIds = new Set()) {
  const baseId = `custom-${slugify(world.name)}-${slugify(world.subsector)}-${slugify(world.hex) || "hex"}`;
  let id = baseId;
  let suffix = 2;

  while (existingIds.has(id)) {
    id = `${baseId}-${suffix}`;
    suffix += 1;
  }

  return id;
}

function serializeWorld(world) {
  return {
    id: world.id,
    name: world.name,
    subsector: world.subsector,
    hex: world.hex,
    attitude: world.attitude,
    uwp: world.uwp,
    trade_codes: world.trade_codes,
    fighting_strength: world.fighting_strength,
    allegiance_code: world.allegiance_code,
    max_soc: world.max_soc,
  };
}

function normalizeCustomSubsectors(value) {
  return Array.isArray(value) ? uniqueSortedNames(value) : [];
}

function normalizeCustomWorlds(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  const existingIds = new Set(seedWorlds.map((world) => world.id));

  return value
    .map((world) => {
      const normalizedWorld = {
        id: String(world.id ?? "").trim(),
        name: String(world.name ?? "").trim(),
        subsector: String(world.subsector ?? "").trim(),
        hex: String(world.hex ?? "").trim() || "0000",
        attitude: attitudeOptions.includes(world.attitude) ? world.attitude : "Neutral",
        uwp: String(world.uwp ?? "").trim() || "X000000-0",
        trade_codes: String(world.trade_codes ?? "").trim() || "(None)",
        fighting_strength: clamp(world.fighting_strength ?? 0, 0, 99),
        allegiance_code: clampDecimal(world.allegiance_code ?? 0, 0, 9),
        max_soc: clamp(world.max_soc ?? 0, 0, 15),
      };

      normalizedWorld.id = normalizedWorld.id || makeCustomWorldId(normalizedWorld, existingIds);
      existingIds.add(normalizedWorld.id);
      return normalizedWorld;
    })
    .filter((world) => world.name && world.subsector);
}

function normalizeCustomSideMissions(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((mission) => ({
      id: mission.id || makeCustomMissionId(mission.title || "side-mission"),
      title: String(mission.title ?? "").trim(),
      source_subsector: String(mission.source_subsector ?? "Unassigned").trim() || "Unassigned",
      worlds: normalizeWorldNames(mission.worlds ?? []),
      patrons: splitList(mission.patrons ?? []),
      objective: String(mission.objective ?? "").trim(),
    }))
    .filter((mission) => mission.title && mission.worlds.length && mission.objective);
}

function getWorldSideMissions(worldName, missions) {
  const normalizedWorldName = worldName.toLowerCase();
  return missions.filter((mission) => mission.worlds.some((missionWorld) => missionWorld.toLowerCase() === normalizedWorldName));
}

function hydrateWorldMissions(worlds, missions) {
  return worlds.map((world) => ({
    ...world,
    side_missions: getWorldSideMissions(world.name, missions),
  }));
}

function getUntrackedMissions(missions, worlds) {
  const worldNameLookup = makeWorldNameLookup(worlds);
  return missions.filter((mission) =>
    mission.worlds.every((missionWorld) => !worldNameLookup.has(missionWorld.toLowerCase()))
  );
}

function getTravellerHex(world) {
  const offset = subsectorOffsets[world.subsector];
  if (!offset || world.hex.length !== 4) {
    return world.hex;
  }

  const localX = Number.parseInt(world.hex.slice(0, 2), 10);
  const localY = Number.parseInt(world.hex.slice(2, 4), 10);
  if (Number.isNaN(localX) || Number.isNaN(localY)) {
    return world.hex;
  }

  return `${String(offset.x + localX).padStart(2, "0")}${String(offset.y + localY).padStart(2, "0")}`;
}

function getTravellerMapApiUrl(world) {
  const params = new URLSearchParams({
    sector: TRAVELLER_MAP_SECTOR,
    hex: getTravellerHex(world),
    jump: "0",
  });
  return `https://travellermap.com/api/jumpworlds?${params.toString()}`;
}

function getTravellerMapPageUrl(world) {
  return `https://travellermap.com/go/${encodeURIComponent(TRAVELLER_MAP_SECTOR)}/${getTravellerHex(world)}?style=terminal`;
}

function getTravellerMapImageUrl(world) {
  const params = new URLSearchParams({
    sector: TRAVELLER_MAP_SECTOR,
    hex: getTravellerHex(world),
    jump: "1",
    style: "terminal",
    options: "58371",
  });
  return `https://travellermap.com/api/jumpmap?${params.toString()}`;
}

function getTravellerWikiTitleName(world) {
  return travellerWikiTitleOverrides[world.name] ?? world.name;
}

function getTravellerWikiCandidateTitles(world) {
  const titleName = getTravellerWikiTitleName(world);
  const travellerHex = getTravellerHex(world);

  return [`${titleName} (TR ${travellerHex}) (world)`, `${titleName} (world)`, titleName];
}

function getTravellerWikiUrl(title) {
  return `${TRAVELLER_WIKI_BASE}/${encodeURIComponent(title).replaceAll("%20", "_")}`;
}

function getTravellerWikiSearchUrl(world) {
  const params = new URLSearchParams({
    search: `${getTravellerWikiTitleName(world)} ${getTravellerHex(world)} world`,
  });
  return `${TRAVELLER_WIKI_BASE}/Special:Search?${params.toString()}`;
}

function isAbortError(error) {
  return error?.name === "AbortError";
}

function normalizeTravellerWikiAssetUrl(value) {
  if (!value) {
    return "";
  }
  if (value.startsWith("//")) {
    return `https:${value}`;
  }
  if (value.startsWith("/")) {
    return `${TRAVELLER_WIKI_BASE}${value}`;
  }
  if (value.startsWith("http://wiki.travellerrpg.com")) {
    return value.replace("http://", "https://");
  }
  return value;
}

function normalizeTravellerWikiSrcset(srcset) {
  if (!srcset) {
    return "";
  }

  return srcset
    .split(",")
    .map((entry) => {
      const [url, ...descriptor] = entry.trim().split(/\s+/);
      return [normalizeTravellerWikiAssetUrl(url), ...descriptor].join(" ");
    })
    .join(", ");
}

function buildTravellerWikiQuery(params) {
  const query = new URLSearchParams({
    origin: "*",
    format: "json",
    formatversion: "2",
    ...params,
  });
  return `${TRAVELLER_WIKI_API}?${query.toString()}`;
}

function normalizeTravellerWikiPage(page) {
  if (!page || page.missing) {
    return null;
  }

  return {
    title: page.title,
    extract: page.extract?.trim() || "",
    thumbnail: page.thumbnail?.source ?? "",
    url: page.fullurl ?? getTravellerWikiUrl(page.title),
  };
}

function cleanTravellerWikiHtml(html) {
  if (!html || typeof DOMParser === "undefined") {
    return "";
  }

  const document = new DOMParser().parseFromString(html, "text/html");

  document
    .querySelectorAll(
      "script, style, .mw-editsection, .noprint, .metadata, .printfooter, .catlinks, .navbox, .toc, sup.reference"
    )
    .forEach((element) => element.remove());

  document.querySelectorAll("*").forEach((element) => {
    element.removeAttribute("style");
    element.removeAttribute("bgcolor");
    element.removeAttribute("color");
    element.removeAttribute("width");
    element.removeAttribute("height");
  });

  document.querySelectorAll("a[href]").forEach((anchor) => {
    const href = anchor.getAttribute("href");
    anchor.setAttribute("href", normalizeTravellerWikiAssetUrl(href));
    anchor.setAttribute("target", "_blank");
    anchor.setAttribute("rel", "noreferrer");

    if (anchor.textContent?.includes("style=") && href?.includes("travellermap.com")) {
      anchor.textContent = "Traveller Map image";
    }
  });

  document.querySelectorAll("img").forEach((image) => {
    const src = image.getAttribute("src") || image.getAttribute("data-src");
    const srcset = image.getAttribute("srcset") || image.getAttribute("data-srcset");

    if (src) {
      image.setAttribute("src", normalizeTravellerWikiAssetUrl(src));
    }
    if (srcset) {
      image.setAttribute("srcset", normalizeTravellerWikiSrcset(srcset));
    }

    image.setAttribute("loading", "lazy");
    image.setAttribute("referrerpolicy", "no-referrer");
  });

  return document.body.innerHTML;
}

async function fetchTravellerWikiPageHtml(title, signal) {
  const response = await fetch(
    buildTravellerWikiQuery({
      action: "parse",
      page: title,
      prop: "text",
      redirects: "1",
      disableeditsection: "1",
      disablelimitreport: "1",
    }),
    { signal }
  );

  if (!response.ok) {
    throw new Error(`Traveller Wiki page data returned ${response.status}`);
  }

  const payload = await response.json();
  return cleanTravellerWikiHtml(payload.parse?.text ?? "");
}

async function fetchTravellerWikiPageByTitles(titles, signal) {
  const response = await fetch(
    buildTravellerWikiQuery({
      action: "query",
      prop: "extracts|pageimages|info",
      redirects: "1",
      exintro: "1",
      explaintext: "1",
      piprop: "thumbnail",
      pithumbsize: "700",
      inprop: "url",
      titles: titles.join("|"),
    }),
    { signal }
  );

  if (!response.ok) {
    throw new Error(`Traveller Wiki returned ${response.status}`);
  }

  const payload = await response.json();
  const pages = payload.query?.pages ?? [];
  const page = pages.map(normalizeTravellerWikiPage).find(Boolean) ?? null;
  if (!page) {
    return null;
  }

  let html = "";
  try {
    html = await fetchTravellerWikiPageHtml(page.title, signal);
  } catch (error) {
    if (isAbortError(error)) {
      throw error;
    }
  }

  return {
    ...page,
    html,
  };
}

async function fetchTravellerWikiSearchResult(world, signal) {
  const titleName = getTravellerWikiTitleName(world);
  const travellerHex = getTravellerHex(world);
  const response = await fetch(
    buildTravellerWikiQuery({
      action: "query",
      list: "search",
      srnamespace: "0",
      srlimit: "8",
      srsearch: `${titleName} ${travellerHex} world`,
    }),
    { signal }
  );

  if (!response.ok) {
    throw new Error(`Traveller Wiki search returned ${response.status}`);
  }

  const payload = await response.json();
  const results = payload.query?.search ?? [];
  const match =
    results.find((result) => result.title.includes(`TR ${travellerHex}`) && result.title.includes("(world)")) ??
    results.find((result) => result.title.toLowerCase().includes(titleName.toLowerCase()) && result.title.includes("(world)")) ??
    results[0];

  return match ? fetchTravellerWikiPageByTitles([match.title], signal) : null;
}

async function fetchTravellerWikiDetails(world, signal) {
  for (const title of getTravellerWikiCandidateTitles(world)) {
    try {
      const directPage = await fetchTravellerWikiPageByTitles([title], signal);
      if (directPage) {
        return directPage;
      }
    } catch (error) {
      if (isAbortError(error)) {
        throw error;
      }
    }
  }

  try {
    return await fetchTravellerWikiSearchResult(world, signal);
  } catch (error) {
    if (isAbortError(error)) {
      throw error;
    }
    return null;
  }
}

function getStatusLabel(attitude) {
  const normalized = attitude.toLowerCase();
  if (normalized === "haven" || normalized === "friendly") {
    return "Haven";
  }
  if (normalized === "hostile" || normalized === "unfriendly") {
    return "Hostile";
  }
  return "Neutral";
}

function loadWorlds(missions = sideMissions, customWorlds = []) {
  const overrides = safeReadStorage(WORLD_STORAGE_KEY, {});
  return hydrateWorldMissions([...seedWorlds, ...customWorlds], missions).map((world) => ({
    ...world,
    ...(overrides[world.id] ?? {}),
  }));
}

function HoverSummary({ title, summary, children }) {
  const label = `${title}: ${summary}`;

  return (
    <span className="group relative inline-flex cursor-help align-middle outline-none" tabIndex={0} title={label} aria-label={label}>
      {children}
      <span
        className="pointer-events-none absolute left-1/2 top-full z-40 mt-2 hidden w-64 max-w-[calc(100vw-2rem)] -translate-x-1/2 whitespace-normal break-words rounded-md border border-signal/30 bg-void p-3 text-left font-sans text-xs leading-5 text-slate-300 shadow-terminal [overflow-wrap:anywhere] group-hover:block group-focus:block"
        role="tooltip"
      >
        <span className="block font-mono text-[0.68rem] uppercase text-signal">{title}</span>
        <span className="mt-1 block">{summary}</span>
      </span>
    </span>
  );
}

function codeToneClasses(tone, variant = "badge") {
  const tones = {
    metric: {
      badge: "border-caution/35 bg-caution/10 text-caution",
      legend: "border-caution/25 bg-caution/10 text-slate-200 hover:border-caution/45",
    },
    trade: {
      badge: "border-phosphor/35 bg-phosphor/10 text-phosphor",
      legend: "border-phosphor/25 bg-phosphor/10 text-slate-200 hover:border-phosphor/45",
    },
    uwp: {
      badge: "border-signal/35 bg-signal/10 text-signal",
      legend: "border-signal/25 bg-signal/10 text-slate-200 hover:border-signal/45",
    },
  };

  return tones[tone]?.[variant] ?? tones.uwp[variant];
}

function CodeBadge({ code, title, summary, tone = "uwp" }) {
  return (
    <HoverSummary title={title} summary={summary}>
      <span
        className={`inline-flex h-6 min-w-6 items-center justify-center rounded border px-1.5 font-mono text-[0.72rem] font-semibold leading-none transition ${codeToneClasses(
          tone
        )}`}
      >
        {code}
      </span>
    </HoverSummary>
  );
}

function LegendPill({ code, name, summary, tone = "uwp" }) {
  return (
    <HoverSummary title={`${code}: ${name}`} summary={summary}>
      <span
        className={`inline-flex max-w-full items-center gap-2 rounded-md border px-2 py-1 text-xs transition ${codeToneClasses(
          tone,
          "legend"
        )}`}
      >
        <span className="font-mono font-semibold">{code}</span>
        <span className="truncate text-slate-300">{name}</span>
      </span>
    </HoverSummary>
  );
}

function FieldHelpLabel({ label }) {
  const definition = getFieldDefinition(label);

  if (!definition) {
    return label;
  }

  return (
    <HoverSummary title={`${label}: ${definition.name}`} summary={definition.summary}>
      <span className="decoration-dotted underline-offset-4 hover:text-signal hover:underline">{label}</span>
    </HoverSummary>
  );
}

function UwpCode({ value, compact = false }) {
  const segments = parseUwp(value);

  if (!segments.length) {
    return (
      <CodeBadge
        code={valueOrDash(value)}
        title="UWP: Unknown Format"
        summary="This value does not match the expected starport-size-atmosphere-hydrographics-population-government-law-tech sequence."
      />
    );
  }

  if (compact) {
    return (
      <span
        className="inline-flex items-center whitespace-nowrap align-middle font-mono text-[0.8rem] leading-none text-signal"
        aria-label={`UWP ${value}`}
      >
        {segments.map((segment, index) => (
          <span key={segment.key} className="inline-flex items-center whitespace-nowrap">
            {index === 7 && <span className="px-0.5 text-slate-500">-</span>}
            <HoverSummary title={`${segment.label} ${segment.code}`} summary={segment.summary}>
              <span className="inline-flex h-5 w-[0.82rem] items-center justify-center border-b border-signal/45 transition hover:bg-signal/10 hover:text-phosphor">
                {segment.code}
              </span>
            </HoverSummary>
          </span>
        ))}
      </span>
    );
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-1 align-middle font-mono" aria-label={`UWP ${value}`}>
      {segments.map((segment, index) => (
        <span key={segment.key} className="inline-flex items-center gap-1">
          {index === 7 && <span className="text-slate-500">-</span>}
          <CodeBadge
            code={segment.code}
            title={`${segment.label} ${segment.code}`}
            summary={segment.summary}
            tone="uwp"
          />
        </span>
      ))}
    </span>
  );
}

function TradeCodeList({ value }) {
  const tokens = getTradeCodeTokens(value);

  if (!tokens.length) {
    return <span className="font-mono text-sm text-slate-600">-</span>;
  }

  return (
    <span className="inline-flex flex-wrap gap-1.5 align-middle">
      {tokens.map((code, index) => {
        const definition = getTradeCodeDefinition(code);
        return (
          <CodeBadge
            key={`${code}-${index}`}
            code={code}
            title={`${code}: ${definition.name}`}
            summary={definition.summary}
            tone="trade"
          />
        );
      })}
    </span>
  );
}

function FieldCodePill({ code }) {
  const definition = fieldCodeDefinitions[code];

  return (
    <LegendPill code={code} name={definition.name} summary={definition.summary} tone="metric" />
  );
}

function CodeLegend({ tradeCodes }) {
  return (
    <section className="mb-4 rounded-lg border border-white/10 bg-bulkhead/80 p-3">
      <div className="mb-3 flex items-center gap-2">
        <BookOpen className="h-4 w-4 text-signal" aria-hidden="true" />
        <div>
          <p className="text-xs uppercase text-slate-400">Code Legend</p>
          <h3 className="text-sm font-semibold text-slate-100">Traveller Quick Reference</h3>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-[1fr_1.45fr_0.85fr]">
        <div className="rounded-md border border-white/10 bg-void/60 p-3">
          <p className="mb-2 text-xs uppercase text-slate-500">
            <FieldHelpLabel label="UWP" />
          </p>
          <UwpCode value="A867A74-C" />
          <p className="mt-2 text-xs text-slate-500">Starport / Size / Atmo / Hydro / Pop / Gov / Law / TL</p>
        </div>

        <div className="rounded-md border border-white/10 bg-void/60 p-3">
          <p className="mb-2 text-xs uppercase text-slate-500">
            <FieldHelpLabel label="Trade Codes" />
          </p>
          <div className="flex max-h-28 flex-wrap gap-1.5 overflow-y-auto pr-1">
            {tradeCodes.map((code) => {
              const definition = getTradeCodeDefinition(code);
              return (
                <LegendPill
                  key={code}
                  code={code}
                  name={definition.name}
                  summary={definition.summary}
                  tone="trade"
                />
              );
            })}
          </div>
        </div>

        <div className="rounded-md border border-white/10 bg-void/60 p-3">
          <p className="mb-2 text-xs uppercase text-slate-500">Campaign</p>
          <div className="flex flex-wrap gap-1.5">
            {["PRI", "FS", "SOC", "AC", "AV"].map((code) => (
              <FieldCodePill key={code} code={code} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function MetricCard({ icon: Icon, label, value, tone = "phosphor" }) {
  const toneClass = tone === "signal" ? "text-signal" : tone === "caution" ? "text-caution" : "text-phosphor";

  return (
    <section className="rounded-lg border border-white/10 bg-bulkhead p-4 shadow-insetGlow">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase text-slate-400">{label}</p>
          <p className={`mt-2 font-mono text-2xl font-semibold ${toneClass}`}>{value}</p>
        </div>
        <div className="grid h-11 w-11 place-items-center rounded-md border border-white/10 bg-void/60">
          <Icon className={`h-5 w-5 ${toneClass}`} aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}

function NumberInput({ label, value, min, max, step = 1, onChange }) {
  return (
    <label className="block">
      <span className="sr-only">{label}</span>
      <input
        className="h-10 w-20 rounded-md border border-slate-700 bg-void px-3 text-center font-mono text-sm text-slate-100 outline-none transition focus:border-phosphor focus:ring-2 focus:ring-phosphor/20"
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function StatusPill({ attitude }) {
  const status = getStatusLabel(attitude);

  return (
    <span className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-void/60 px-3 py-1 text-xs text-slate-100">
      <span className={`h-2.5 w-2.5 rounded-full ${statusStyles[status]}`} aria-hidden="true" />
      {attitude}
    </span>
  );
}

function AttitudeSelect({ world, onChange }) {
  const status = getStatusLabel(world.attitude);

  return (
    <label className="inline-flex items-center gap-2 rounded-md border border-slate-700 bg-void/80 px-2 py-1.5">
      <span className="sr-only">{world.name} attitude</span>
      <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${statusStyles[status]}`} aria-hidden="true" />
      <select
        className="h-8 min-w-32 bg-transparent pr-1 text-sm text-slate-100 outline-none"
        value={world.attitude}
        onChange={(event) => onChange(world.id, "attitude", event.target.value)}
      >
        {attitudeOptions.map((attitude) => (
          <option key={attitude} value={attitude} className="bg-hull text-slate-100">
            {attitude}
          </option>
        ))}
      </select>
    </label>
  );
}

function PriTracker({ pri, subsectors, onChange }) {
  return (
    <section className="rounded-lg border border-white/10 bg-hull p-4 shadow-terminal">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase text-slate-400">Subsector Watch</p>
          <h2 className="mt-1 text-lg font-semibold text-slate-100">PRI Tracker</h2>
        </div>
        <Radar className="h-5 w-5 text-signal" aria-hidden="true" />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {subsectors.map((subsector) => (
          <div key={subsector.name} className="rounded-lg border border-white/10 bg-bulkhead p-3">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-100">{subsector.name}</span>
              <span className="font-mono text-sm text-phosphor">{pri[subsector.name] ?? 1}</span>
            </div>
            <p className="mb-3 text-xs text-slate-500">{subsector.response}</p>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((level) => (
                <button
                  key={level}
                  type="button"
                  className={`h-9 flex-1 rounded-md border font-mono text-sm transition ${
                    (pri[subsector.name] ?? 1) === level
                      ? "border-phosphor bg-phosphor text-void"
                      : "border-slate-700 bg-void text-slate-300 hover:border-signal hover:text-signal"
                  }`}
                  onClick={() => onChange(subsector.name, level)}
                  aria-label={`${subsector.name} PRI ${level}`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function WorldCard({ world, onWorldChange, onWorldSelect }) {
  const status = getStatusLabel(world.attitude);
  const patrons = getPatronNames(world.side_missions);

  return (
    <article className={`rounded-lg border border-white/10 border-l-4 ${statusRowStyles[status]} bg-hull p-4 shadow-terminal`}>
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <button
            type="button"
            className="text-left text-lg font-semibold text-slate-100 underline decoration-signal/30 underline-offset-4 transition hover:text-signal"
            onClick={() => onWorldSelect(world)}
          >
            {world.name}
          </button>
          <p className="mt-1 font-mono text-xs text-slate-400">
            {world.subsector} / {world.hex}
          </p>
        </div>
        <AttitudeSelect world={world} onChange={onWorldChange} />
      </div>

      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="text-xs uppercase text-slate-500">
            <FieldHelpLabel label="UWP" />
          </dt>
          <dd className="mt-1 text-slate-100">
            <UwpCode value={world.uwp} />
          </dd>
        </div>
        <div>
          <dt className="text-xs uppercase text-slate-500">
            <FieldHelpLabel label="FS" />
          </dt>
          <dd className="mt-1 font-mono text-slate-100">{world.fighting_strength}</dd>
        </div>
        <div className="col-span-2">
          <dt className="text-xs uppercase text-slate-500">
            <FieldHelpLabel label="Trade Codes" />
          </dt>
          <dd className="mt-1 text-slate-100">
            <TradeCodeList value={world.trade_codes} />
          </dd>
        </div>
        {world.side_missions.length > 0 && (
          <div className="col-span-2">
            <dt className="text-xs uppercase text-slate-500">Patrons & Missions</dt>
            <dd className="mt-1 space-y-1 text-slate-100">
              <p className="font-mono text-sm text-phosphor">{formatPatrons(patrons)}</p>
              <p className="text-sm text-slate-300">{world.side_missions.map((mission) => mission.title).join("; ")}</p>
            </dd>
          </div>
        )}
        <div>
          <dt className="mb-1 text-xs uppercase text-slate-500">
            <FieldHelpLabel label="SOC" />
          </dt>
          <dd>
            <NumberInput
              label={`${world.name} SOC`}
              min={0}
              max={15}
              value={world.max_soc}
              onChange={(value) => onWorldChange(world.id, "max_soc", clamp(value, 0, 15))}
            />
          </dd>
        </div>
        <div>
          <dt className="mb-1 text-xs uppercase text-slate-500">
            <FieldHelpLabel label="AC" />
          </dt>
          <dd>
            <NumberInput
              label={`${world.name} AC`}
              min={0}
              max={9}
              step={0.1}
              value={world.allegiance_code}
              onChange={(value) => onWorldChange(world.id, "allegiance_code", clampDecimal(value, 0, 9))}
            />
          </dd>
        </div>
        <div className="col-span-2 rounded-md border border-phosphor/20 bg-void/70 p-3">
          <dt className="text-xs uppercase text-slate-500">
            <FieldHelpLabel label="AV" />
          </dt>
          <dd className="mt-1 font-mono text-xl font-semibold text-phosphor">{formatNumber(calculateAv(world))}</dd>
        </div>
      </dl>
    </article>
  );
}

function PatronMissionCell({ missions }) {
  if (!missions.length) {
    return <span className="font-mono text-sm text-slate-600">-</span>;
  }

  const patrons = getPatronNames(missions);

  return (
    <div className="min-w-44 max-w-64">
      <p className="font-mono text-sm font-semibold text-phosphor">{formatMissionCount(missions.length)}</p>
      <p className="mt-1 truncate text-xs text-slate-400">{formatPatrons(patrons)}</p>
    </div>
  );
}

function DetailItem({ label, value }) {
  const isUwp = label === "UWP";
  const isTradeCodes = label === "Trade Codes" || label === "Remarks";

  return (
    <div className="rounded-md border border-white/10 bg-void/60 p-3">
      <dt className="text-xs uppercase text-slate-500">
        <FieldHelpLabel label={label} />
      </dt>
      <dd className="mt-1 break-words text-sm text-slate-100">
        {isUwp ? (
          <UwpCode value={value} />
        ) : isTradeCodes ? (
          <TradeCodeList value={value} />
        ) : (
          <span className="font-mono">{valueOrDash(value)}</span>
        )}
      </dd>
    </div>
  );
}

function NewSideMissionForm({ subsectors, worldNameLookup, onAddMission, onCancel }) {
  const [draft, setDraft] = useState({
    title: "",
    worlds: "",
    patrons: "",
    source_subsector: subsectors[0] ?? "Unassigned",
    objective: "",
  });

  function updateDraft(field, value) {
    setDraft((currentDraft) => ({ ...currentDraft, [field]: value }));
  }

  function submitMission(event) {
    event.preventDefault();

    const title = draft.title.trim();
    const worlds = normalizeWorldNames(draft.worlds, worldNameLookup);
    const objective = draft.objective.trim();

    if (!title || worlds.length === 0 || !objective) {
      return;
    }

    onAddMission({
      id: makeCustomMissionId(title),
      title,
      source_subsector: draft.source_subsector,
      worlds,
      patrons: splitList(draft.patrons),
      objective,
    });

    setDraft({
      title: "",
      worlds: "",
      patrons: "",
      source_subsector: subsectors[0] ?? "Unassigned",
      objective: "",
    });
    onCancel();
  }

  return (
    <form className="mb-4 rounded-md border border-white/10 bg-bulkhead p-4" onSubmit={submitMission}>
      <div className="grid gap-3 lg:grid-cols-[1fr_1fr_0.8fr]">
        <label className="block">
          <span className="text-xs uppercase text-slate-500">Title</span>
          <input
            className="mt-1 h-10 w-full rounded-md border border-slate-700 bg-void px-3 text-sm text-slate-100 outline-none transition focus:border-signal focus:ring-2 focus:ring-signal/15"
            value={draft.title}
            onChange={(event) => updateDraft("title", event.target.value)}
            required
          />
        </label>

        <label className="block">
          <span className="text-xs uppercase text-slate-500">Worlds</span>
          <input
            className="mt-1 h-10 w-full rounded-md border border-slate-700 bg-void px-3 text-sm text-slate-100 outline-none transition focus:border-signal focus:ring-2 focus:ring-signal/15"
            value={draft.worlds}
            onChange={(event) => updateDraft("worlds", event.target.value)}
            placeholder="Acrid, Argona"
            required
          />
        </label>

        <label className="block">
          <span className="text-xs uppercase text-slate-500">Subsector</span>
          <select
            className="mt-1 h-10 w-full rounded-md border border-slate-700 bg-void px-3 text-sm text-slate-100 outline-none transition focus:border-signal focus:ring-2 focus:ring-signal/15"
            value={draft.source_subsector}
            onChange={(event) => updateDraft("source_subsector", event.target.value)}
          >
            {subsectors.map((subsector) => (
              <option key={subsector} value={subsector} className="bg-hull text-slate-100">
                {subsector}
              </option>
            ))}
          </select>
        </label>

        <label className="block lg:col-span-3">
          <span className="text-xs uppercase text-slate-500">Patrons</span>
          <input
            className="mt-1 h-10 w-full rounded-md border border-slate-700 bg-void px-3 text-sm text-slate-100 outline-none transition focus:border-signal focus:ring-2 focus:ring-signal/15"
            value={draft.patrons}
            onChange={(event) => updateDraft("patrons", event.target.value)}
            placeholder="Gera Hollis"
          />
        </label>

        <label className="block lg:col-span-3">
          <span className="text-xs uppercase text-slate-500">Objective</span>
          <textarea
            className="mt-1 min-h-24 w-full resize-y rounded-md border border-slate-700 bg-void px-3 py-2 text-sm leading-6 text-slate-100 outline-none transition focus:border-signal focus:ring-2 focus:ring-signal/15"
            value={draft.objective}
            onChange={(event) => updateDraft("objective", event.target.value)}
            required
          />
        </label>
      </div>

      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <button
          type="button"
          className="inline-flex h-10 items-center justify-center rounded-md border border-slate-700 bg-void px-4 text-sm text-slate-300 transition hover:border-slate-500 hover:text-slate-100"
          onClick={onCancel}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-signal bg-bulkhead px-4 text-sm text-slate-100 transition hover:text-signal"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Mission
        </button>
      </div>
    </form>
  );
}

function SideMissionList({ missions, untrackedMissionIds = new Set(), customMissionIds = new Set(), onDeleteMission }) {
  if (!missions.length) {
    return (
      <div className="rounded-md border border-white/10 bg-void/60 p-4 text-sm text-slate-400">
        No side missions logged.
      </div>
    );
  }

  return (
    <ul className="divide-y divide-white/10">
      {missions.map((mission) => {
        const untracked = untrackedMissionIds.has(mission.id);
        const custom = customMissionIds.has(mission.id);

        return (
          <li key={mission.id} className="py-3 first:pt-0 last:pb-0">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h4 className="text-sm font-semibold text-slate-100">{mission.title}</h4>
                <p className="mt-1 font-mono text-xs text-slate-500">
                  {mission.worlds.join(", ")} / {mission.source_subsector}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-xs uppercase text-slate-500">Patron</p>
                <p className="mt-1 text-sm text-phosphor">{formatPatrons(mission.patrons)}</p>
              </div>
            </div>
            <p className="mt-2 text-sm leading-6 text-slate-300">{mission.objective}</p>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2 font-mono text-xs">
                {untracked && <span className="text-caution">World not in tracked grid</span>}
                {custom && <span className="text-signal">Custom</span>}
              </div>
              {custom && (
                <button
                  type="button"
                  className="inline-flex h-8 items-center justify-center gap-2 rounded-md border border-slate-700 bg-void px-3 text-xs text-slate-300 transition hover:border-threat hover:text-threat"
                  onClick={() => onDeleteMission(mission.id)}
                  aria-label={`Delete ${mission.title}`}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Delete
                </button>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function SideMissionDirectory({
  missions,
  untrackedMissions,
  customMissionIds,
  missionSubsectors,
  worldNameLookup,
  onAddMission,
  onDeleteMission,
}) {
  const [isAddingMission, setIsAddingMission] = useState(false);
  const untrackedMissionIds = new Set(untrackedMissions.map((mission) => mission.id));

  return (
    <section className="rounded-lg border border-white/10 bg-hull p-4 shadow-terminal">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <BookOpen className="h-5 w-5 text-signal" aria-hidden="true" />
          <div>
            <p className="text-xs uppercase text-slate-400">Patron File</p>
            <h2 className="text-lg font-semibold text-slate-100">Side Missions & Patrons</h2>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="flex gap-2 font-mono text-xs text-slate-400">
            <span className="rounded-md border border-white/10 bg-void/70 px-2 py-1">{formatMissionCount(missions.length)}</span>
            <span className="rounded-md border border-caution/30 bg-caution/10 px-2 py-1 text-caution">
              {untrackedMissions.length} untracked
            </span>
          </div>
          <button
            type="button"
            className="inline-flex h-8 items-center justify-center gap-2 rounded-md border border-signal bg-bulkhead px-3 text-xs text-slate-100 transition hover:text-signal"
            onClick={() => setIsAddingMission((currentValue) => !currentValue)}
            aria-expanded={isAddingMission}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            New Mission
          </button>
        </div>
      </div>

      {isAddingMission && (
        <NewSideMissionForm
          subsectors={missionSubsectors}
          worldNameLookup={worldNameLookup}
          onAddMission={onAddMission}
          onCancel={() => setIsAddingMission(false)}
        />
      )}

      <div className="internal-scroll max-h-96 overflow-auto rounded-md border border-white/10 bg-void/50 p-4">
        <SideMissionList
          missions={missions}
          untrackedMissionIds={untrackedMissionIds}
          customMissionIds={customMissionIds}
          onDeleteMission={onDeleteMission}
        />
      </div>
    </section>
  );
}

function NewSubsectorForm({ subsectors, onAddSubsector, onCancel }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  function submitSubsector(event) {
    event.preventDefault();
    const nextName = name.trim();
    const duplicate = subsectors.some((subsector) => subsector.toLowerCase() === nextName.toLowerCase());

    if (!nextName) {
      setError("Name is required.");
      return;
    }

    if (duplicate) {
      setError("Subsector already exists.");
      return;
    }

    onAddSubsector(nextName);
    setName("");
    setError("");
    onCancel();
  }

  return (
    <form className="mb-4 rounded-md border border-white/10 bg-bulkhead p-4" onSubmit={submitSubsector}>
      <div className="flex flex-col gap-3 md:flex-row md:items-end">
        <label className="block md:flex-1">
          <span className="text-xs uppercase text-slate-500">Subsector Name</span>
          <input
            className="mt-1 h-10 w-full rounded-md border border-slate-700 bg-void px-3 text-sm text-slate-100 outline-none transition focus:border-signal focus:ring-2 focus:ring-signal/15"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setError("");
            }}
            required
          />
        </label>

        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            className="inline-flex h-10 items-center justify-center rounded-md border border-slate-700 bg-void px-4 text-sm text-slate-300 transition hover:border-slate-500 hover:text-slate-100"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-signal bg-void px-4 text-sm text-slate-100 transition hover:text-signal"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Subsector
          </button>
        </div>
      </div>

      {error && <p className="mt-3 text-sm text-caution">{error}</p>}
    </form>
  );
}

function NewWorldForm({ subsectors, worlds, defaultSubsector, onAddWorld, onCancel }) {
  const initialSubsector =
    defaultSubsector && subsectors.includes(defaultSubsector) ? defaultSubsector : subsectors[0] ?? "";
  const [draft, setDraft] = useState({
    name: "",
    subsector: initialSubsector,
    hex: "",
    attitude: "Neutral",
    uwp: "",
    trade_codes: "",
    fighting_strength: 0,
    max_soc: 0,
    allegiance_code: 0,
  });
  const [error, setError] = useState("");

  function updateDraft(field, value) {
    setDraft((currentDraft) => ({ ...currentDraft, [field]: value }));
    setError("");
  }

  function submitWorld(event) {
    event.preventDefault();

    const nextWorld = {
      name: draft.name.trim(),
      subsector: draft.subsector.trim(),
      hex: draft.hex.trim() || "0000",
      attitude: draft.attitude,
      uwp: draft.uwp.trim() || "X000000-0",
      trade_codes: draft.trade_codes.trim() || "(None)",
      fighting_strength: clamp(draft.fighting_strength, 0, 99),
      max_soc: clamp(draft.max_soc, 0, 15),
      allegiance_code: clampDecimal(draft.allegiance_code, 0, 9),
    };

    const duplicate = worlds.some(
      (world) =>
        world.name.toLowerCase() === nextWorld.name.toLowerCase() &&
        world.subsector.toLowerCase() === nextWorld.subsector.toLowerCase() &&
        world.hex.toLowerCase() === nextWorld.hex.toLowerCase()
    );

    if (!nextWorld.name || !nextWorld.subsector) {
      setError("Name and subsector are required.");
      return;
    }

    if (duplicate) {
      setError("World already exists in that subsector and hex.");
      return;
    }

    onAddWorld(nextWorld);
    setDraft({
      name: "",
      subsector: initialSubsector,
      hex: "",
      attitude: "Neutral",
      uwp: "",
      trade_codes: "",
      fighting_strength: 0,
      max_soc: 0,
      allegiance_code: 0,
    });
    setError("");
    onCancel();
  }

  return (
    <form className="mb-4 rounded-md border border-white/10 bg-bulkhead p-4" onSubmit={submitWorld}>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[1fr_0.9fr_0.55fr_0.8fr]">
        <label className="block">
          <span className="text-xs uppercase text-slate-500">World Name</span>
          <input
            className="mt-1 h-10 w-full rounded-md border border-slate-700 bg-void px-3 text-sm text-slate-100 outline-none transition focus:border-signal focus:ring-2 focus:ring-signal/15"
            value={draft.name}
            onChange={(event) => updateDraft("name", event.target.value)}
            required
          />
        </label>

        <label className="block">
          <span className="text-xs uppercase text-slate-500">Subsector</span>
          <select
            className="mt-1 h-10 w-full rounded-md border border-slate-700 bg-void px-3 text-sm text-slate-100 outline-none transition focus:border-signal focus:ring-2 focus:ring-signal/15"
            value={draft.subsector}
            onChange={(event) => updateDraft("subsector", event.target.value)}
            required
          >
            {subsectors.map((subsector) => (
              <option key={subsector} value={subsector} className="bg-hull text-slate-100">
                {subsector}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-xs uppercase text-slate-500">Hex</span>
          <input
            className="mt-1 h-10 w-full rounded-md border border-slate-700 bg-void px-3 font-mono text-sm text-slate-100 outline-none transition focus:border-signal focus:ring-2 focus:ring-signal/15"
            value={draft.hex}
            onChange={(event) => updateDraft("hex", event.target.value)}
            maxLength={4}
            placeholder="0101"
          />
        </label>

        <label className="block">
          <span className="text-xs uppercase text-slate-500">Attitude</span>
          <select
            className="mt-1 h-10 w-full rounded-md border border-slate-700 bg-void px-3 text-sm text-slate-100 outline-none transition focus:border-signal focus:ring-2 focus:ring-signal/15"
            value={draft.attitude}
            onChange={(event) => updateDraft("attitude", event.target.value)}
          >
            {attitudeOptions.map((attitude) => (
              <option key={attitude} value={attitude} className="bg-hull text-slate-100">
                {attitude}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-xs uppercase text-slate-500">UWP</span>
          <input
            className="mt-1 h-10 w-full rounded-md border border-slate-700 bg-void px-3 font-mono text-sm text-slate-100 outline-none transition focus:border-signal focus:ring-2 focus:ring-signal/15"
            value={draft.uwp}
            onChange={(event) => updateDraft("uwp", event.target.value)}
            placeholder="X000000-0"
          />
        </label>

        <label className="block">
          <span className="text-xs uppercase text-slate-500">Trade Codes</span>
          <input
            className="mt-1 h-10 w-full rounded-md border border-slate-700 bg-void px-3 font-mono text-sm text-slate-100 outline-none transition focus:border-signal focus:ring-2 focus:ring-signal/15"
            value={draft.trade_codes}
            onChange={(event) => updateDraft("trade_codes", event.target.value)}
            placeholder="(None)"
          />
        </label>

        <label className="block">
          <span className="text-xs uppercase text-slate-500">FS</span>
          <input
            className="mt-1 h-10 w-full rounded-md border border-slate-700 bg-void px-3 text-sm text-slate-100 outline-none transition focus:border-signal focus:ring-2 focus:ring-signal/15"
            type="number"
            min={0}
            max={99}
            value={draft.fighting_strength}
            onChange={(event) => updateDraft("fighting_strength", event.target.value)}
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="text-xs uppercase text-slate-500">SOC</span>
            <input
              className="mt-1 h-10 w-full rounded-md border border-slate-700 bg-void px-3 text-sm text-slate-100 outline-none transition focus:border-signal focus:ring-2 focus:ring-signal/15"
              type="number"
              min={0}
              max={15}
              value={draft.max_soc}
              onChange={(event) => updateDraft("max_soc", event.target.value)}
            />
          </label>

          <label className="block">
            <span className="text-xs uppercase text-slate-500">AC</span>
            <input
              className="mt-1 h-10 w-full rounded-md border border-slate-700 bg-void px-3 text-sm text-slate-100 outline-none transition focus:border-signal focus:ring-2 focus:ring-signal/15"
              type="number"
              min={0}
              max={9}
              step={0.1}
              value={draft.allegiance_code}
              onChange={(event) => updateDraft("allegiance_code", event.target.value)}
            />
          </label>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        {error ? <p className="text-sm text-caution">{error}</p> : <span />}
        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            className="inline-flex h-10 items-center justify-center rounded-md border border-slate-700 bg-void px-4 text-sm text-slate-300 transition hover:border-slate-500 hover:text-slate-100"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-signal bg-void px-4 text-sm text-slate-100 transition hover:text-signal"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add World
          </button>
        </div>
      </div>
    </form>
  );
}

function WikiPageData({ wikiDetails, wikiLoading, wikiError }) {
  return (
    <section className="rounded-lg border border-white/10 bg-bulkhead/80 p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase text-slate-400">Traveller Wiki Data</p>
          <h3 className="text-base font-semibold text-slate-100">{wikiDetails?.title ?? "Library page"}</h3>
        </div>
        {wikiLoading && <LoaderCircle className="h-5 w-5 animate-spin text-phosphor" aria-hidden="true" />}
      </div>

      {wikiError && (
        <div className="mb-3 rounded-md border border-caution/30 bg-caution/10 p-3 text-sm text-caution">
          {wikiError}
        </div>
      )}

      {!wikiLoading && wikiDetails && (
        <div className="space-y-3">
          {!wikiError && wikiDetails.html ? (
            <div
              className="traveller-wiki-content internal-scroll max-h-[34rem] overflow-auto rounded-md border border-white/10 bg-void/60 p-4"
              dangerouslySetInnerHTML={{ __html: wikiDetails.html }}
            />
          ) : !wikiError ? (
            <p className="whitespace-pre-line rounded-md border border-white/10 bg-void/60 p-4 text-sm leading-6 text-slate-300">
              {wikiDetails.extract || "Traveller Wiki has a page for this world, but no page data is available."}
            </p>
          ) : wikiDetails.extract ? (
            <p className="rounded-md border border-white/10 bg-void/60 p-4 text-sm leading-6 text-slate-300">
              {wikiDetails.extract}
            </p>
          ) : null}

          {wikiDetails.searchUrl && (
            <a
              className="mr-4 inline-flex items-center gap-2 text-sm text-signal underline decoration-signal/40 underline-offset-4 transition hover:text-phosphor"
              href={wikiDetails.searchUrl}
              target="_blank"
              rel="noreferrer"
            >
              Search Traveller Wiki
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          )}

          <a
            className="inline-flex items-center gap-2 text-sm text-phosphor underline decoration-phosphor/40 underline-offset-4 transition hover:text-signal"
            href={wikiDetails.url}
            target="_blank"
            rel="noreferrer"
          >
            Read full wiki entry
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      )}

      {wikiLoading && (
        <div className="rounded-md border border-white/10 bg-void/60 p-4 text-sm text-slate-400">
          Querying Traveller Wiki...
        </div>
      )}
    </section>
  );
}

function TravellerMapPanel({
  world,
  details,
  isLoading,
  error,
  wikiDetails,
  wikiLoading,
  wikiError,
  onWorldChange,
  onClose,
}) {
  if (!world) {
    return null;
  }

  const travellerHex = getTravellerHex(world);
  const mapPageUrl = getTravellerMapPageUrl(world);
  const mapImageUrl = getTravellerMapImageUrl(world);
  const fields = details
    ? [
        ["Traveller Hex", details.Hex],
        ["UWP", details.UWP],
        ["Remarks", details.Remarks],
        ["Bases", details.Bases],
        ["Zone", details.Zone],
        ["PBG", details.PBG],
        ["Allegiance", details.Allegiance],
        ["Stellar", details.Stellar],
        ["Importance", details.Ix],
        ["Economics", details.Ex],
        ["Culture", details.Cx],
        ["Nobility", details.Nobility],
        ["Worlds", details.Worlds],
      ]
    : [];

  return (
    <div className="fixed inset-0 z-50 flex items-end bg-black/70 p-3 backdrop-blur-sm md:items-center md:justify-center">
      <section className="max-h-[92vh] w-full max-w-6xl overflow-hidden rounded-lg border border-white/10 bg-hull shadow-terminal">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 bg-bulkhead p-4">
          <div>
            <p className="text-xs uppercase text-slate-400">Traveller Map uplink</p>
            <h2 className="mt-1 text-2xl font-semibold text-white">{world.name}</h2>
            <p className="mt-1 font-mono text-xs text-slate-400">
              Campaign hex {world.hex} / Traveller Map {TRAVELLER_MAP_SECTOR} {travellerHex}
            </p>
          </div>
          <button
            type="button"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-md border border-slate-700 bg-void text-slate-300 transition hover:border-threat hover:text-threat"
            onClick={onClose}
            aria-label="Close Traveller Map details"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="internal-scroll grid max-h-[calc(92vh-90px)] gap-4 overflow-auto p-4 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-4">
            <div className="rounded-lg border border-white/10 bg-void/60 p-3">
              <img
                className="h-72 w-full rounded-md border border-white/10 bg-black object-contain sm:h-80"
                src={mapImageUrl}
                alt={`${world.name} jump map from Traveller Map`}
              />
            </div>

            <WikiPageData wikiDetails={wikiDetails} wikiLoading={wikiLoading} wikiError={wikiError} />

            <div className="flex flex-wrap gap-3">
              <a
                className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-slate-600 bg-bulkhead px-4 text-sm text-slate-200 transition hover:border-signal hover:text-signal"
                href={mapPageUrl}
                target="_blank"
                rel="noreferrer"
              >
                <MapIcon className="h-4 w-4" aria-hidden="true" />
                Open Traveller Map
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>

              {wikiDetails?.url && (
                <a
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-slate-600 bg-bulkhead px-4 text-sm text-slate-200 transition hover:border-phosphor hover:text-phosphor"
                  href={wikiDetails.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  Open Traveller Wiki
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <section className="rounded-lg border border-white/10 bg-bulkhead/80 p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs uppercase text-slate-400">Campaign Record</p>
                  <h3 className="text-base font-semibold text-slate-100">{world.subsector}</h3>
                </div>
                <AttitudeSelect world={world} onChange={onWorldChange} />
              </div>
              <dl className="grid grid-cols-2 gap-3">
                <DetailItem label="UWP" value={world.uwp} />
                <DetailItem label="Trade Codes" value={world.trade_codes} />
                <DetailItem label="FS" value={world.fighting_strength} />
                <DetailItem label="AV" value={formatNumber(calculateAv(world))} />
              </dl>
            </section>

            <section className="rounded-lg border border-white/10 bg-bulkhead/80 p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs uppercase text-slate-400">Patron File</p>
                  <h3 className="text-base font-semibold text-slate-100">Side Missions</h3>
                </div>
                <span className="font-mono text-xs text-phosphor">
                  {formatMissionCount(world.side_missions.length)}
                </span>
              </div>

              <SideMissionList missions={world.side_missions} />
            </section>

            <section className="rounded-lg border border-white/10 bg-bulkhead/80 p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs uppercase text-slate-400">Traveller Map Data</p>
                  <h3 className="text-base font-semibold text-slate-100">Jump-0 world record</h3>
                </div>
                {isLoading && <LoaderCircle className="h-5 w-5 animate-spin text-phosphor" aria-hidden="true" />}
              </div>

              {error && (
                <div className="mb-3 rounded-md border border-caution/30 bg-caution/10 p-3 text-sm text-caution">
                  {error}
                </div>
              )}

              {!isLoading && !error && details && (
                <dl className="grid gap-3 sm:grid-cols-2">
                  {fields.map(([label, value]) => (
                    <DetailItem key={label} label={label} value={value} />
                  ))}
                </dl>
              )}

              {isLoading && (
                <div className="rounded-md border border-white/10 bg-void/60 p-4 text-sm text-slate-400">
                  Contacting Traveller Map...
                </div>
              )}
            </section>

          </div>
        </div>
      </section>
    </div>
  );
}

function App() {
  const [customSideMissions, setCustomSideMissions] = useState(() =>
    normalizeCustomSideMissions(safeReadStorage(CUSTOM_SIDE_MISSION_STORAGE_KEY, []))
  );
  const [customSubsectors, setCustomSubsectors] = useState(() =>
    normalizeCustomSubsectors(safeReadStorage(CUSTOM_SUBSECTORS_STORAGE_KEY, []))
  );
  const [customWorlds, setCustomWorlds] = useState(() =>
    normalizeCustomWorlds(safeReadStorage(CUSTOM_WORLDS_STORAGE_KEY, []))
  );
  const allSideMissions = useMemo(() => [...sideMissions, ...customSideMissions], [customSideMissions]);
  const [worlds, setWorlds] = useState(() => loadWorlds(allSideMissions, customWorlds));
  const [pri, setPri] = useState(() => safeReadStorage(PRI_STORAGE_KEY, initialPri));
  const [query, setQuery] = useState("");
  const [activeSubsector, setActiveSubsector] = useState("All");
  const [activeWorldForm, setActiveWorldForm] = useState(null);
  const [selectedWorld, setSelectedWorld] = useState(null);
  const [travellerDetails, setTravellerDetails] = useState(null);
  const [travellerLoading, setTravellerLoading] = useState(false);
  const [travellerError, setTravellerError] = useState("");
  const [wikiDetails, setWikiDetails] = useState(null);
  const [wikiLoading, setWikiLoading] = useState(false);
  const [wikiError, setWikiError] = useState("");
  const missionDirectory = useMemo(
    () =>
      [...allSideMissions].sort((left, right) => {
        const worldSort = left.worlds.join(", ").localeCompare(right.worlds.join(", "));
        return worldSort || left.title.localeCompare(right.title);
      }),
    [allSideMissions]
  );
  const knownPatronCount = useMemo(() => getPatronNames(allSideMissions).length, [allSideMissions]);
  const customMissionIds = useMemo(
    () => new Set(customSideMissions.map((mission) => mission.id)),
    [customSideMissions]
  );
  const worldNameLookup = useMemo(() => makeWorldNameLookup(worlds), [worlds]);
  const allWorldSubsectors = useMemo(
    () => uniqueSortedNames([...worldSubsectors, ...customSubsectors, ...worlds.map((world) => world.subsector)]),
    [customSubsectors, worlds]
  );
  const tradeCodesInUse = useMemo(() => getTradeCodesFromWorlds(worlds), [worlds]);
  const priTrackerSubsectors = useMemo(() => {
    const customPriSubsectors = customSubsectors.map((subsector) => ({
      name: subsector,
      pri: 1,
      infamy: 0,
      response: "System Patrols",
    }));
    const seenNames = new Set();
    return [...priSubsectors, ...customPriSubsectors].filter((subsector) => {
      const key = subsector.name.toLowerCase();
      if (seenNames.has(key)) {
        return false;
      }
      seenNames.add(key);
      return true;
    });
  }, [customSubsectors]);
  const untrackedMissions = useMemo(() => getUntrackedMissions(allSideMissions, worlds), [allSideMissions, worlds]);
  const missionSubsectors = useMemo(
    () =>
      uniqueSortedNames([...allWorldSubsectors, ...priSubsectors.map((subsector) => subsector.name), "Tobia"]),
    [allWorldSubsectors]
  );

  useEffect(() => {
    const overrides = worlds.reduce((accumulator, world) => {
      const seed = seedWorlds.find((item) => item.id === world.id);
      if (
        seed &&
        (seed.max_soc !== world.max_soc ||
          seed.allegiance_code !== world.allegiance_code ||
          seed.attitude !== world.attitude)
      ) {
        accumulator[world.id] = {
          max_soc: world.max_soc,
          allegiance_code: world.allegiance_code,
          attitude: world.attitude,
        };
      }
      return accumulator;
    }, {});

    window.localStorage.setItem(WORLD_STORAGE_KEY, JSON.stringify(overrides));
  }, [worlds]);

  useEffect(() => {
    window.localStorage.setItem(CUSTOM_SIDE_MISSION_STORAGE_KEY, JSON.stringify(customSideMissions));
  }, [customSideMissions]);

  useEffect(() => {
    window.localStorage.setItem(CUSTOM_SUBSECTORS_STORAGE_KEY, JSON.stringify(customSubsectors));
  }, [customSubsectors]);

  useEffect(() => {
    window.localStorage.setItem(CUSTOM_WORLDS_STORAGE_KEY, JSON.stringify(customWorlds.map(serializeWorld)));
  }, [customWorlds]);

  useEffect(() => {
    setWorlds((currentWorlds) => hydrateWorldMissions(currentWorlds, allSideMissions));
    setSelectedWorld((currentWorld) =>
      currentWorld ? { ...currentWorld, side_missions: getWorldSideMissions(currentWorld.name, allSideMissions) } : currentWorld
    );
  }, [allSideMissions]);

  useEffect(() => {
    if (activeSubsector !== "All" && !allWorldSubsectors.includes(activeSubsector)) {
      setActiveSubsector("All");
    }
  }, [activeSubsector, allWorldSubsectors]);

  useEffect(() => {
    setPri((currentPri) => {
      let changed = false;
      const nextPri = { ...currentPri };

      priTrackerSubsectors.forEach((subsector) => {
        if (nextPri[subsector.name] === undefined) {
          nextPri[subsector.name] = subsector.pri ?? 1;
          changed = true;
        }
      });

      return changed ? nextPri : currentPri;
    });
  }, [priTrackerSubsectors]);

  useEffect(() => {
    window.localStorage.setItem(PRI_STORAGE_KEY, JSON.stringify(pri));
  }, [pri]);

  useEffect(() => {
    const worldForFetch = selectedWorld;
    if (!worldForFetch) {
      return undefined;
    }

    const controller = new AbortController();
    setTravellerDetails(null);
    setTravellerError("");
    setTravellerLoading(true);

    async function fetchTravellerMapDetails() {
      try {
        const response = await fetch(getTravellerMapApiUrl(worldForFetch), {
          signal: controller.signal,
          headers: {
            Accept: "application/json",
          },
        });

        if (!response.ok) {
          throw new Error(`Traveller Map returned ${response.status}`);
        }

        const payload = await response.json();
        const record = Array.isArray(payload)
          ? payload[0]
          : payload.Worlds?.[0] ?? payload.worlds?.[0] ?? payload.World?.[0] ?? null;

        if (!record) {
          throw new Error("No Traveller Map world record was found for this hex.");
        }

        setTravellerDetails(record);
      } catch (fetchError) {
        if (fetchError.name !== "AbortError") {
          setTravellerError(`${fetchError.message}. Use the Traveller Map link for the live page.`);
        }
      } finally {
        if (!controller.signal.aborted) {
          setTravellerLoading(false);
        }
      }
    }

    fetchTravellerMapDetails();

    return () => controller.abort();
  }, [selectedWorld?.id]);

  useEffect(() => {
    const worldForFetch = selectedWorld;
    if (!worldForFetch) {
      return undefined;
    }

    const controller = new AbortController();
    setWikiDetails(null);
    setWikiError("");
    setWikiLoading(true);

    async function fetchWiki() {
      try {
        const wikiPage = await fetchTravellerWikiDetails(worldForFetch, controller.signal);
        if (!wikiPage) {
          setWikiDetails({
            title: "Wiki lookup unavailable",
            extract: "Traveller Wiki did not return page data for this world.",
            html: "",
            url: getTravellerWikiUrl(getTravellerWikiCandidateTitles(worldForFetch)[0]),
            searchUrl: getTravellerWikiSearchUrl(worldForFetch),
          });
          setWikiError("Traveller Wiki did not return page data. Use one of the links below to open or search the wiki directly.");
          return;
        }

        setWikiDetails(wikiPage);
      } catch (fetchError) {
        if (!isAbortError(fetchError)) {
          setWikiDetails({
            title: "Wiki lookup unavailable",
            extract: "Traveller Wiki API is temporarily unavailable.",
            html: "",
            url: getTravellerWikiUrl(getTravellerWikiCandidateTitles(worldForFetch)[0]),
            searchUrl: getTravellerWikiSearchUrl(worldForFetch),
          });
          setWikiError("Traveller Wiki API is temporarily unavailable. Use one of the links below to open or search the wiki directly.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setWikiLoading(false);
        }
      }
    }

    fetchWiki();

    return () => controller.abort();
  }, [selectedWorld?.id]);

  const totals = useMemo(() => {
    return worlds.reduce(
      (accumulator, world) => ({
        av: accumulator.av + calculateAv(world),
        fs: accumulator.fs + world.fighting_strength,
      }),
      { av: 0, fs: 0 }
    );
  }, [worlds]);

  const filteredWorlds = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return worlds.filter((world) => {
      const matchesSubsector = activeSubsector === "All" || world.subsector === activeSubsector;
      const searchable =
        `${world.name} ${world.subsector} ${world.hex} ${world.attitude} ${world.uwp} ${world.trade_codes} ${getMissionSearchText(
          world.side_missions
        )}`.toLowerCase();
      return matchesSubsector && (!normalizedQuery || searchable.includes(normalizedQuery));
    });
  }, [activeSubsector, query, worlds]);

  function updateWorld(id, field, value) {
    setWorlds((currentWorlds) =>
      currentWorlds.map((world) => (world.id === id ? { ...world, [field]: value } : world))
    );
    setCustomWorlds((currentWorlds) =>
      currentWorlds.map((world) => (world.id === id ? { ...world, [field]: value } : world))
    );
    setSelectedWorld((currentWorld) => (currentWorld?.id === id ? { ...currentWorld, [field]: value } : currentWorld));
  }

  function updatePri(subsector, value) {
    setPri((currentPri) => ({ ...currentPri, [subsector]: value }));
  }

  function addSubsector(name) {
    setCustomSubsectors((currentSubsectors) => uniqueSortedNames([...currentSubsectors, name]));
    setPri((currentPri) => ({ ...currentPri, [name]: currentPri[name] ?? 1 }));
    setActiveSubsector(name);
  }

  function addWorld(worldDraft) {
    const world = {
      ...worldDraft,
      id: makeCustomWorldId(worldDraft, new Set(worlds.map((currentWorld) => currentWorld.id))),
    };
    const hydratedWorld = {
      ...world,
      side_missions: getWorldSideMissions(world.name, allSideMissions),
    };

    setCustomWorlds((currentWorlds) => [...currentWorlds, serializeWorld(world)]);
    setWorlds((currentWorlds) => [...currentWorlds, hydratedWorld]);
    setActiveSubsector(world.subsector);
    setQuery("");
  }

  function addSideMission(mission) {
    setCustomSideMissions((currentMissions) => [...currentMissions, mission]);
  }

  function deleteSideMission(id) {
    setCustomSideMissions((currentMissions) => currentMissions.filter((mission) => mission.id !== id));
  }

  function resetLocalEdits() {
    setCustomWorlds([]);
    setCustomSubsectors([]);
    setWorlds(loadWorlds(sideMissions, []));
    setPri(initialPri);
    setCustomSideMissions([]);
    setActiveSubsector("All");
    setActiveWorldForm(null);
    setQuery("");
  }

  return (
    <main className="h-screen overflow-hidden bg-void text-slate-100">
      <div className="app-scroll mx-auto flex h-full w-full max-w-none flex-col gap-4 overflow-y-auto px-3 py-4 sm:px-4 2xl:px-6">
        <header className="rounded-lg border border-white/10 bg-hull p-4 shadow-terminal">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-md border border-white/10 bg-bulkhead px-3 py-1 text-xs text-slate-300">
                <Crown className="h-3.5 w-3.5 text-caution" aria-hidden="true" />
                Regency Operations
              </div>
              <h1 className="text-2xl font-semibold text-white sm:text-3xl">The Drinaxian Regency Dashboard</h1>
            </div>

            <button
              type="button"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-slate-700 bg-void px-4 text-sm text-slate-200 transition hover:border-threat hover:text-threat"
              onClick={resetLocalEdits}
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Reset
            </button>
          </div>

          <section className="mt-5">
            <div className="mb-3 flex items-center gap-2 text-sm uppercase text-slate-400">
              <Crown className="h-4 w-4 text-caution" aria-hidden="true" />
              Regency Metrics
            </div>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
              <MetricCard icon={Database} label="Total Asset Value" value={formatNumber(totals.av)} />
              <MetricCard icon={Swords} label="Total Fighting Strength" value={formatNumber(totals.fs)} tone="signal" />
              <MetricCard icon={Users} label="Tracked Worlds" value={formatNumber(worlds.length)} tone="caution" />
              <MetricCard icon={BookOpen} label="Known Patrons" value={formatNumber(knownPatronCount)} tone="signal" />
            </div>
          </section>
        </header>

        <PriTracker pri={pri} subsectors={priTrackerSubsectors} onChange={updatePri} />

        <SideMissionDirectory
          missions={missionDirectory}
          untrackedMissions={untrackedMissions}
          customMissionIds={customMissionIds}
          missionSubsectors={missionSubsectors}
          worldNameLookup={worldNameLookup}
          onAddMission={addSideMission}
          onDeleteMission={deleteSideMission}
        />

        <section className="rounded-lg border border-white/10 bg-hull p-3 shadow-terminal sm:p-4">
          <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex items-center gap-3">
              <Shield className="h-5 w-5 text-phosphor" aria-hidden="true" />
              <div>
                <p className="text-xs uppercase text-slate-400">World Database</p>
                <h2 className="text-lg font-semibold text-slate-100">Political Status Grid</h2>
              </div>
            </div>

            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className={`inline-flex h-10 items-center justify-center gap-2 rounded-md border px-3 text-sm transition ${
                    activeWorldForm === "world"
                      ? "border-signal bg-bulkhead text-slate-100"
                      : "border-slate-700 bg-void text-slate-300 hover:border-signal hover:text-signal"
                  }`}
                  onClick={() => setActiveWorldForm((currentForm) => (currentForm === "world" ? null : "world"))}
                  aria-expanded={activeWorldForm === "world"}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  New World
                </button>
                <button
                  type="button"
                  className={`inline-flex h-10 items-center justify-center gap-2 rounded-md border px-3 text-sm transition ${
                    activeWorldForm === "subsector"
                      ? "border-signal bg-bulkhead text-slate-100"
                      : "border-slate-700 bg-void text-slate-300 hover:border-signal hover:text-signal"
                  }`}
                  onClick={() => setActiveWorldForm((currentForm) => (currentForm === "subsector" ? null : "subsector"))}
                  aria-expanded={activeWorldForm === "subsector"}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  New Subsector
                </button>
              </div>

              <div className="relative md:w-80">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
                <input
                  className="h-10 w-full rounded-md border border-slate-700 bg-void pl-10 pr-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-signal focus:ring-2 focus:ring-signal/15"
                  type="search"
                  placeholder="Search worlds"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {["All", ...allWorldSubsectors].map((subsector) => (
                  <button
                    key={subsector}
                    type="button"
                    className={`h-10 rounded-md border px-3 text-sm transition ${
                      activeSubsector === subsector
                        ? "border-signal bg-bulkhead text-slate-100"
                        : "border-slate-700 bg-void text-slate-300 hover:border-signal hover:text-signal"
                    }`}
                    onClick={() => setActiveSubsector(subsector)}
                  >
                    {subsector}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <CodeLegend tradeCodes={tradeCodesInUse} />

          {activeWorldForm === "subsector" && (
            <NewSubsectorForm
              subsectors={allWorldSubsectors}
              onAddSubsector={addSubsector}
              onCancel={() => setActiveWorldForm(null)}
            />
          )}

          {activeWorldForm === "world" && (
            <NewWorldForm
              subsectors={allWorldSubsectors}
              worlds={worlds}
              defaultSubsector={activeSubsector}
              onAddWorld={addWorld}
              onCancel={() => setActiveWorldForm(null)}
            />
          )}

          <div className="hidden overflow-hidden rounded-lg border border-white/10 md:block">
            <div className="internal-scroll max-h-[650px] overflow-auto">
              <table className="w-full min-w-[1360px] border-collapse">
                <thead className="sticky top-0 z-10 bg-bulkhead text-left text-xs uppercase text-slate-300">
                  <tr>
                    <th className="px-4 py-3 font-medium">World Name</th>
                    <th className="px-4 py-3 font-medium">Subsector</th>
                    <th className="px-4 py-3 font-medium">Hex</th>
                    <th className="px-4 py-3 font-medium">Attitude</th>
                    <th className="w-32 px-4 py-3 font-medium">
                      <FieldHelpLabel label="UWP" />
                    </th>
                    <th className="px-4 py-3 font-medium">
                      <FieldHelpLabel label="Trade Codes" />
                    </th>
                    <th className="px-4 py-3 font-medium">Patrons</th>
                    <th className="px-4 py-3 font-medium">
                      <FieldHelpLabel label="FS" />
                    </th>
                    <th className="px-4 py-3 font-medium">
                      <FieldHelpLabel label="SOC" />
                    </th>
                    <th className="px-4 py-3 font-medium">
                      <FieldHelpLabel label="AC" />
                    </th>
                    <th className="px-4 py-3 text-right font-medium">
                      <FieldHelpLabel label="AV" />
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {filteredWorlds.map((world) => {
                    const status = getStatusLabel(world.attitude);
                    return (
                      <tr
                        key={world.id}
                        className={`border-l-4 ${statusRowStyles[status]} bg-hull transition hover:bg-plate/70`}
                      >
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            className="text-left font-semibold text-slate-100 underline decoration-signal/30 underline-offset-4 transition hover:text-signal"
                            onClick={() => setSelectedWorld(world)}
                          >
                            {world.name}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-300">{world.subsector}</td>
                        <td className="px-4 py-3 font-mono text-sm text-slate-300">{world.hex}</td>
                        <td className="px-4 py-3">
                          <AttitudeSelect world={world} onChange={updateWorld} />
                        </td>
                        <td className="w-32 whitespace-nowrap px-4 py-3 text-sm text-slate-300">
                          <UwpCode value={world.uwp} compact />
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-400">
                          <TradeCodeList value={world.trade_codes} />
                        </td>
                        <td className="px-4 py-3">
                          <PatronMissionCell missions={world.side_missions} />
                        </td>
                        <td className="px-4 py-3 font-mono text-sm text-slate-100">{world.fighting_strength}</td>
                        <td className="px-4 py-3">
                          <NumberInput
                            label={`${world.name} SOC`}
                            min={0}
                            max={15}
                            value={world.max_soc}
                            onChange={(value) => updateWorld(world.id, "max_soc", clamp(value, 0, 15))}
                          />
                        </td>
                        <td className="px-4 py-3">
                          <NumberInput
                            label={`${world.name} AC`}
                            min={0}
                            max={9}
                            step={0.1}
                            value={world.allegiance_code}
                            onChange={(value) => updateWorld(world.id, "allegiance_code", clampDecimal(value, 0, 9))}
                          />
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-sm font-semibold text-phosphor">
                          {formatNumber(calculateAv(world))}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid gap-3 md:hidden">
            {filteredWorlds.map((world) => (
              <WorldCard
                key={world.id}
                world={world}
                onWorldChange={updateWorld}
                onWorldSelect={setSelectedWorld}
              />
            ))}
          </div>

          {filteredWorlds.length === 0 && (
            <div className="mt-4 flex items-center gap-3 rounded-lg border border-caution/30 bg-caution/10 p-4 text-caution">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              <p className="text-sm">No worlds match the current filter.</p>
            </div>
          )}
        </section>

        <footer className="flex flex-col gap-2 rounded-lg border border-white/10 bg-hull/80 p-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>
            <FieldHelpLabel label="AV" /> = <FieldHelpLabel label="SOC" />^3 x <FieldHelpLabel label="AC" />
          </span>
          <span className="inline-flex items-center gap-2">
            <Activity className="h-3.5 w-3.5 text-phosphor" aria-hidden="true" />
            Local referee state persists in this browser.
          </span>
          <span className="inline-flex items-center gap-2">
            <Gauge className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
            {formatNumber(worlds.length)} world records tracked.
          </span>
        </footer>
      </div>

      <TravellerMapPanel
        world={selectedWorld}
        details={travellerDetails}
        isLoading={travellerLoading}
        error={travellerError}
        wikiDetails={wikiDetails}
        wikiLoading={wikiLoading}
        wikiError={wikiError}
        onWorldChange={updateWorld}
        onClose={() => setSelectedWorld(null)}
      />
    </main>
  );
}

export default App;
