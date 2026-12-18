import { describe, expect, it } from 'vitest';
import { VIEWBOX, mirrorPath } from '../figures/geometry';
import { warpFor, warpPath } from '../figures/warp';
import { pointAt, samplePath } from '../player/path';
import { BODY_ZONES, TECHNIQUES } from './catalog';
import { MASSAGES, durationLabel, totalSeconds } from './massages';
import { WHOLE, phasesOf } from './passages';
import { DEFAULT_CYCLE, cadenceRange } from './rythmes';

/** Fourchettes de durée par niveau, en minutes (voir Level dans types.ts). */
const MINUTES = { Débutant: [15, 25], Intermédiaire: [25, 45], Expérimenté: [45, 80] } as const;

describe('catalogue', () => {
  it('propose les trois niveaux, en nombre', () => {
    expect(MASSAGES.length).toBeGreaterThanOrEqual(26);
    for (const l of ['Débutant', 'Intermédiaire', 'Expérimenté'] as const) expect(MASSAGES.filter((m) => m.level === l).length, l).toBeGreaterThanOrEqual(6);
  });

  it('n’a pas deux fois le même nom ni la même accroche', () => {
    for (const k of ['name', 'short', 'intro'] as const) {
      const v = MASSAGES.map((m) => m[k]);
      expect(new Set(v).size, k).toBe(v.length);
    }
  });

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
    const [min, max] = MINUTES[m.level];
    expect(totalSeconds(m) / 60, 'durée hors de la fourchette du niveau').toBeGreaterThanOrEqual(min);
    expect(totalSeconds(m) / 60, 'durée hors de la fourchette du niveau').toBeLessThanOrEqual(max);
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

describe('rythme des gestes (voir rythmes.ts et passages.ts)', () => {
  it.each(MASSAGES.map((m) => [m.id, m] as const))('%s : cadences dans les fourchettes publiées', (_, m) => {
    for (const s of m.steps) {
      for (const ph of phasesOf(s)) {
        for (const k of ph.strokes ?? []) {
          const r = cadenceRange(ph.technique, k.kind);
          if (!r) continue;
          const c = k.cycle ?? DEFAULT_CYCLE[k.kind];
          expect(c >= r[0] && c <= r[1], `${s.title} (${ph.technique}, ${k.kind}) : ${c} s hors de [${r[0]}, ${r[1]}]`).toBe(true);
        }
      }
    }
  });

  it.each(MASSAGES.map((m) => [m.id, m] as const))('%s : aucun passage de plus de 2 min 30', (_, m) => {
    for (const s of m.steps) for (const ph of phasesOf(s)) if (!/posée?s?\b/i.test(s.hands) && !WHOLE.includes(s.technique)) expect(ph.seconds, s.title).toBeLessThanOrEqual(150);
  });

  it('découpe une étape longue en passages séparés par une liaison', () => {
    const step = MASSAGES.flatMap((m) => m.steps).find((s) => s.seconds === 360 && s.technique === 'petrissage')!;
    const ph = phasesOf(step);
    expect(ph.map((p) => p.label ?? 'passage')).toEqual(['passage', 'Effleurage de liaison', 'passage', 'Effleurage de liaison', 'passage']);
    expect(ph.reduce((a, p) => a + p.seconds, 0)).toBeCloseTo(360);
    expect(ph[4].at + ph[4].seconds).toBeCloseTo(360);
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

  it('recale les coordonnées sur le corps rendu, symétriquement', () => {
    for (const kind of ['back', 'face', 'soles'] as const) {
      for (const g of ['elle', 'lui'] as const) {
        const w = warpFor(kind, g);
        const [x, y] = w(80, 120);
        const [mx, my] = w(120, 120);
        expect(x + mx).toBeCloseTo(200);
        expect(y).toBeCloseTo(my);
        const [cx] = w(100, 90);
        expect(cx).toBeCloseTo(100);
      }
    }
    expect(warpPath(warpFor('back', 'elle'), 'M90 200 C88 150 80 120 70 100')).toMatch(/^M[\d.]+ [\d.]+ C([\d.]+ [\d.]+ ?){3}$/);
  });

  it('garde chaque massage dans son image après recalage', () => {
    for (const m of MASSAGES) {
      const [W, H] = VIEWBOX[m.figure];
      for (const g of ['elle', 'lui'] as const) {
        const w = warpFor(m.figure, g);
        for (const s of m.steps) {
          for (const z of s.zones ?? []) {
            const [x, y] = w(z.x, z.y);
            expect(x >= 0 && x <= W && y >= 0 && y <= H, `${m.id} · ${s.title}`).toBe(true);
          }
        }
      }
    }
  });

  it('formate les durées', () => {
    expect(durationLabel(900)).toBe('15 min');
    expect(durationLabel(435)).toBe('7 min 15');
    expect(durationLabel(3900)).toBe('1 h 05');
  });
});
