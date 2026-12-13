/**
 * Insectes guides : quand le visiteur ne fait rien depuis un moment, un moucheron vient
 * voleter autour de la tarente, puis file vers une lampe pas encore visitée (ou vers
 * « Et toi ? » quand tout a été vu). Il montre le chemin, il n'y force jamais :
 * la tarente ne le suit que si on la guide.
 *
 * Animé avec l'API Web Animations : rien ne tourne entre deux passages.
 * Désactivé quand le système demande de réduire les animations.
 */
import * as R from './reglages';
import { hasard, type Pt } from './vecteur';

interface Options {
  mur: HTMLElement;
  /** Position de la tête de la tarente. */
  tete: () => Pt;
  /** Où mener le visiteur : lampes pas encore visitées, ou « Et toi ? » à la fin. */
  cible: () => { point: Pt; fin: boolean } | null;
  /** Faux si le moment est mal choisi (fiche ouverte, visite guidée…). */
  disponible: () => boolean;
}

export function creerGuides({ mur, tete, cible, disponible }: Options) {
  const reduit = matchMedia('(prefers-reduced-motion: reduce)');
  let minuteur = 0;
  let fin = false;

  const programmer = () => {
    clearTimeout(minuteur);
    minuteur = window.setTimeout(passer, fin ? R.GUIDE_DELAI_FIN : R.GUIDE_DELAI);
  };

  function passer() {
    const but = cible();
    if (!but || reduit.matches || document.hidden || !disponible()) return programmer();
    fin = but.fin;

    const m = document.createElement('div');
    m.className = 'moucheron';
    m.setAttribute('aria-hidden', 'true');
    m.innerHTML =
      '<svg viewBox="-6 -6 12 12" width="12" height="12"><ellipse class="aile" cx="-2.6" cy="0" rx="2.8" ry="1.8"/><ellipse class="aile" cx="2.6" cy="0" rx="2.8" ry="1.8"/><ellipse cx="0" cy="0.5" rx="1" ry="2.6"/></svg>';
    mur.append(m);

    // Le trajet : quelques tours autour de la tête, puis un vol en zigzag jusqu'au but, où il tourne un peu.
    const depart = tete();
    const points: Pt[] = [];
    for (let i = 0; i <= 10; i++) {
      const a = (i / 10) * Math.PI * 3;
      points.push({ x: depart.x + Math.cos(a) * 34, y: depart.y - 10 + Math.sin(a) * 22 });
    }
    const dernier = points[points.length - 1];
    for (let i = 1; i <= 14; i++) {
      const t = i / 14;
      const zig = Math.sin(t * Math.PI * 4) * 18 * (1 - t);
      points.push({
        x: dernier.x + (but.point.x - dernier.x) * t + zig,
        y: dernier.y + (but.point.y - dernier.y) * t + hasard(-6, 6),
      });
    }
    for (let i = 1; i <= 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      points.push({ x: but.point.x + Math.cos(a) * 16, y: but.point.y + Math.sin(a) * 10 });
    }

    const vol = m.animate(
      points.map((p, i) => ({
        transform: `translate(${p.x.toFixed(0)}px, ${p.y.toFixed(0)}px)`,
        opacity: i === 0 || i === points.length - 1 ? 0 : 1,
      })),
      { duration: 6500, easing: 'linear' },
    );
    vol.onfinish = vol.oncancel = () => {
      m.remove();
      programmer();
    };
  }

  // Toute action du visiteur repousse le prochain passage.
  for (const evenement of ['pointerdown', 'keydown'] as const) mur.addEventListener(evenement, programmer);
  programmer();
}
