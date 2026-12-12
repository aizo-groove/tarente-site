/**
 * Le mur : met la tarente en scène et la relie à la souris, au doigt et au clavier.
 *
 * - Clic ou tap sur le mur : elle y va.
 * - Flèches (quand le mur a le focus) : elle grimpe dans cette direction tant que la touche est enfoncée.
 * - Mouvement réduit demandé par le système : elle se téléporte au lieu de courir.
 *
 * La boucle d'animation s'arrête quand le mur n'est pas visible ou que la tarente est immobile.
 */
import * as R from './reglages';
import { Tarente } from './tarente';
import { borne, pt, type Pt } from './vecteur';

const SVG = 'http://www.w3.org/2000/svg';

export function demarrerMur(mur: HTMLElement) {
  const scene = mur.querySelector<HTMLElement>('[data-scene]');
  if (!scene) return;

  const reduit = matchMedia('(prefers-reduced-motion: reduce)');

  // Calque SVG de la tarente, à la taille de la scène (1 unité = 1 pixel).
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('class', 'calque-tarente');
  svg.setAttribute('aria-hidden', 'true');
  const calque = document.createElementNS(SVG, 'g');
  calque.setAttribute('class', 'tarente');
  svg.append(calque);
  scene.append(svg);

  let largeur = 0;
  let hauteur = 0;
  const mesurer = () => {
    const r = scene.getBoundingClientRect();
    largeur = r.width;
    hauteur = r.height;
    svg.setAttribute('viewBox', `0 0 ${largeur} ${hauteur}`);
  };
  mesurer();

  const dansLeMur = (p: Pt): Pt =>
    pt(borne(p.x, R.MARGE_BORD, largeur - R.MARGE_BORD), borne(p.y, R.MARGE_BORD, hauteur - R.MARGE_BORD));

  // Elle commence en bas du mur, tête vers l'enseigne.
  const tarente = new Tarente(calque, pt(largeur * 0.5, hauteur * 0.78));
  mur.dataset.actif = '';

  const allerVers = (p: Pt | null) => {
    if (p && reduit.matches) {
      const depuis = tarente.position;
      tarente.teleporter(dansLeMur(p), Math.atan2(p.y - depuis.y, p.x - depuis.x));
      return;
    }
    tarente.allerVers(p && dansLeMur(p));
    reveiller();
  };

  // ─── Souris et doigt ──────────────────────────────────────────────
  scene.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const r = scene.getBoundingClientRect();
    allerVers(pt(e.clientX - r.left, e.clientY - r.top));
  });

  // ─── Clavier ──────────────────────────────────────────────────────
  const fleches: Record<string, Pt> = {
    ArrowUp: pt(0, -1),
    ArrowDown: pt(0, 1),
    ArrowLeft: pt(-1, 0),
    ArrowRight: pt(1, 0),
  };
  const enfoncees = new Set<string>();
  const directionClavier = (): Pt | null => {
    let x = 0;
    let y = 0;
    for (const k of enfoncees) {
      x += fleches[k].x;
      y += fleches[k].y;
    }
    if (!x && !y) return null;
    const l = Math.hypot(x, y);
    return pt(x / l, y / l);
  };
  const viserClavier = () => {
    const d = directionClavier();
    if (!d) return allerVers(null);
    const p = tarente.position;
    const pas = reduit.matches ? 60 : R.DISTANCE_FLECHE;
    allerVers(pt(p.x + d.x * pas, p.y + d.y * pas));
  };

  scene.addEventListener('keydown', (e) => {
    if (!(e.key in fleches)) return;
    e.preventDefault(); // ne pas faire défiler la page
    if (e.repeat && !reduit.matches) return;
    enfoncees.add(e.key);
    viserClavier();
  });
  scene.addEventListener('keyup', (e) => {
    if (!(e.key in fleches)) return;
    enfoncees.delete(e.key);
    viserClavier();
  });
  scene.addEventListener('blur', () => {
    enfoncees.clear();
    allerVers(null);
  });

  // ─── Boucle d'animation ───────────────────────────────────────────
  let visible = true;
  let enCours = false;
  let avant = 0;

  const image = (t: number) => {
    const dt = t - avant;
    avant = t;
    // Avec les flèches, la destination avance avec elle.
    if (enfoncees.size && !reduit.matches) viserClavier();
    tarente.maj(dt);
    if (visible && !document.hidden && !(tarente.immobile && !enfoncees.size && !tarente.aUneCible)) {
      requestAnimationFrame(image);
    } else {
      enCours = false;
    }
  };

  function reveiller() {
    if (enCours || !visible) return;
    enCours = true;
    avant = performance.now();
    requestAnimationFrame(image);
  }

  new IntersectionObserver(([entree]) => {
    visible = entree.isIntersecting;
    reveiller();
  }).observe(scene);
  document.addEventListener('visibilitychange', reveiller);

  new ResizeObserver(() => {
    mesurer();
    const p = tarente.position;
    if (p.x > largeur - R.MARGE_BORD || p.y > hauteur - R.MARGE_BORD) tarente.teleporter(dansLeMur(p));
  }).observe(scene);
}
