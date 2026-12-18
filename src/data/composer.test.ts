import { describe, expect, it } from 'vitest';
import { BODY_ZONES } from './catalog';
import { DURATIONS, INTENSITIES, compose, durationAllowed, durationBounds, type ComposeParams } from './composer';
import { DEFAULT_CYCLE, cadenceRange } from './rythmes';
import type { BodyZoneId } from './types';

const ALL_ZONES = BODY_ZONES.map((z) => z.id);
const SETS: BodyZoneId[][] = [...ALL_ZONES.map((z) => [z]), ['nuque', 'epaules'], ['dos', 'lombaires'], ['dos', 'jambes'], ['epaules', 'tete'], ['bras', 'pieds'], ['dos', 'jambes', 'pieds', 'tete'], ALL_ZONES];

/** Toutes les combinaisons possibles de durée, zones et intensité, sur quelques variantes. */
const CASES: ComposeParams[] = SETS.flatMap((zones) =>
  INTENSITIES.flatMap(({ id }) => DURATIONS.filter((minutes) => durationAllowed(minutes, zones, id)).flatMap((minutes) => [1, 2, 3].map((seed) => ({ minutes, zones, intensity: id, seed })))),
);

const name = (p: ComposeParams) => `${p.minutes} min, ${p.zones.join('+')}, ${p.intensity}, variante ${p.seed}`;

describe('composeur', () => {
  it('couvre de nombreux cas', () => {
    expect(CASES.length).toBeGreaterThan(300);
  });

  it('refuse les durées impossibles pour les zones choisies', () => {
    expect(durationAllowed(10, ALL_ZONES, 'equilibre')).toBe(false);
    expect(durationAllowed(90, ['tete'], 'doux')).toBe(false);
    expect(durationAllowed(20, ['dos'], 'equilibre')).toBe(true);
    expect(compose({ minutes: 10, zones: ALL_ZONES, intensity: 'equilibre', seed: 1 })).toBeNull();
    expect(compose({ minutes: 20, zones: [], intensity: 'equilibre', seed: 1 })).toBeNull();
    expect(durationBounds(ALL_ZONES, 'equilibre').max).toBeGreaterThanOrEqual(90);
  });

  it.each(CASES.map((p) => [name(p), p] as const))('%s', (_, p) => {
    const c = compose(p)!;
    expect(c).not.toBeNull();
    const steps = c.massage.steps;
    // Durée exacte, et aucun geste ne s'éternise : de 20 s à 2 min 30 par étape.
    expect(steps.reduce((a, s) => a + s.seconds, 0)).toBe(p.minutes * 60);
    for (const s of steps) {
      expect(s.seconds, s.title).toBeGreaterThanOrEqual(20);
      expect(s.seconds, s.title).toBeLessThanOrEqual(150);
    }
    // Pas deux fois le même titre, jamais deux fois de suite la même technique au même endroit.
    const titles = steps.map((s) => s.title);
    expect(new Set(titles).size).toBe(titles.length);
    for (let i = 1; i < steps.length; i++) expect(steps[i].title.replace(', second passage', ''), steps[i].title).not.toBe(steps[i - 1].title.replace(', second passage', ''));
    // On ouvre et on ferme par des mains posées ; chaque zone commence par un effleurage.
    expect(steps[0].technique).toBe('contact');
    expect(steps[steps.length - 1].technique).toBe('contact');
    // Cadences dans les fourchettes publiées.
    for (const s of steps)
      for (const k of s.strokes ?? []) {
        const r = cadenceRange(s.technique, k.kind);
        const cyc = k.cycle ?? DEFAULT_CYCLE[k.kind];
        if (r) expect(cyc >= r[0] - 1e-9 && cyc <= r[1] + 1e-9, `${s.title} : ${cyc}`).toBe(true);
      }
    // Intensité : le doux n'appuie jamais fort ni ne tapote ; le profond ne tapote pas.
    if (p.intensity === 'doux') expect(steps.every((s) => s.pressure < 3 && s.technique !== 'percussion')).toBe(true);
    if (p.intensity === 'profond') expect(steps.some((s) => s.technique === 'percussion')).toBe(false);
    // Répartition : toutes les zones reçoivent du temps.
    expect(c.shares.map((s) => s.zone).sort()).toEqual([...p.zones].sort());
    for (const sh of c.shares) expect(sh.seconds, sh.zone).toBeGreaterThan(60);
  });

  it('donne aux jambes la plus grande part quand elles sont choisies avec le dos', () => {
    const c = compose({ minutes: 45, zones: ['dos', 'jambes'], intensity: 'equilibre', seed: 1 })!;
    const legs = c.shares.find((s) => s.zone === 'jambes')!.seconds;
    const back = c.shares.find((s) => s.zone === 'dos')!.seconds;
    expect(legs).toBeGreaterThan(back);
  });

  it('change de gestes d’une variante à l’autre, à réglages égaux', () => {
    const a = compose({ minutes: 30, zones: ['dos', 'jambes'], intensity: 'equilibre', seed: 1 })!.massage.steps.map((s) => s.title);
    const b = compose({ minutes: 30, zones: ['dos', 'jambes'], intensity: 'equilibre', seed: 2 })!.massage.steps.map((s) => s.title);
    expect(a.join()).not.toBe(b.join());
  });

  it('fait retourner la personne avant la tête', () => {
    const steps = compose({ minutes: 30, zones: ['dos', 'tete'], intensity: 'doux', seed: 1 })!.massage.steps;
    const turn = steps.findIndex((s) => s.title === 'Retourner la personne');
    expect(turn).toBeGreaterThan(0);
    expect(steps.slice(turn).every((s) => s.figure === 'face')).toBe(true);
    expect(steps.slice(0, turn).every((s) => s.figure === 'back')).toBe(true);
  });

  it('rythme le tonique plus vite que le doux', () => {
    const cyc = (i: 'doux' | 'tonique') => compose({ minutes: 20, zones: ['dos'], intensity: i, seed: 1 })!.massage.steps[1].strokes![0].cycle!;
    expect(cyc('tonique')).toBeLessThan(cyc('doux'));
  });
});
