window.__pose = (rot, view, hand) => {
  if (view === 'baby') {
    const A = window.__bA ?? 0.12;
    rot('LeftArm', 0, 0, A);
    rot('RightArm', 0, 0, -A);
    rot('LeftForeArm', 0, 0, window.__bF ?? 0.2);
    rot('RightForeArm', 0, 0, -(window.__bF ?? 0.2));
    rot('LeftUpLeg', 0, 0, window.__bL ?? 0.1);
    rot('RightUpLeg', 0, 0, -(window.__bL ?? 0.1));
    return;
  }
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
      flat: () => { curl([0.08, 0.1, 0.06]); thumb(0.25, -0.25, 0); },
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
