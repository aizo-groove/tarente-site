/**
 * La couche de jeu, légère : elle donne envie d'explorer sans jamais bloquer le contenu.
 *
 * - Mémoire des visites : chaque projet ouvert compte une fois (rien d'affiché : une empreinte
 *   au pied des lampes visitées, et la récompense quand tout a été vu). Mémorisée dans le
 *   navigateur ; un bouton du pied de page la remet à zéro.
 *   Mémorisé dans le navigateur (localStorage), avec un bouton pour remettre à zéro.
 * - Papillons : quand la tarente arrive sous une lampe, elle en happe un.
 * - Traces : ses pattes arrière laissent des empreintes qui s'estompent (5 au plus, comme le veut la charte).
 *   Les lampes déjà visitées gardent une petite empreinte à leur pied.
 * - Tout attrapé : la tarente file sous l'enseigne, le néon se rallume, et on invite à rejoindre la colonie.
 * - Œuf de Pâques « T40 » : taper 40, ou toucher 4 fois de suite une lampe éteinte.
 *
 * Pas de score, pas de chrono, pas de son.
 */
import empreinteSvg from '../../brand/logo/tarente-empreinte.svg?raw';
import logoSvg from '../../brand/logo/tarente-mark.svg?raw';
import type { Lampe } from './lampes';
import * as R from './reglages';
import { hasard, type Pt } from './vecteur';

const SVG = 'http://www.w3.org/2000/svg';
const CLE_CARNET = 'tarente-carnet';

interface Options {
  mur: HTMLElement;
  lampes: () => Lampe[];
  /** Le calque SVG de la tarente : les empreintes sont dessinées dessous. */
  svg: SVGSVGElement;
  /** La tarente fait sa sortie (va sous l'enseigne) ; résolu quand elle y est. */
  sortie: () => Promise<void>;
}

/** Garde seulement l'intérieur d'un fichier SVG (ce qu'il y a dans son premier <g>). */
const interieur = (svg: string) => svg.replace(/^[\s\S]*?<g[^>]*>/, '').replace(/<\/g>\s*<\/svg>\s*$/, '');

export function creerJeu({ mur, lampes, svg, sortie }: Options) {
  const reduit = matchMedia('(prefers-reduced-motion: reduce)');

  // ─── Symboles réutilisés : l'empreinte et la mini-tarente ─────────
  const defs = document.createElementNS(SVG, 'defs');
  defs.innerHTML =
    `<symbol id="sym-empreinte" viewBox="0 0 40 40"><g fill="currentColor">${interieur(empreinteSvg)}</g></symbol>` +
    `<symbol id="sym-tarente" viewBox="0 0 120 120"><g fill="currentColor" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${interieur(logoSvg)}</g></symbol>`;
  const traces = document.createElementNS(SVG, 'g');
  traces.setAttribute('class', 'traces');
  svg.prepend(defs, traces);

  // ─── Petits messages ──────────────────────────────────────────────
  const boite = mur.querySelector<HTMLElement>('[data-message]')!;
  const texte = boite.querySelector<HTMLElement>('[data-message-texte]')!;
  const lien = boite.querySelector<HTMLAnchorElement>('[data-message-lien]')!;
  let minuteurMessage = 0;

  function message(contenu: string, options: { lien?: { label: string; href: string }; reste?: boolean } = {}) {
    clearTimeout(minuteurMessage);
    texte.textContent = contenu;
    lien.hidden = !options.lien;
    if (options.lien) {
      lien.textContent = options.lien.label;
      lien.href = options.lien.href;
    }
    boite.hidden = false;
    if (!options.reste) minuteurMessage = window.setTimeout(() => (boite.hidden = true), R.MESSAGE_DUREE);
  }
  boite.querySelector('[data-message-fermer]')!.addEventListener('click', () => (boite.hidden = true));
  lien.addEventListener('click', () => (boite.hidden = true));

  // ─── Mémoire des visites ──────────────────────────────────────────
  const lire = (): Set<string> => {
    try {
      return new Set(JSON.parse(localStorage.getItem(CLE_CARNET) ?? '[]'));
    } catch {
      return new Set();
    }
  };
  const ecrire = (vus: Set<string>) => {
    try {
      localStorage.setItem(CLE_CARNET, JSON.stringify([...vus]));
    } catch {
      /* navigation privée : on compte quand même, sans mémoriser */
    }
  };
  const ids = () => new Set(lampes().map((l) => l.id));
  // On ignore les projets qui n'existent plus.
  let vus = new Set([...lire()].filter((id) => ids().has(id)));

  const afficherCarnet = () => {
    for (const l of lampes()) l.el.classList.toggle('visitee', vus.has(l.id));
  };
  afficherCarnet();

  // Le bouton du pied de page : tout recommencer.
  const raz = document.querySelector<HTMLButtonElement>('[data-carnet-raz]');
  if (raz) {
    const libelle = raz.textContent;
    raz.hidden = false;
    raz.addEventListener('click', () => {
      vus = new Set();
      ecrire(vus);
      afficherCarnet();
      for (const p of mur.querySelectorAll<HTMLElement>('.papillon.attrape')) {
        p.classList.remove('attrape');
        p.hidden = false;
      }
      raz.textContent = 'C\'est fait : les papillons sont revenus.';
      window.setTimeout(() => (raz.textContent = libelle), 4000);
    });
  }

  function projetVu(lampe: Lampe) {
    if (vus.has(lampe.id)) return;
    vus.add(lampe.id);
    ecrire(vus);
    afficherCarnet();
    if (vus.size === ids().size) recompense();
  }

  // ─── Papillons ────────────────────────────────────────────────────
  /** La tarente happe un papillon de la lampe : il file vers sa tête et disparaît. */
  function attraper(lampe: Lampe, tete: Pt) {
    const papillon = lampe.el.querySelector<HTMLElement>('.papillon:not(.attrape)');
    if (!papillon) return;
    const m = mur.getBoundingClientRect();
    const r = papillon.getBoundingClientRect();
    papillon.style.setProperty('--hx', `${m.left + tete.x - (r.left + r.width / 2)}px`);
    papillon.style.setProperty('--hy', `${m.top + tete.y - (r.top + r.height / 2)}px`);
    papillon.classList.add('attrape');
    window.setTimeout(() => (papillon.hidden = true), reduit.matches ? 0 : 260);
  }

  // ─── Traces ───────────────────────────────────────────────────────
  function trace(pied: Pt, angle: number, avant: boolean) {
    if (avant || reduit.matches) return;
    const use = document.createElementNS(SVG, 'use');
    use.setAttribute('href', '#sym-empreinte');
    use.setAttribute('width', '13');
    use.setAttribute('height', '13');
    use.setAttribute('x', '-6.5');
    use.setAttribute('y', '-6.5');
    use.setAttribute('class', 'trace');
    use.setAttribute(
      'transform',
      `translate(${pied.x.toFixed(1)} ${pied.y.toFixed(1)}) rotate(${((angle * 180) / Math.PI + 90).toFixed(0)})`,
    );
    traces.append(use);
    while (traces.childElementCount > R.TRACES_MAX) traces.firstElementChild!.remove();
    window.setTimeout(() => use.remove(), R.TRACE_DUREE);
  }

  // ─── Tout attrapé ─────────────────────────────────────────────────
  async function recompense() {
    // Un instant pour lire la dernière fiche, puis la sortie.
    await new Promise((ok) => setTimeout(ok, 1500));
    await sortie();
    const neon = mur.querySelector<HTMLElement>('.neon');
    neon?.classList.remove('rallume');
    void neon?.offsetWidth; // relance l'animation
    neon?.classList.add('rallume');
    message(
      `Les ${ids().size} papillons sont attrapés : tu as fait le tour du mur. Il ne te manque plus qu'une chose, ta place dans la colonie.`,
      { lien: { label: 'Rejoins la colonie', href: '#rejoindre' }, reste: true },
    );
  }

  // ─── Œuf de Pâques « T40 » ────────────────────────────────────────
  let derniereFois = 0;
  function quarante() {
    if (Date.now() - derniereFois < 4000) return;
    derniereFois = Date.now();
    // En mouvement réduit, pas de défilé : une simple phrase à la place.
    if (reduit.matches) {
      message('T40 : quarante tarentes d\'un coup. Dis « quarante tarentes » trois fois très vite, pour voir.');
      return;
    }

    // Quarante petites tarentes traversent le mur, du bas vers le haut.
    const h = mur.clientHeight;
    const l = mur.clientWidth;
    const couleurs = ['lime', 'corail', 'lagon'];
    const troupe = document.createElementNS(SVG, 'g');
    troupe.setAttribute('class', 'quarante');
    svg.append(troupe);
    for (let i = 0; i < R.QUARANTE; i++) {
      const t = document.createElementNS(SVG, 'use');
      t.setAttribute('href', '#sym-tarente');
      t.setAttribute('width', '26');
      t.setAttribute('height', '26');
      t.setAttribute('x', '-13');
      t.setAttribute('y', '-13');
      t.setAttribute('class', `mini ${couleurs[i % 3]}`);
      troupe.append(t);
      const x = hasard(20, l - 20);
      const derive = hasard(-60, 60);
      t.animate(
        [
          { transform: `translate(${x}px, ${h + 30}px)` },
          { transform: `translate(${x + derive}px, -40px)` },
        ],
        { duration: hasard(1300, 2200), delay: hasard(0, 1400), easing: 'cubic-bezier(.5,0,.3,1)', fill: 'both' },
      );
    }
    window.setTimeout(() => troupe.remove(), 3800);
  }

  // Taper « 4 » puis « 0 » (hors des champs de saisie).
  let tampon = '';
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement).closest('input, textarea, select')) return;
    tampon = (tampon + e.key).slice(-2);
    if (tampon === '40') quarante();
  });

  // Quatre touches de suite sur une lampe éteinte (la lune, elle, change le thème).
  const quatreFois = (el: Element) => {
    let n = 0;
    let dernier = 0;
    el.addEventListener('pointerdown', () => {
      const maintenant = Date.now();
      n = maintenant - dernier < 700 ? n + 1 : 1;
      dernier = maintenant;
      if (n >= 4) {
        n = 0;
        quarante();
      }
    });
  };
  for (const l of lampes()) if (l.el.dataset.maturite === 'sommeil') quatreFois(l.bouton);

  return { projetVu, attraper, trace, message };
}
