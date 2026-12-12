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
