import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Massage } from '../data/types';

export type Status = 'ready' | 'countdown' | 'playing' | 'paused' | 'done';

interface Options {
  vibrate: boolean;
  keepAwake: boolean;
  onDone: () => void;
}

/** Moteur du lecteur : une horloge unique, en secondes depuis le début du massage. */
export function usePlayer(m: Massage, { vibrate, keepAwake, onDone }: Options) {
  const starts = useMemo(() => {
    const out: number[] = [];
    let acc = 0;
    for (const s of m.steps) {
      out.push(acc);
      acc += s.seconds;
    }
    return out;
  }, [m]);
  const total = useMemo(() => m.steps.reduce((sum, s) => sum + s.seconds, 0), [m]);

  const [status, setStatus] = useState<Status>('ready');
  const [elapsed, setElapsed] = useState(0);
  const [count, setCount] = useState(3);
  const elapsedRef = useRef(0);

  const seek = useCallback(
    (e: number) => {
      const v = Math.min(Math.max(0, e), total);
      elapsedRef.current = v;
      setElapsed(v);
      setStatus((st) => (st === 'done' ? 'paused' : st));
    },
    [total],
  );

  // Horloge : avance tant que la lecture est en cours.
  useEffect(() => {
    if (status !== 'playing') return;
    let last = performance.now();
    let id = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.25, (now - last) / 1000);
      last = now;
      const e = elapsedRef.current + dt;
      if (e >= total) {
        elapsedRef.current = total;
        setElapsed(total);
        setStatus('done');
        return;
      }
      elapsedRef.current = e;
      setElapsed(e);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [status, total]);

  // Décompte 3, 2, 1 avant le premier départ.
  useEffect(() => {
    if (status !== 'countdown') return;
    if (count <= 0) {
      setStatus('playing');
      return;
    }
    const id = window.setTimeout(() => setCount((c) => c - 1), 900);
    return () => window.clearTimeout(id);
  }, [status, count]);

  // L'application passe en arrière-plan : on met en pause plutôt que de perdre le fil.
  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === 'hidden') setStatus((st) => (st === 'playing' || st === 'countdown' ? 'paused' : st));
    };
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  }, []);

  const index = useMemo(() => {
    let i = 0;
    while (i + 1 < starts.length && starts[i + 1] <= elapsed) i++;
    return i;
  }, [elapsed, starts]);

  // Petite vibration à chaque changement d'étape, pendant la lecture.
  const prevIndex = useRef(index);
  useEffect(() => {
    if (prevIndex.current !== index && status === 'playing' && vibrate) navigator.vibrate?.(40);
    prevIndex.current = index;
  }, [index, status, vibrate]);

  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  useEffect(() => {
    if (status !== 'done') return;
    if (vibrate) navigator.vibrate?.([60, 80, 60]);
    doneRef.current();
  }, [status, vibrate]);

  // Écran allumé pendant la séance.
  useEffect(() => {
    const active = keepAwake && (status === 'playing' || status === 'countdown');
    if (!active || !('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let cancelled = false;
    const request = () => {
      navigator.wakeLock
        .request('screen')
        .then((l) => {
          if (cancelled) l.release().catch(() => {});
          else lock = l;
        })
        .catch(() => {});
    };
    request();
    const onVisible = () => {
      if (document.visibilityState === 'visible' && !lock) request();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisible);
      lock?.release().catch(() => {});
    };
  }, [keepAwake, status]);

  const play = useCallback(() => {
    setStatus((st) => {
      if (st === 'ready' && elapsedRef.current === 0) {
        setCount(3);
        return 'countdown';
      }
      return 'playing';
    });
  }, []);

  const toggle = useCallback(() => {
    if (status === 'playing') setStatus('paused');
    else if (status === 'countdown') setStatus('ready');
    else if (status === 'done') {
      seek(0);
      setCount(3);
      setStatus('countdown');
    } else play();
  }, [status, play, seek]);

  const goTo = useCallback((i: number) => seek(starts[Math.min(Math.max(0, i), starts.length - 1)]), [seek, starts]);

  const prev = useCallback(() => {
    // Plus de 3 s dans l'étape : on revient à son début ; sinon à l'étape précédente.
    if (elapsedRef.current - starts[index] > 3) goTo(index);
    else goTo(index - 1);
  }, [goTo, index, starts]);

  const next = useCallback(() => goTo(index + 1), [goTo, index]);

  const stop = useCallback(() => {
    seek(0);
    setStatus('ready');
  }, [seek]);

  const restart = useCallback(() => {
    seek(0);
    setStatus((st) => (st === 'playing' || st === 'done' || st === 'paused' ? 'playing' : st));
  }, [seek]);

  const step = m.steps[index];
  const stepElapsed = elapsed - starts[index];

  return {
    status,
    count,
    elapsed,
    total,
    starts,
    index,
    step,
    stepElapsed,
    stepRemaining: step.seconds - stepElapsed,
    remaining: total - elapsed,
    toggle,
    goTo,
    prev,
    next,
    stop,
    restart,
  };
}

/** Horloge libre pour les aperçus animés (présentation, fiche). */
export function useLoopClock(active = true) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!active || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t0 = performance.now();
    let id = 0;
    const tick = (now: number) => {
      setT((now - t0) / 1000);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [active]);
  return t;
}
