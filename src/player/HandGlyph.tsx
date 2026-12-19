import type { Contact } from './Hand';

/*
 * Pictogramme d'une main (paume face à nous, pouce à gauche) où la partie qui travaille est colorée.
 * Il accompagne l'étiquette du lecteur : on voit d'un coup d'œil quelle partie de la main poser.
 */
const ON = 'var(--accent)';
const OFF = 'currentColor';

export function HandGlyph({ contact, hands = '', size = 20 }: { contact: Contact; hands?: string; size?: number }) {
  if (contact === 'poing') {
    return (
      <svg width={size} height={size * (28 / 24)} viewBox="0 0 24 28" aria-hidden="true">
        <rect x="5.5" y="8" width="13" height="13" rx="4.5" fill={OFF} opacity=".4" />
        <rect x="9" y="20" width="6.5" height="7" rx="1.6" fill={OFF} opacity=".4" />
        <path d="M7 9.6h10" stroke={ON} strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }
  const is = (...c: Contact[]) => c.includes(contact);
  const fingers = is('main') ? ON : OFF;
  const thumb = is('main', 'pouce', 'pince') ? ON : OFF;
  const palm = is('paume', 'main') ? ON : OFF;
  const arm = is('avant-bras') ? ON : OFF;
  const o = (c: string) => (c === ON ? 1 : 0.4);
  // Bouts de doigts colorés : ceux que la consigne nomme (« annulaires », « index et majeur »), sinon tous.
  const h = hands.toLowerCase();
  const named = ([['index', 8, 4.6], ['majeur', 11, 3.2], ['annulaire', 14, 3.6]] as const).filter(([w]) => contact === 'doigts' && h.includes(w));
  const tips: (readonly [number, number])[] = named.length
    ? named.map(([, x, y]) => [x, y] as const)
    : [[8, 4.6], [11, 3.2], [14, 3.6], ...(contact === 'doigts' ? ([[16.9, 6.2]] as const) : [])];
  return (
    <svg width={size} height={size * (28 / 24)} viewBox="0 0 24 28" aria-hidden="true">
      <g strokeLinecap="round" strokeWidth="2.6" fill="none">
        <g stroke={fingers} opacity={o(fingers)}>
          <path d="M8 11V4.8M11 11V3.4M14 11V3.8M16.9 12V6.4" />
        </g>
        <path d="M6.8 17.2 3 12.6" stroke={thumb} opacity={o(thumb)} />
      </g>
      <rect x="5.6" y="10" width="12.8" height="11" rx="3.8" fill={palm} opacity={o(palm)} />
      <rect x="8.6" y="20.5" width="6.8" height="7" rx="1.6" fill={arm} opacity={o(arm)} />
      {is('doigts', 'pince') && (
        <g fill={ON}>
          {tips.map(([cx, cy]) => (
            <circle key={cx} cx={cx} cy={cy} r="1.8" />
          ))}
        </g>
      )}
      {is('tranche') && <path d="M18.7 11.6v8.2" stroke={ON} strokeWidth="2.8" strokeLinecap="round" />}
      {is('pierre') && <ellipse cx="12" cy="16" rx="5.4" ry="3.3" fill={ON} />}
    </svg>
  );
}
