/**
 * La colonie : au survol, au focus ou au tap sur une petite tarente, sa carte s'ouvre
 * et les lampes des projets auxquels la personne a participé s'allument plus fort.
 *
 * La carte copie celle de la liste (plus bas dans la page) : une seule source.
 * Survol et focus l'ouvrent pour un instant ; un clic ou un tap l'épingle jusqu'au prochain clic.
 */

export function creerColonie(mur: HTMLElement) {
  const colonie = mur.querySelector<HTMLElement>('[data-colonie]');
  const carte = colonie?.querySelector<HTMLElement>('[data-carte-membre]');
  if (!colonie || !carte) return { fermer: () => {} };

  const membres = [...colonie.querySelectorAll<HTMLElement>('[data-membre]')];
  const lampes = () => [...mur.querySelectorAll<HTMLElement>('[data-lampe]')];
  let ouvert: HTMLElement | null = null;
  let epingle = false;
  let minuteur = 0;

  const bouton = (m: HTMLElement) => m.querySelector('button')!;

  function ouvrir(m: HTMLElement, epingler: boolean) {
    clearTimeout(minuteur);
    if (ouvert === m) {
      epingle ||= epingler;
      return;
    }
    fermer();
    const id = m.dataset.id!;
    const source = document.getElementById(`personne-${id}`);
    if (!source) return;

    // Copie de la carte de la liste, sans ses identifiants (ils doivent rester uniques).
    const copie = source.cloneNode(true) as HTMLElement;
    copie.removeAttribute('id');
    copie.removeAttribute('aria-labelledby');
    copie.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
    copie.querySelector('h3')?.setAttribute('id', 'carte-membre-titre');
    carte!.setAttribute('aria-labelledby', 'carte-membre-titre');
    carte!.replaceChildren(copie);

    // Au-dessus de sa tarente, sans sortir de l'écran.
    carte!.hidden = false;
    const c = colonie!.getBoundingClientRect();
    const r = m.getBoundingClientRect();
    const largeur = carte!.offsetWidth;
    const centre = r.left + r.width / 2 - c.left;
    carte!.style.setProperty('--cx', `${Math.max(16, Math.min(centre - largeur / 2, c.width - largeur - 16))}px`);

    bouton(m).setAttribute('aria-expanded', 'true');
    ouvert = m;
    epingle = epingler;

    // Ses projets s'allument plus fort, les autres s'estompent.
    mur.dataset.personne = id;
    for (const l of lampes()) l.classList.toggle('mise-en-avant', (l.dataset.equipe ?? '').split(' ').includes(id));
  }

  function fermer(rendreLeFocus = false) {
    clearTimeout(minuteur);
    if (!ouvert) return;
    const m = ouvert;
    ouvert = null;
    epingle = false;
    carte!.hidden = true;
    carte!.replaceChildren();
    bouton(m).setAttribute('aria-expanded', 'false');
    delete mur.dataset.personne;
    for (const l of lampes()) l.classList.remove('mise-en-avant');
    if (rendreLeFocus) bouton(m).focus();
  }

  /** Fermeture un peu retardée : le temps de passer de la tarente à sa carte. */
  const bientotFermer = () => {
    if (epingle) return;
    clearTimeout(minuteur);
    minuteur = window.setTimeout(() => fermer(), 250);
  };
  const resteDedans = (cible: EventTarget | null) =>
    cible instanceof Node && (carte!.contains(cible) || membres.some((m) => m.contains(cible)));

  for (const m of membres) {
    const b = bouton(m);
    b.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && ouvrir(m, false));
    b.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && bientotFermer());
    b.addEventListener('focus', () => ouvrir(m, false));
    b.addEventListener('blur', (e) => !resteDedans(e.relatedTarget) && bientotFermer());
    b.addEventListener('click', () => {
      if (ouvert === m && epingle) fermer();
      else ouvrir(m, true);
    });
  }
  carte.addEventListener('pointerenter', () => clearTimeout(minuteur));
  carte.addEventListener('pointerleave', bientotFermer);
  carte.addEventListener('focusout', (e) => !resteDedans(e.relatedTarget) && bientotFermer());
  mur.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && ouvert) fermer(true);
  });

  return { fermer: () => fermer() };
}
