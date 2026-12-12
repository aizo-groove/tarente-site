/**
 * L'échelle de maturité des projets, nommée d'après la vie de la tarente.
 * On affiche toujours le nom ET sa signification en clair.
 */
export const MATURITES = {
  oeuf: { nom: 'Œuf', sens: 'Idée, rien de montrable encore', empreintes: 1 },
  eclosion: { nom: 'Éclosion', sens: 'Prototype, maquette ou démo', empreintes: 2 },
  jeune: { nom: 'Jeune', sens: 'En développement actif, version partielle', empreintes: 3 },
  adulte: { nom: 'Adulte', sens: 'Sorti, publié, utilisable', empreintes: 4 },
  mue: { nom: 'Mue', sens: 'Sorti, en refonte ou nouvelle version', empreintes: 4 },
  sommeil: { nom: 'Sommeil', sens: 'En pause ou archivé', empreintes: 0 },
} as const;

export type Maturite = keyof typeof MATURITES;

/** Ordre d'affichage de la légende et des filtres. */
export const ORDRE_MATURITES = Object.keys(MATURITES) as Maturite[];
