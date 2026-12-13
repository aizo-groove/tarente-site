/**
 * Bascule entre le mur et la vue liste. Le choix est mémorisé dans le navigateur.
 * Le choix par défaut (avant tout clic) est fait dans <head>, pour éviter un flash :
 * liste d'office sur très petit écran, appareil lent ou mouvement réduit.
 */
export const CLE_VUE = 'tarente-vue';

export type Vue = 'mur' | 'liste';

export function vueActuelle(): Vue {
  return document.documentElement.dataset.vue === 'liste' ? 'liste' : 'mur';
}

export const CLE_THEME = 'tarente-theme';

/** Les boutons de thème (la lune du mur, le bouton de la vue liste) : Nuit par défaut ou Jour, mémorisé. */
export function brancherTheme(boutons: HTMLButtonElement[]) {
  const racine = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  const afficher = () => {
    const jour = racine.dataset.theme === 'jour';
    for (const bouton of boutons) {
      bouton.setAttribute('aria-pressed', String(jour));
      bouton.title = jour ? 'Revenir à la nuit' : 'Passer au jour';
    }
    meta?.setAttribute('content', jour ? '#F6F2E9' : '#0E1411');
  };
  for (const bouton of boutons) bouton.addEventListener('click', () => {
    const jour = racine.dataset.theme !== 'jour';
    if (jour) racine.dataset.theme = 'jour';
    else delete racine.dataset.theme;
    try {
      localStorage.setItem(CLE_THEME, jour ? 'jour' : 'nuit');
    } catch {
      /* navigation privée : on ne mémorise pas */
    }
    afficher();
  });
  afficher();
}

export function brancherBascule(boutons: HTMLButtonElement[], quandMur: () => void) {
  const afficher = () => {
    const vue = vueActuelle();
    for (const b of boutons) {
      b.textContent = vue === 'mur' ? 'Voir en liste' : 'Voir le mur';
    }
  };

  for (const b of boutons) {
    b.addEventListener('click', () => {
      const vue: Vue = vueActuelle() === 'mur' ? 'liste' : 'mur';
      document.documentElement.dataset.vue = vue;
      try {
        localStorage.setItem(CLE_VUE, vue);
      } catch {
        /* navigation privée : tant pis, on ne mémorise pas */
      }
      afficher();
      window.scrollTo({ top: 0 });
      if (vue === 'mur') quandMur();
      b.focus();
    });
  }
  afficher();
}
