import { describe, expect, it } from 'vitest';
import { VIEWBOX, mirrorPath } from '../figures/geometry';
import { pointAt, samplePath } from '../player/path';
import { BODY_ZONES, TECHNIQUES } from './catalog';
import { MASSAGES, durationLabel, totalSeconds } from './massages';

describe('catalogue', () => {
  it('a des identifiants uniques', () => {
    const ids = MASSAGES.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('propose au moins un massage pour chaque zone de la carte du corps', () => {
    for (const z of BODY_ZONES) expect(MASSAGES.some((m) => m.bodyZones.includes(z.id)), z.id).toBe(true);
  });

  it.each(MASSAGES.map((m) => [m.id, m] as const))('%s : étapes cohérentes', (_, m) => {
    const titles = m.steps.map((s) => s.title);
    expect(new Set(titles).size, 'titres d’étapes en double').toBe(titles.length);
    expect(m.steps.length).toBeGreaterThanOrEqual(5);
    expect(totalSeconds(m)).toBeGreaterThanOrEqual(5 * 60);
    expect(totalSeconds(m)).toBeLessThanOrEqual(20 * 60);
    const [W, H] = VIEWBOX[m.figure];
    for (const s of m.steps) {
      expect(TECHNIQUES[s.technique], s.title).toBeDefined();
      const [x, y, w, h] = s.cam;
      expect(x >= 0 && y >= 0 && x + w <= W && y + h <= H, `caméra hors cadre : ${s.title}`).toBe(true);
      expect(s.strokes?.length ?? 0, `aucun geste : ${s.title}`).toBeGreaterThan(0);
      for (const k of s.strokes ?? []) {
        if (k.kind === 'glide') {
          expect(k.d, s.title).toMatch(/^M[\d\s.MLCQZ-]+$/);
          expect(samplePath(k.d).length, s.title).toBeGreaterThan(5);
        } else {
          // Le geste doit être visible dans le cadre de la caméra.
          expect(k.x >= x && k.x <= x + w && k.y >= y && k.y <= y + h, `geste hors cadre : ${s.title}`).toBe(true);
        }
      }
      for (const z of s.zones ?? []) expect(z.x >= x && z.x <= x + w && z.y >= y && z.y <= y + h, `zone hors cadre : ${s.title}`).toBe(true);
    }
  });
});

describe('outils', () => {
  it('reflète un tracé autour de x = 100', () => {
    expect(mirrorPath('M90 10 C80 20 70 30 60 40')).toBe('M110 10 C120 20 130 30 140 40');
  });

  it('suit un tracé à vitesse constante', () => {
    const p = samplePath('M0 0 L100 0');
    expect(p.length).toBeCloseTo(100);
    expect(pointAt(p, 0.25).x).toBeCloseTo(25);
    expect(p.closed).toBe(false);
  });

  it('formate les durées', () => {
    expect(durationLabel(900)).toBe('15 min');
    expect(durationLabel(435)).toBe('7 min 15');
  });
});
