/** Petits outils de géométrie 2D. */

export interface Pt {
  x: number;
  y: number;
}

export const pt = (x: number, y: number): Pt => ({ x, y });
export const plus = (a: Pt, b: Pt): Pt => ({ x: a.x + b.x, y: a.y + b.y });
export const moins = (a: Pt, b: Pt): Pt => ({ x: a.x - b.x, y: a.y - b.y });
export const fois = (a: Pt, k: number): Pt => ({ x: a.x * k, y: a.y * k });
export const longueur = (a: Pt) => Math.hypot(a.x, a.y);
export const distance = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
export const mix = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
export const direction = (angle: number): Pt => ({ x: Math.cos(angle), y: Math.sin(angle) });
export const angleDe = (a: Pt) => Math.atan2(a.y, a.x);
export const normaliser = (a: Pt): Pt => {
  const l = longueur(a) || 1;
  return { x: a.x / l, y: a.y / l };
};

/** Ramène un angle entre -π et π. */
export const angleCourt = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

export const borne = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
export const hasard = (min: number, max: number) => min + Math.random() * (max - min);

/** Un repère local : origine, vers l'avant, vers la droite (vu de dessus, y vers le bas). */
export interface Repere {
  o: Pt;
  avant: Pt;
  droite: Pt;
}

export const repere = (o: Pt, avant: Pt): Repere => ({ o, avant, droite: { x: -avant.y, y: avant.x } });

/** Point placé à `lat` vers la droite et `av` vers l'avant d'un repère. */
export const dans = (r: Repere, lat: number, av: number): Pt => ({
  x: r.o.x + r.droite.x * lat + r.avant.x * av,
  y: r.o.y + r.droite.y * lat + r.avant.y * av,
});

/** Formatage court pour les attributs SVG. */
export const f = (n: number) => n.toFixed(1);
