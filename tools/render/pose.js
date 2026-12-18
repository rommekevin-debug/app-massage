window.__pose = (rot, view, hand) => {
  if (view === 'hand') {
    const T = window.__test;
    if (T) for (const [n, x, y, z] of T) rot(n, x, y, z);
    const F = ['Index', 'Middle', 'Ring', 'Pinky'];
    const spread = { Index: 0.06, Middle: 0, Ring: 0.03, Pinky: 0.1 };
    const curl = (c, s = 1) => F.forEach((f, i) => {
      const k = 1 + i * 0.06 * s;
      rot(`LeftHand${f}1`, spread[f] * s, 0, c[0] * k);
      rot(`LeftHand${f}2`, 0, 0, c[1] * k);
      rot(`LeftHand${f}3`, 0, 0, c[2] * k);
    });
    const thumb = (x, y, z, b = 0) => { rot('LeftHandThumb1', x, y, z); rot('LeftHandThumb2', 0, 0, b); rot('LeftHandThumb3', 0, 0, b); };
    const P = {
      // Paume d'effleurage : doigts serrés et presque tendus, pouce détendu le long de l'index.
      flat: () => {
        const S = window.__flatS ?? { Index: 0.5, Middle: 0.15, Ring: 0.4, Pinky: 0.55 };
        const C = window.__flatC ?? [0.06, 0.12, 0.08];
        F.forEach((f, i) => {
          rot(`LeftHand${f}1`, S[f], 0, C[0] + 0.02 * i);
          rot(`LeftHand${f}2`, 0, 0, C[1] + 0.02 * i);
          rot(`LeftHand${f}3`, 0, 0, C[2]);
        });
        thumb(...(window.__flatT ?? [0.35, -0.25, 0]));
      },
      thumb: () => { curl([0.55, 0.85, 0.5]); thumb(-0.35, 0.35, 0); },
      tips: () => { curl([0.4, 0.95, 0.55]); thumb(0.35, 0, 0.2, 0.3); },
      open: () => { curl([0.2, 0.3, 0.2], 0.4); thumb(-0.1, 0.5, 0); },
      closed: () => { curl([0.75, 1.0, 0.6]); thumb(0.45, 0.15, 0.2, 0.3); },
      fist: () => { curl([1.35, 1.5, 1.0]); thumb(0.55, 0.1, 0.3, 0.4); },
    };
    P[hand]?.();
    return;
  }
  const A = window.__armA ?? -0.5;
  rot('LeftArm', 0, 0, A);
  rot('RightArm', 0, 0, -A);
};
