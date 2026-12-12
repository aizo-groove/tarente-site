/**
 * Visite guidée : la tarente fait le tour des lampes, une par une, comme un diaporama vivant.
 * Le bouton « Passer » est visible pendant toute la visite ; un clic sur le mur ou Échap l'arrêtent aussi.
 */
import * as R from './reglages';
import type { Lampe } from './lampes';

interface Options {
  lampes: () => Lampe[];
  /** Envoie la tarente à une lampe ; résolu à l'ouverture de la fiche (false si interrompu). */
  aller: (lampe: Lampe) => Promise<boolean>;
  fermerFiche: () => void;
  boutonGuide: HTMLButtonElement;
  boutonPasser: HTMLButtonElement;
}

export function creerVisite({ lampes, aller, fermerFiche, boutonGuide, boutonPasser }: Options) {
  let tour = 0; // change à chaque visite : une visite arrêtée ne reprend jamais
  let enCours = false;
  let minuteur = 0;

  const attendre = (ms: number) =>
    new Promise<void>((ok) => {
      minuteur = window.setTimeout(ok, ms);
    });

  async function demarrer() {
    const moi = ++tour;
    enCours = true;
    boutonPasser.hidden = false;
    boutonGuide.setAttribute('aria-pressed', 'true');
    for (const lampe of lampes()) {
      if (moi !== tour) return;
      const arrivee = await aller(lampe);
      if (moi !== tour || !arrivee) return arreter();
      await attendre(R.VISITE_DUREE);
      if (moi !== tour) return;
      fermerFiche();
    }
    arreter();
  }

  function arreter() {
    if (!enCours) return;
    tour++;
    enCours = false;
    clearTimeout(minuteur);
    boutonPasser.hidden = true;
    boutonGuide.setAttribute('aria-pressed', 'false');
  }

  boutonGuide.addEventListener('click', () => (enCours ? arreter() : demarrer()));
  boutonPasser.addEventListener('click', () => {
    arreter();
    boutonGuide.focus();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') arreter();
  });

  return {
    arreter,
    get enCours() {
      return enCours;
    },
  };
}
