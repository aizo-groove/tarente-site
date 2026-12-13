/**
 * La colonie : une petite tarente par personne, cachée quelque part dans l'ombre du mur.
 *
 * - Placement : déterministe, comme les lampes (hasard « graine » tiré de l'identifiant),
 *   dans les coins sombres, loin des lampes et des autres tarentes. Rien à placer à la main.
 *   La place libre « Et toi ? » descend le mur, tout en bas, tête la première.
 * - Découverte : tant que la tarente du studio n'est pas passée près d'elle, elle reste
 *   tapie dans l'ombre, à peine visible. Une fois découverte, son prénom apparaît.
 * - Clic ou tap : la tarente du studio va la voir, et sa carte s'ouvre à l'arrivée.
 * - Clavier : le focus ouvre la carte tout de suite (rien n'est caché au clavier),
 *   et la tarente du studio y court.
 * - Quand la carte est ouverte, les lampes de ses projets s'allument plus fort.
 *
 * La carte copie celle de la liste (plus bas dans la page) : une seule source.
 */
import { hasardGraine, type Rect } from './lampes';
import * as R from './reglages';
import { distance, pt, type Pt } from './vecteur';

export interface Membre {
  el: HTMLElement;
  /** Le bouton, ou le lien pour la place libre « Et toi ? ». */
  cible: HTMLElement;
  id: string;
  position: Pt;
  libre: boolean;
}

/** Empreinte numérique d'un texte (FNV-1a), pour la graine du placement. */
function empreinte(texte: string): number {
  let h = 2166136261;
  for (const c of texte) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

export function creerColonie(
  mur: HTMLElement,
  options: {
    /** Envoie la tarente du studio voir quelqu'un ; `ouvrir` est appelé quand elle est arrivée. */
    allerVoir: (m: Membre, ouvrir: () => void) => void;
  },
) {
  const colonie = mur.querySelector<HTMLElement>('[data-colonie]');
  const carte = colonie?.querySelector<HTMLElement>('[data-carte-membre]');
  const membres: Membre[] = colonie
    ? [...colonie.querySelectorAll<HTMLElement>('[data-membre], [data-membre-libre]')].map((el) => ({
        el,
        cible: el.querySelector<HTMLElement>('button, a')!,
        id: el.dataset.id ?? 'et-toi',
        position: pt(-999, -999),
        libre: el.hasAttribute('data-membre-libre'),
      }))
    : [];
  const personnes = membres.filter((m) => !m.libre);
  const lampes = () => [...mur.querySelectorAll<HTMLElement>('[data-lampe]')];
  let ouvert: Membre | null = null;
  let epingle = false;
  let minuteur = 0;

  // ─── Placement ────────────────────────────────────────────────────
  /**
   * Place chaque tarente dans la zone [marge, largeur - marge] × [haut, bas], loin des lampes
   * (de leur applique, de leur plaque et de l'endroit où l'on s'arrête dessous) et des zones interdites.
   */
  function placer(largeur: number, haut: number, bas: number, positionsLampes: Pt[], interdits: Rect[], depart: Pt) {
    const marge = 50;
    // On évite aussi l'endroit où la tarente du studio attend au début.
    const placees: Pt[] = [...positionsLampes, depart];
    const pres = (p: Pt) =>
      positionsLampes.some((l) => {
        const dx = Math.abs(p.x - l.x);
        const dy = p.y - l.y;
        return (dx < 170 && dy > -70 && dy < 70) || (dx < 80 && dy > -70 && dy < 160);
      }) || interdits.some((r) => p.x > r.x - 40 && p.x < r.x + r.l + 40 && p.y > r.y - 40 && p.y < r.y + r.h + 40);

    // La place libre en dernier : les personnes choisissent d'abord leur coin.
    const ordre = [...personnes].sort((a, b) => a.id.localeCompare(b.id));
    ordre.push(...membres.filter((m) => m.libre));
    for (const m of ordre) {
      const alea = hasardGraine(empreinte(m.id));
      let meilleure = pt(marge, bas);
      let meilleurScore = -Infinity;
      for (let essai = 0; essai < 150; essai++) {
        // « Et toi ? » essaie d'abord de descendre le mur, tout en bas, à l'écart du milieu
        // (la tarente et le lien du bas) ; s'il n'y a pas de place libre en bas (écran étroit),
        // il se pose ailleurs, comme les autres.
        const enBas = m.libre && essai < 75;
        const p = enBas
          ? pt(marge + alea() * (largeur - 2 * marge), bas + 40)
          : pt(marge + alea() * (largeur - 2 * marge), haut + alea() * Math.max(1, bas - haut));
        if (enBas && Math.abs(p.x - largeur / 2) < 110) continue;
        // Trop près d'une lampe : seulement si on ne trouve vraiment rien d'autre (écran étroit).
        const proche = Math.min(Infinity, ...placees.map((q) => distance(p, q))) - (pres(p) ? 1000 : 0);
        if (proche >= R.MEMBRE_ECART) {
          meilleure = p;
          break;
        }
        if (proche > meilleurScore) {
          meilleurScore = proche;
          meilleure = p;
        }
      }
      placees.push(meilleure);
      m.position = meilleure;
      m.el.style.setProperty('--x', `${meilleure.x.toFixed(0)}px`);
      m.el.style.setProperty('--y', `${meilleure.y.toFixed(0)}px`);
      // Une tarente au mur peut regarder dans n'importe quelle direction.
      m.el.style.setProperty('--angle', m.libre ? '180deg' : `${Math.round(alea() * 360)}deg`);
    }
  }

  // ─── Découverte ───────────────────────────────────────────────────
  const decouvrir = (m: Membre) => m.el.classList.add('decouverte');
  const estDecouvert = (m: Membre) => m.el.classList.contains('decouverte');

  /** Appelé à chaque pas de la tarente du studio : elle découvre celles qu'elle frôle. */
  function approcher(p: Pt) {
    for (const m of personnes) if (!estDecouvert(m) && distance(p, m.position) < R.DECOUVERTE_RAYON) decouvrir(m);
  }

  // ─── La carte ─────────────────────────────────────────────────────
  function ouvrir(m: Membre, epingler: boolean) {
    clearTimeout(minuteur);
    decouvrir(m);
    if (ouvert === m) {
      epingle ||= epingler;
      return;
    }
    fermer();
    const source = document.getElementById(`personne-${m.id}`);
    if (!source || !carte) return;

    // Copie de la carte de la liste, sans ses identifiants (ils doivent rester uniques).
    const copie = source.cloneNode(true) as HTMLElement;
    copie.removeAttribute('id');
    copie.removeAttribute('aria-labelledby');
    copie.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
    copie.querySelector('h3')?.setAttribute('id', 'carte-membre-titre');
    carte.setAttribute('aria-labelledby', 'carte-membre-titre');
    carte.replaceChildren(copie);

    // À côté de sa tarente (au-dessus, sinon en dessous), sans sortir du mur.
    carte.hidden = false;
    const l = carte.offsetWidth;
    const h = carte.offsetHeight;
    const { x, y } = m.position;
    const cx = Math.max(16, Math.min(x - l / 2, mur.clientWidth - l - 16));
    const cy = y - 50 - h > 16 ? y - 50 - h : Math.min(y + 56, mur.clientHeight - h - 16);
    carte.style.setProperty('--cx', `${cx.toFixed(0)}px`);
    carte.style.setProperty('--cy', `${cy.toFixed(0)}px`);

    m.cible.setAttribute('aria-expanded', 'true');
    ouvert = m;
    epingle = epingler;

    // Ses projets s'allument plus fort, les autres s'estompent.
    mur.dataset.personne = m.id;
    for (const lampe of lampes()) lampe.classList.toggle('mise-en-avant', (lampe.dataset.equipe ?? '').split(' ').includes(m.id));
  }

  function fermer(rendreLeFocus = false) {
    clearTimeout(minuteur);
    if (!ouvert || !carte) return;
    const m = ouvert;
    ouvert = null;
    epingle = false;
    carte.hidden = true;
    carte.replaceChildren();
    m.cible.setAttribute('aria-expanded', 'false');
    delete mur.dataset.personne;
    for (const l of lampes()) l.classList.remove('mise-en-avant');
    if (rendreLeFocus) m.cible.focus();
  }

  /** Fermeture un peu retardée : le temps de passer de la tarente à sa carte. */
  const bientotFermer = () => {
    if (epingle) return;
    clearTimeout(minuteur);
    minuteur = window.setTimeout(() => fermer(), 250);
  };
  const resteDedans = (cible: EventTarget | null) =>
    cible instanceof Node && (!!carte?.contains(cible) || personnes.some((m) => m.el.contains(cible)));

  for (const m of personnes) {
    const b = m.cible;
    // Survol à la souris : seulement pour celles déjà découvertes (les autres, il faut aller les voir).
    b.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && estDecouvert(m) && ouvrir(m, false));
    b.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && bientotFermer());
    // Focus au clavier : la carte s'ouvre tout de suite, et la tarente du studio y va.
    b.addEventListener('focus', () => {
      if (!b.matches(':focus-visible')) return;
      ouvrir(m, false);
      options.allerVoir(m, () => {});
    });
    b.addEventListener('blur', (e) => !resteDedans(e.relatedTarget) && bientotFermer());
    b.addEventListener('click', (e) => {
      if (ouvert === m && epingle) return fermer();
      // Au clavier, tout de suite ; à la souris ou au doigt, quand elle est arrivée.
      if (e.detail === 0) return ouvrir(m, true);
      if (ouvert !== m) fermer();
      options.allerVoir(m, () => ouvrir(m, true));
    });
  }
  // « Et toi ? » : la tarente du studio fait aussi le déplacement, puis le lien mène à la section.
  for (const m of membres.filter((x) => x.libre)) {
    m.cible.addEventListener('focus', () => m.cible.matches(':focus-visible') && options.allerVoir(m, () => {}));
  }
  carte?.addEventListener('pointerenter', () => clearTimeout(minuteur));
  carte?.addEventListener('pointerleave', bientotFermer);
  carte?.addEventListener('focusout', (e) => !resteDedans(e.relatedTarget) && bientotFermer());
  mur.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && ouvert) fermer(true);
  });

  return {
    nombre: personnes.length,
    placer,
    approcher,
    fermer: () => fermer(),
    /** Les personnes pas encore découvertes (pour les insectes guides). */
    cachees: () => personnes.filter((m) => !estDecouvert(m)),
    libre: () => membres.find((m) => m.libre) ?? null,
  };
}
