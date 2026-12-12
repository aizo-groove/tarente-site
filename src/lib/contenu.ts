/**
 * Lecture du contenu, avec les vérifications que le schéma ne peut pas faire
 * seul (numéros T40 uniques) et les liens entre projets et personnes.
 */
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

export type Projet = CollectionEntry<'projets'>;
export type Personne = CollectionEntry<'equipe'>;

/**
 * Tous les projets : les plus récemment mis à jour d'abord, ceux en sommeil à la fin.
 * Arrête le build si deux projets ont le même numéro T40.
 */
export async function chargerProjets(): Promise<Projet[]> {
  const projets = await getCollection('projets');

  const vus = new Map<string, string>();
  for (const p of projets) {
    const deja = vus.get(p.data.numero);
    if (deja) {
      throw new Error(
        `Deux projets ont le même numéro ${p.data.numero} : « ${deja}.md » et « ${p.id}.md ». ` +
          'Chaque projet doit avoir son propre numéro T40.',
      );
    }
    vus.set(p.data.numero, p.id);
  }

  return projets.sort((a, b) => {
    const dormeA = a.data.maturite === 'sommeil' ? 1 : 0;
    const dormeB = b.data.maturite === 'sommeil' ? 1 : 0;
    if (dormeA !== dormeB) return dormeA - dormeB;
    return b.data.mise_a_jour.getTime() - a.data.mise_a_jour.getTime();
  });
}

/** Toutes les personnes, par ordre alphabétique de prénom. */
export async function chargerEquipe(): Promise<Personne[]> {
  const equipe = await getCollection('equipe');
  return equipe.sort((a, b) => a.data.prenom.localeCompare(b.data.prenom, 'fr'));
}

/** Les projets auxquels une personne a participé. */
export function projetsDe(personne: Personne, projets: Projet[]): Projet[] {
  return projets.filter((p) => p.data.equipe.some((ref) => ref.id === personne.id));
}

/** Toutes les technos citées, sans doublon, triées. */
export function toutesLesTechnos(projets: Projet[]): string[] {
  const set = new Set(projets.flatMap((p) => p.data.technos));
  return [...set].sort((a, b) => a.localeCompare(b, 'fr'));
}

/** Un texte de `src/content/textes/`. */
export async function texte(id: string) {
  const t = await getEntry('textes', id);
  if (!t) throw new Error(`Le texte « src/content/textes/${id}.md » est introuvable.`);
  return t;
}

/** Transforme un libellé en identifiant utilisable dans le HTML. */
export const slug = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const formatMois = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' });
/** « novembre 2026 » */
export const mois = (d: Date) => formatMois.format(d);
