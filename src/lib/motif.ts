/**
 * Le motif de taches (tubercules) d'une tarente, généré à partir d'un prénom.
 * Même prénom = même motif, à chaque build. Rien à dessiner pour ajouter quelqu'un.
 *
 * Les coordonnées sont celles du logo (`tarente-mark.svg`, 120 × 120).
 */

export interface Tache {
  x: number;
  y: number;
  r: number;
  /** Sur la tête (bouge avec elle quand la tarente lève la tête). */
  tete: boolean;
}

/** Empreinte numérique d'un texte (FNV-1a). */
function empreinte(texte: string): number {
  let h = 2166136261;
  for (const c of texte.normalize('NFC').toLowerCase()) {
    h ^= c.codePointAt(0)!;
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Hasard reproductible (mulberry32). */
function hasard(graine: number) {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function motifDe(prenom: string): { taches: Tache[]; inclinaison: number } {
  const alea = hasard(empreinte(prenom));
  const entre = (a: number, b: number) => a + alea() * (b - a);
  const taches: Tache[] = [];
  const libre = (x: number, y: number, r: number) => taches.every((t) => Math.hypot(t.x - x, t.y - y) > t.r + r + 1.2);

  const semer = (n: number, tirage: () => { x: number; y: number }, rMin: number, rMax: number, tete = false) => {
    for (let pose = 0, essais = 0; pose < n && essais < 60; essais++) {
      const { x, y } = tirage();
      const r = entre(rMin, rMax);
      if (!libre(x, y, r)) continue;
      taches.push({ x, y, r, tete });
      pose++;
    }
  };

  // Tête : dans l'ovale, loin des yeux.
  semer(
    2 + Math.floor(alea() * 3),
    () => {
      for (;;) {
        const a = entre(0, Math.PI * 2);
        const d = Math.sqrt(alea());
        const x = 60 + Math.cos(a) * 11 * d;
        const y = 30 + Math.sin(a) * 8.5 * d;
        if (Math.hypot(x - 51.4, y - 25) > 5 && Math.hypot(x - 68.6, y - 25) > 5) return { x, y };
      }
    },
    1.1,
    2,
    true,
  );
  // Corps.
  semer(4 + Math.floor(alea() * 4), () => ({ x: 60 + entre(-4.5, 4.5), y: entre(44, 84) }), 1.3, 2.5);
  // Barre des épaules (pattes avant).
  semer(
    Math.floor(alea() * 3),
    () => {
      const cote = alea() < 0.5 ? -1 : 1;
      return { x: 60 + cote * entre(10, 28), y: 40 + entre(-1.5, 1) };
    },
    1,
    1.8,
  );
  // Queue, le long de sa courbe.
  semer(
    1 + Math.floor(alea() * 3),
    () => {
      const t = entre(0.1, 0.75);
      const x = (1 - t) * (1 - t) * 60 + 2 * (1 - t) * t * 60 + t * t * 74;
      const y = (1 - t) * (1 - t) * 86 + 2 * (1 - t) * t * 104 + t * t * 106;
      return { x: x + entre(-1.5, 1.5), y: y + entre(-1.5, 1.5) };
    },
    0.9,
    1.6,
  );

  return { taches, inclinaison: entre(-14, 14) };
}
