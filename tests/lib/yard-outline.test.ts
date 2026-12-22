import { describe, expect, it } from 'vitest';
import {
  appendYardOutlineNotes,
  buildYardOutlineSummary,
  collectYardZonesFromJobs,
  googleMapsSatelliteUrl,
  normalizeYardZones,
  parseYardOutlineFromBody,
} from '@/lib/yard-outline';

const SQUARE: Array<{ lat: number; lng: number }> = [
  { lat: -27.64, lng: 153.1 },
  { lat: -27.64, lng: 153.1004 },
  { lat: -27.6403, lng: 153.1004 },
  { lat: -27.6403, lng: 153.1 },
];

describe('yard outline helpers', () => {
  it('drops invalid points and short zones', () => {
    expect(
      normalizeYardZones([
        [{ lat: 'nope', lng: 153 }, { lat: -27.6, lng: 153.1 }],
        SQUARE,
      ]),
    ).toEqual([SQUARE.map((p) => ({ lat: Number(p.lat.toFixed(7)), lng: Number(p.lng.toFixed(7)) }))]);
  });

  it('collects polygons from yard jobs', () => {
    const zones = collectYardZonesFromJobs([
      { polygon_geojson: [SQUARE] },
      { polygon_geojson: [[{ lat: -27.1, lng: 153 }]] },
    ]);
    expect(zones).toHaveLength(1);
    expect(zones[0]).toHaveLength(4);
  });

  it('builds a satellite maps link and notes block from drawn zones', () => {
    const summary = buildYardOutlineSummary([SQUARE]);
    expect(summary).not.toBeNull();
    expect(summary!.areaM2).toBeGreaterThan(0);
    expect(summary!.mapsUrl).toBe(googleMapsSatelliteUrl(summary!.center, 20));
    expect(summary!.mapsUrl).toContain('/data=!3m1!1e3');
    expect(summary!.notesBlock).toContain('Yard outline:');
    expect(summary!.notesBlock).toContain(summary!.mapsUrl);
    expect(summary!.notesBlock).toContain('"area_m2":');
    expect(summary!.notesBlock).toContain('"lat":');
  });

  it('parses a quote payload and ignores empty outlines', () => {
    expect(parseYardOutlineFromBody({ yard_outline: { zones: [SQUARE] } })?.areaM2).toBeGreaterThan(0);
    expect(parseYardOutlineFromBody({ yard_outline: { zones: [] } })).toBeNull();
    expect(parseYardOutlineFromBody({})).toBeNull();
  });

  it('appends outline notes once without dropping existing notes', () => {
    const summary = buildYardOutlineSummary([SQUARE])!;
    const combined = appendYardOutlineNotes('Yard area: ~420 sqm (polygon-measured)', summary);
    expect(combined).toContain('Yard area: ~420 sqm');
    expect(combined).toContain('Outline JSON:');
    expect(appendYardOutlineNotes(combined, summary)).toBe(combined);
  });
});
