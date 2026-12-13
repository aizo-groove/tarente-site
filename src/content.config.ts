/**
 * Schémas du contenu du site.
 *
 * Chaque projet, chaque personne et chaque texte est un fichier Markdown.
 * Si un champ manque ou est mal écrit, `npm run build` s'arrête avec un
 * message qui dit quel fichier et quel champ corriger.
 *
 * Les fichiers dont le nom commence par « _ » (comme `_modele.md`) sont ignorés.
 */
import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { MATURITES } from './lib/maturite';

/** Ne prend que les fichiers .md qui ne commencent pas par « _ ». */
const fichiers = (dossier: string) =>
  glob({ pattern: '**/[^_]*.md', base: `./src/content/${dossier}` });

const couleur = z.enum(['lime', 'corail', 'lagon'], {
  error: 'doit valoir "lime", "corail" ou "lagon"',
});

const lien = z.object({
  label: z.string().min(1, 'le lien doit avoir un "label" (le texte affiché)'),
  url: z.url('doit être une adresse complète, qui commence par https://'),
});

const projets = defineCollection({
  loader: fichiers('projets'),
  schema: ({ image }) =>
    z
      .object({
        titre: z.string().min(1),
        numero: z
          .string()
          .regex(/^T40-\d{3}$/, 'doit suivre le format T40-XXX, par exemple T40-007'),
        maturite: z.enum(Object.keys(MATURITES) as [keyof typeof MATURITES], {
          error: `doit valoir l'une de ces valeurs : ${Object.keys(MATURITES).join(', ')}`,
        }),
        debut: z.coerce.date(),
        mise_a_jour: z.coerce.date(),
        resume: z.string().min(1),
        technos: z.array(z.string()).default([]),
        equipe: z.array(reference('equipe')).default([]),
        liens: z.array(lien).default([]),
        image: image().optional(),
        image_alt: z.string().optional(),
        ambiance: couleur.default('lime'),
      })
      .refine((p) => !p.image || p.image_alt, {
        message: 'une image doit avoir un "image_alt" (sa description pour les lecteurs d\'écran)',
        path: ['image_alt'],
      }),
});

const equipe = defineCollection({
  loader: fichiers('equipe'),
  schema: z.object({
    prenom: z.string().min(1),
    aime: z.string().min(1),
    phrase: z.string().min(1),
    couleur,
    liens: z.array(lien).default([]),
  }),
});

const textes = defineCollection({
  loader: fichiers('textes'),
  schema: z.object({
    titre: z.string().optional(),
    /** Pour le texte « studio » : ce qu'on propose, une carte par ligne. */
    offres: z
      .array(z.object({ titre: z.string(), texte: z.string() }), {
        error: 'chaque offre a un « titre » et un « texte »',
      })
      .optional(),
    /** Pour le texte « studio » : le libellé du bouton de contact. */
    appel: z.string().optional(),
  }),
});

export const collections = { projets, equipe, textes };
