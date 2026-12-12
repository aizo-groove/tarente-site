/**
 * La fiche d'un projet, qui s'ouvre à côté de sa lampe.
 *
 * Elle ne contient pas de HTML à elle : on copie la carte du projet déjà présente
 * dans la liste (plus bas dans la page). Une seule source, donc rien à maintenir en double.
 */
import type { Lampe } from './lampes';

export interface Fiche {
  ouvrir(lampe: Lampe, prendreLeFocus: boolean): void;
  fermer(rendreLeFocus?: boolean): void;
  readonly ouverte: Lampe | null;
  /** Appelé à chaque ouverture (pour le carnet de chasse, plus tard). */
  quandOuverte?: (lampe: Lampe) => void;
}

export function creerFiche(mur: HTMLElement): Fiche {
  const panneau = mur.querySelector<HTMLElement>('[data-fiche]')!;
  const contenu = panneau.querySelector<HTMLElement>('[data-fiche-contenu]')!;
  const fermerBtn = panneau.querySelector<HTMLButtonElement>('[data-fiche-fermer]')!;
  let ouverte: Lampe | null = null;

  const fiche: Fiche = {
    get ouverte() {
      return ouverte;
    },

    ouvrir(lampe, prendreLeFocus) {
      if (ouverte) ouverte.bouton.setAttribute('aria-expanded', 'false');
      const source = document.getElementById(`projet-${lampe.id}`);
      if (!source) return;

      // Copie de la carte, sans ses identifiants (ils doivent rester uniques dans la page).
      const copie = source.cloneNode(true) as HTMLElement;
      copie.removeAttribute('id');
      copie.removeAttribute('aria-labelledby');
      copie.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
      copie.querySelector('h3')?.setAttribute('id', 'fiche-titre');
      copie.querySelectorAll('details').forEach((d) => (d.open = true));
      contenu.replaceChildren(copie);

      // À côté de la lampe : à gauche si la lampe est dans la moitié droite du mur.
      const largeurMur = mur.clientWidth;
      const largeurFiche = Math.min(360, largeurMur - 32);
      const { x, y } = lampe.position;
      const aGauche = x > largeurMur / 2;
      const gauche = aGauche ? x - 60 - largeurFiche : x + 60;
      panneau.style.setProperty('--fx', `${Math.max(16, Math.min(gauche, largeurMur - largeurFiche - 16))}px`);
      panneau.style.setProperty('--fy', `${Math.max(16, y - 80)}px`);
      panneau.style.setProperty('--fl', `${largeurFiche}px`);

      panneau.hidden = false;
      // Si elle dépasse en bas du mur, on la remonte.
      const depasse = panneau.offsetTop + panneau.offsetHeight - (mur.clientHeight - 16);
      if (depasse > 0) panneau.style.setProperty('--fy', `${Math.max(16, y - 80 - depasse)}px`);

      lampe.bouton.setAttribute('aria-expanded', 'true');
      ouverte = lampe;
      if (prendreLeFocus) panneau.focus();
      fiche.quandOuverte?.(lampe);
    },

    fermer(rendreLeFocus = false) {
      if (!ouverte) return;
      const lampe = ouverte;
      ouverte = null;
      panneau.hidden = true;
      contenu.replaceChildren();
      lampe.bouton.setAttribute('aria-expanded', 'false');
      if (rendreLeFocus) lampe.bouton.focus({ preventScroll: true });
    },
  };

  fermerBtn.addEventListener('click', () => fiche.fermer(true));
  mur.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && ouverte) {
      e.stopPropagation();
      fiche.fermer(true);
    }
  });

  return fiche;
}
