/**
 * Les lampes : une par projet, placées toutes seules sur le mur.
 *
 * Le placement est déterministe : chaque lampe tire ses positions candidates
 * avec un hasard « graine » égal à son numéro T40. La même lampe tombe donc
 * toujours au même endroit pour une taille d'écran donnée, et ajouter un projet
 * ne déplace pas les autres (ils sont placés avant lui, dans l'ordre des numéros).
 */
import * as R from './reglages';
import { borne, distance, pt, type Pt } from './vecteur';

export interface Lampe {
  /** L'élément <li> qui contient l'applique (bouton) et son faisceau. */
  el: HTMLElement;
  bouton: HTMLButtonElement;
  id: string;
  numero: string;
  /** Centre de l'applique, en pixels depuis le coin du mur. */
  position: Pt;
}

export interface Rect {
  x: number;
  y: number;
  l: number;
  h: number;
}

/** Hasard reproductible (mulberry32). */
export function hasardGraine(graine: number) {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function lireLampes(mur: HTMLElement): Lampe[] {
  return [...mur.querySelectorAll<HTMLElement>('[data-lampe]')].map((el) => ({
    el,
    bouton: el.querySelector('button')!,
    id: el.dataset.id!,
    numero: el.dataset.numero!,
    position: pt(0, 0),
  }));
}

/** Hauteur de mur nécessaire pour loger `n` lampes sur une largeur donnée. */
export function hauteurPour(n: number, largeur: number, haut: number): number {
  return haut + (n * R.LAMPE_ESPACE * R.LAMPE_ESPACE) / Math.max(largeur, 320) + R.RESERVE_BAS;
}

/**
 * Place les lampes dans la zone [marge, largeur - marge] × [haut, hauteur - RESERVE_BAS],
 * en évitant les rectangles interdits (enseigne, boutons…) et en gardant de l'écart entre elles.
 */
export function placerLampes(lampes: Lampe[], largeur: number, hauteur: number, haut: number, interdits: Rect[]) {
  const marge = 60;
  const bas = hauteur - R.RESERVE_BAS;
  // L'écart visé ne dépend que de la largeur : ajouter un projet ne bouge pas les lampes déjà là.
  const ecart = borne(largeur * 0.18, R.LAMPE_ECART_MIN, 260);

  const dansInterdit = (p: Pt) =>
    interdits.some((r) => p.x > r.x - 30 && p.x < r.x + r.l + 30 && p.y > r.y - 30 && p.y < r.y + r.h + 50);

  const placees: Pt[] = [];
  const parNumero = [...lampes].sort((a, b) => a.numero.localeCompare(b.numero));
  for (const lampe of parNumero) {
    const alea = hasardGraine(Number(lampe.numero.replace(/\D/g, '')) * 7919 + 40);
    let meilleure = pt(largeur / 2, (haut + bas) / 2);
    let meilleurScore = -Infinity;
    for (let essai = 0; essai < 120; essai++) {
      const p = pt(marge + alea() * (largeur - 2 * marge), haut + alea() * Math.max(1, bas - haut));
      if (dansInterdit(p)) continue;
      const proche = Math.min(Infinity, ...placees.map((q) => distance(p, q)));
      if (proche >= ecart) {
        meilleure = p;
        break;
      }
      if (proche > meilleurScore) {
        meilleurScore = proche;
        meilleure = p;
      }
    }
    placees.push(meilleure);
    lampe.position = meilleure;
    lampe.el.style.setProperty('--x', `${meilleure.x.toFixed(0)}px`);
    lampe.el.style.setProperty('--y', `${meilleure.y.toFixed(0)}px`);
    lampe.el.classList.toggle('a-gauche', meilleure.x > largeur / 2);
  }

  // Ordre de tabulation logique : de haut en bas, puis de gauche à droite (par bandes de 160 px).
  const liste = lampes[0]?.el.parentElement;
  if (!liste) return lampes;
  const lecture = [...lampes].sort(
    (a, b) => Math.floor(a.position.y / 160) - Math.floor(b.position.y / 160) || a.position.x - b.position.x,
  );
  const dejaDansLOrdre = lecture.every((l, i) => liste.children[i] === l.el);
  if (!dejaDansLOrdre && !liste.contains(document.activeElement)) {
    for (const l of lecture) liste.append(l.el);
  }
  return lecture;
}
