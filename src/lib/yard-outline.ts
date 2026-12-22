import {
  computeAreaFromPath,
  computePerimeterFromPath,
  type LatLng,
} from '@/lib/services-core/yard-pricing';

export type YardOutlineZone = LatLng[];

export type YardOutlineSummary = {
  zones: YardOutlineZone[];
  areaM2: number;
  perimeterM: number;
  center: LatLng;
  mapsUrl: string;
  notesBlock: string;
};

const MAX_ZONES = 12;
const MAX_POINTS_PER_ZONE = 80;
const COORD_DECIMALS = 7;

const roundCoord = (value: number) => Number(value.toFixed(COORD_DECIMALS));

export function normalizeLatLng(value: unknown): LatLng | null {
  if (!value || typeof value !== 'object') return null;
  const lat = Number((value as { lat?: unknown }).lat);
  const lng = Number((value as { lng?: unknown }).lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { lat: roundCoord(lat), lng: roundCoord(lng) };
}

export function normalizeYardZones(value: unknown): YardOutlineZone[] {
  if (!Array.isArray(value)) return [];
  const zones: YardOutlineZone[] = [];
  for (const zone of value.slice(0, MAX_ZONES)) {
    if (!Array.isArray(zone)) continue;
    const points = zone
      .slice(0, MAX_POINTS_PER_ZONE)
      .map(normalizeLatLng)
      .filter((pt): pt is LatLng => pt !== null);
    if (points.length >= 3) zones.push(points);
  }
  return zones;
}

export function collectYardZonesFromJobs(
  jobs: Array<{ polygon_geojson?: unknown }> | null | undefined,
): YardOutlineZone[] {
  if (!jobs?.length) return [];
  return normalizeYardZones(jobs.flatMap((job) => (Array.isArray(job.polygon_geojson) ? job.polygon_geojson : [])));
}

export function yardOutlineCenter(zones: YardOutlineZone[]): LatLng | null {
  const points = zones.flat();
  if (!points.length) return null;
  const lat = points.reduce((sum, p) => sum + p.lat, 0) / points.length;
  const lng = points.reduce((sum, p) => sum + p.lng, 0) / points.length;
  return { lat: roundCoord(lat), lng: roundCoord(lng) };
}

/** Satellite view centred on the drawn outline. No API key required. */
export function googleMapsSatelliteUrl(center: LatLng, zoom = 20): string {
  const lat = roundCoord(center.lat);
  const lng = roundCoord(center.lng);
  const z = Math.max(1, Math.min(21, Math.round(zoom)));
  return `https://www.google.com/maps/@${lat},${lng},${z}z/data=!3m1!1e3`;
}

export function measureYardZones(zones: YardOutlineZone[]): { areaM2: number; perimeterM: number } {
  return {
    areaM2: zones.reduce((sum, zone) => sum + computeAreaFromPath(zone), 0),
    perimeterM: zones.reduce((sum, zone) => sum + computePerimeterFromPath(zone), 0),
  };
}

export function formatYardOutlineNotes(summary: Pick<YardOutlineSummary, 'zones' | 'areaM2' | 'perimeterM' | 'mapsUrl'>): string {
  const zoneCount = summary.zones.length;
  const payload = {
    area_m2: summary.areaM2,
    perimeter_m: summary.perimeterM,
    zones: summary.zones,
    maps_url: summary.mapsUrl,
  };
  return [
    `Yard outline: ${summary.areaM2.toLocaleString('en-AU')} m² · ${summary.perimeterM.toLocaleString('en-AU')} m perimeter · ${zoneCount} zone${zoneCount === 1 ? '' : 's'}`,
    `Satellite: ${summary.mapsUrl}`,
    `Outline JSON: ${JSON.stringify(payload)}`,
  ].join('\n');
}

export function buildYardOutlineSummary(zonesInput: unknown): YardOutlineSummary | null {
  const zones = normalizeYardZones(zonesInput);
  if (!zones.length) return null;
  const center = yardOutlineCenter(zones);
  if (!center) return null;
  const { areaM2, perimeterM } = measureYardZones(zones);
  const mapsUrl = googleMapsSatelliteUrl(center, 20);
  const summary: YardOutlineSummary = {
    zones,
    areaM2,
    perimeterM,
    center,
    mapsUrl,
    notesBlock: '',
  };
  summary.notesBlock = formatYardOutlineNotes(summary);
  return summary;
}

export function parseYardOutlineFromBody(body: Record<string, unknown>): YardOutlineSummary | null {
  const raw = body.yard_outline;
  if (raw && typeof raw === 'object') {
    const zones = (raw as { zones?: unknown }).zones;
    return buildYardOutlineSummary(zones);
  }
  if (Array.isArray(body.yard_zones)) {
    return buildYardOutlineSummary(body.yard_zones);
  }
  return null;
}

export function appendYardOutlineNotes(existingNotes: string | null, summary: YardOutlineSummary | null): string | null {
  if (!summary) return existingNotes;
  const block = summary.notesBlock;
  if (!existingNotes) return block;
  if (existingNotes.includes('Outline JSON:')) return existingNotes;
  return `${existingNotes}\n${block}`;
}
