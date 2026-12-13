/**
 * Le mur : met en scène la tarente et les lampes, et les relie à la souris, au doigt et au clavier.
 *
 * - Clic ou tap sur le mur : la tarente y va.
 * - Flèches (quand le mur a le focus) : elle grimpe dans cette direction tant que la touche est enfoncée.
 * - Tab : on passe de lampe en lampe, la tarente suit le focus. Entrée ouvre la fiche.
 * - Clic sur une lampe : elle y court, et la fiche s'ouvre quand elle arrive dessous.
 * - Mouvement réduit demandé par le système : elle se téléporte au lieu de courir.
 * - Le jeu (papillons, carnet, empreintes, récompense, œuf de Pâques) est dans jeu.ts,
 *   les insectes guides dans insectes.ts.
 *
 * - Thème Jour : lampes éteintes, et la tarente fait la sieste dès qu'on la laisse tranquille.
 *
 * La boucle d'animation s'arrête quand le mur n'est pas visible ou que la tarente est immobile.
 */
import { creerColonie } from './colonie';
import { creerFiche } from './fiche';
import { creerGuides } from './insectes';
import { creerJeu } from './jeu';
import { hauteurPour, lireLampes, placerLampes, type Lampe, type Rect } from './lampes';
import * as R from './reglages';
import { Tarente } from './tarente';
import { borne, distance, pt, type Pt } from './vecteur';
import { creerVisite } from './visite';

const SVG = 'http://www.w3.org/2000/svg';

export function demarrerMur(mur: HTMLElement) {
  const scene = mur.querySelector<HTMLElement>('[data-scene]');
  if (!scene) return;

  const reduit = matchMedia('(prefers-reduced-motion: reduce)');

  // ─── Scène et calque SVG de la tarente (1 unité = 1 pixel) ─────────
  scene.tabIndex = 0;
  scene.setAttribute('role', 'group');
  scene.setAttribute(
    'aria-label',
    'Le mur. Clique dessus ou utilise les flèches pour déplacer la tarente. Tout le contenu est aussi plus bas, en liste.',
  );
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('class', 'calque-tarente');
  svg.setAttribute('aria-hidden', 'true');
  const calque = document.createElementNS(SVG, 'g');
  calque.setAttribute('class', 'tarente');
  svg.append(calque);
  scene.append(svg);

  /** Ce qu'on fera quand elle aura atteint sa destination (`true`), ou si on l'envoie ailleurs (`false`). */
  let surArrivee: ((arrivee: boolean) => void) | null = null;

  // ─── Colonie : les gens du studio, cachés sur le mur ──────────────
  const colonie = creerColonie(mur, {
    allerVoir: (m, ouvrir) => {
      visite.arreter();
      annulerVisee();
      fiche.fermer();
      surArrivee = (arrivee) => arrivee && ouvrir();
      // Elle s'arrête juste à côté, du côté où elle arrive, et la regarde.
      const depuis = tarente.position;
      const d = distance(depuis, m.position) || 1;
      const ecart = Math.min(R.PRES_DU_MEMBRE, d);
      allerVers(pt(m.position.x + ((depuis.x - m.position.x) / d) * ecart, m.position.y + ((depuis.y - m.position.y) / d) * ecart), m.position);
    },
  });

  /** Où la tarente du studio attend au début : en bas, au milieu. */
  const depart = () => pt(largeur * 0.5, hauteur - R.RESERVE_BAS - 20);

  // ─── Dimensions et placement des lampes ───────────────────────────
  let lampes = lireLampes(mur);
  const enseigne = mur.querySelector<HTMLElement>('.enseigne');
  const barre = document.querySelector<HTMLElement>('[data-barre]');
  let largeur = 0;
  let hauteur = 0;

  const rectDans = (el: Element | null): Rect | null => {
    if (!el) return null;
    const m = mur.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (!r.width) return null;
    return { x: r.left - m.left, y: r.top - m.top, l: r.width, h: r.height };
  };

  const mesurer = () => {
    largeur = mur.clientWidth;
    // Le mur grandit s'il y a beaucoup de projets pour la largeur de l'écran.
    const ens = rectDans(enseigne);
    const haut = (ens ? ens.y + ens.h : 160) + 40;
    // (Chaque personne de la colonie compte pour une demi-lampe.)
    mur.style.minHeight = `${Math.ceil(hauteurPour(lampes.length + colonie.nombre / 2, largeur, haut))}px`;
    hauteur = mur.clientHeight;
    svg.setAttribute('viewBox', `0 0 ${largeur} ${hauteur}`);
    const interdits = [ens, rectDans(barre)].filter((r): r is Rect => r !== null);
    // L'interphone du studio : aucune lampe juste au-dessus (sa plaque le cacherait).
    const interphone = rectDans(mur.querySelector('[data-interphone]'));
    if (interphone) interdits.push({ ...interphone, y: interphone.y - 90, h: interphone.h + 90 });
    const hautLampes = Math.min(haut, hauteur * 0.35);
    lampes = placerLampes(lampes, largeur, hauteur, hautLampes, interdits);
    // Puis la colonie, dans les coins d'ombre qui restent.
    const coins = [rectDans(mur.querySelector('.carnet')), rectDans(mur.querySelector('.lune'))];
    colonie.placer(
      largeur,
      hautLampes - 20,
      hauteur - R.RESERVE_BAS,
      lampes.map((l) => l.position),
      [...interdits, ...coins.filter((r): r is Rect => r !== null)],
      depart(),
    );
    mur.dataset.place = '';
  };
  mesurer();

  // La tarente reste au-dessus du lien du bas.
  const dansLeMur = (p: Pt): Pt =>
    pt(borne(p.x, R.MARGE_BORD, largeur - R.MARGE_BORD), borne(p.y, R.MARGE_BORD, hauteur - R.RESERVE_BAS + 20));
  const sousLaLampe = (l: Lampe) => dansLeMur(pt(l.position.x, l.position.y + R.SOUS_LAMPE));

  // Elle commence en bas du mur, tête vers l'enseigne.
  const tarente = new Tarente(calque, depart());
  mur.dataset.actif = '';

  // ─── Fiches et lampe visée ────────────────────────────────────────
  const fiche = creerFiche(mur);
  /** La lampe vers laquelle elle court, et ce qu'on fera en arrivant. */
  let visee: { lampe: Lampe; ouvrir: boolean; fin: (ok: boolean) => void; minuteur: number } | null = null;

  const annulerVisee = () => {
    // Ce qui était prévu à l'arrivée (voir quelqu'un, la sortie finale) est annulé aussi.
    if (surArrivee) {
      const fin = surArrivee;
      surArrivee = null;
      fin(false);
    }
    if (!visee) return;
    clearTimeout(visee.minuteur);
    visee.fin(false);
    visee = null;
  };

  const arriveeALaLampe = () => {
    if (!visee) return;
    const v = visee;
    visee = null;
    clearTimeout(v.minuteur);
    if (v.ouvrir) fiche.ouvrir(v.lampe, false);
    // Elle happe un papillon de la lampe dont la fiche est ouverte.
    if (fiche.ouverte === v.lampe) jeu.attraper(v.lampe, tarente.position);
    v.fin(true);
  };

  /** Envoie la tarente sous une lampe. Résolu quand elle y est (et la fiche ouverte si demandé). */
  const allerALampe = (lampe: Lampe, ouvrir: boolean): Promise<boolean> => {
    annulerVisee();
    if (fiche.ouverte && fiche.ouverte !== lampe) fiche.fermer();
    return new Promise((fin) => {
      visee = {
        lampe,
        ouvrir,
        fin,
        // Filet de sécurité : la fiche s'ouvre même si elle n'est pas arrivée à temps.
        minuteur: window.setTimeout(() => arriveeALaLampe(), R.FICHE_DELAI_MAX),
      };
      allerVers(sousLaLampe(lampe), lampe.position);
    });
  };

  const verifierArrivee = () => {
    colonie.approcher(tarente.position);
    if (visee && !tarente.aUneCible && distance(tarente.position, sousLaLampe(visee.lampe)) < 12) arriveeALaLampe();
    if (surArrivee && !tarente.aUneCible) {
      const fin = surArrivee;
      surArrivee = null;
      fin(true);
    }
  };

  // ─── Le jeu ───────────────────────────────────────────────────────
  const jeu = creerJeu({
    mur,
    lampes: () => lampes,
    svg,
    // Tout attrapé : elle file sous l'enseigne.
    sortie: () =>
      new Promise<void>((fin) => {
        annulerVisee();
        const ens = rectDans(enseigne);
        surArrivee = () => fin();
        allerVers(pt(largeur / 2, ens ? ens.y + ens.h + 70 : 220), ens ? pt(largeur / 2, ens.y + ens.h) : null);
      }),
  });
  fiche.quandOuverte = (lampe) => jeu.projetVu(lampe);
  tarente.quandPose = jeu.trace;

  creerGuides({
    mur,
    tete: () => tarente.position,
    cible: () => {
      // La lampe pas encore visitée la plus proche ; puis quelqu'un de la colonie
      // pas encore découvert ; sinon, la place libre « Et toi ? ».
      const p = tarente.position;
      const plusProche = <T extends { position: Pt }>(liste: T[]) =>
        liste.sort((a, b) => distance(a.position, p) - distance(b.position, p))[0];
      const restantes = lampes.filter((l) => !l.el.classList.contains('visitee'));
      if (restantes.length) {
        const l = plusProche(restantes);
        return { point: pt(l.position.x, l.position.y + 40), fin: false };
      }
      const cachees = colonie.cachees();
      if (cachees.length) return { point: plusProche(cachees).position, fin: false };
      const etToi = colonie.libre();
      return etToi ? { point: etToi.position, fin: true } : null;
    },
    disponible: () => !fiche.ouverte && !visite.enCours && !visee,
  });

  // ─── Thème Jour : la sieste ───────────────────────────────────────
  const sieste = document.createElement('div');
  sieste.className = 'sieste';
  sieste.setAttribute('aria-hidden', 'true');
  sieste.hidden = true;
  sieste.innerHTML = '<span>z</span><span>z</span><span>z</span>';
  scene.append(sieste);
  let minuteurSieste = 0;
  const reveil = () => {
    clearTimeout(minuteurSieste);
    sieste.hidden = true;
  };
  const prevoirSieste = () => {
    reveil();
    minuteurSieste = window.setTimeout(() => {
      if (document.documentElement.dataset.theme !== 'jour' || tarente.aUneCible) return;
      const p = tarente.position;
      sieste.style.setProperty('--x', `${(p.x + 16).toFixed(0)}px`);
      sieste.style.setProperty('--y', `${(p.y - 44).toFixed(0)}px`);
      sieste.hidden = false;
    }, R.SIESTE_DELAI);
  };
  new MutationObserver(prevoirSieste).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  prevoirSieste();

  const allerVers = (p: Pt | null, regard: Pt | null = null) => {
    if (p) reveil();
    if (p && reduit.matches) {
      const depuis = tarente.position;
      const cible = dansLeMur(p);
      if (distance(depuis, cible) > 1) tarente.teleporter(cible, Math.atan2(cible.y - depuis.y, cible.x - depuis.x));
      tarente.allerVers(null, regard);
      verifierArrivee();
      prevoirSieste();
      return;
    }
    tarente.allerVers(p && dansLeMur(p), regard);
    reveiller();
  };

  // ─── Lampes : focus, clic, Entrée ─────────────────────────────────
  for (const lampe of lampes) {
    lampe.bouton.addEventListener('focus', () => {
      if (visee?.lampe !== lampe && fiche.ouverte !== lampe) allerALampe(lampe, false);
    });
    lampe.bouton.addEventListener('click', (e) => {
      visite.arreter();
      if (fiche.ouverte === lampe) return fiche.fermer();
      // Au clavier (Entrée, Espace), la fiche s'ouvre tout de suite ; à la souris, quand elle arrive.
      const auClavier = e.detail === 0;
      if (auClavier) {
        fiche.ouvrir(lampe, true);
        allerALampe(lampe, false);
      } else {
        allerALampe(lampe, true);
      }
    });
  }

  // ─── Visite guidée ────────────────────────────────────────────────
  const boutonGuide = document.querySelector<HTMLButtonElement>('[data-guider]')!;
  const boutonPasser = document.querySelector<HTMLButtonElement>('[data-passer]')!;
  const visite = creerVisite({
    lampes: () => lampes,
    aller: (l) => allerALampe(l, true),
    fermerFiche: () => fiche.fermer(),
    boutonGuide,
    boutonPasser,
  });

  // ─── Souris et doigt ──────────────────────────────────────────────
  scene.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    visite.arreter();
    annulerVisee();
    fiche.fermer();
    colonie.fermer();
    const r = scene.getBoundingClientRect();
    allerVers(pt(e.clientX - r.left, e.clientY - r.top));
  });

  // ─── Clavier : flèches ────────────────────────────────────────────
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
    visite.arreter();
    annulerVisee();
    enfoncees.add(e.key);
    viserClavier();
  });
  scene.addEventListener('keyup', (e) => {
    if (!(e.key in fleches)) return;
    enfoncees.delete(e.key);
    viserClavier();
  });
  scene.addEventListener('blur', () => {
    if (!enfoncees.size) return;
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
    verifierArrivee();
    if (visible && !document.hidden && !(tarente.immobile && !enfoncees.size && !tarente.aUneCible)) {
      requestAnimationFrame(image);
    } else {
      enCours = false;
      prevoirSieste();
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

  // Changement de taille d'écran : on replace les lampes et on ramène la tarente dans le mur.
  let attente = 0;
  new ResizeObserver(() => {
    clearTimeout(attente);
    attente = window.setTimeout(() => {
      if (mur.clientWidth === largeur) return;
      fiche.fermer();
      mesurer();
      tarente.teleporter(dansLeMur(tarente.position));
    }, 150);
  }).observe(mur);
}
