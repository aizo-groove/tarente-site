/**
 * Tous les réglages du mouvement de la tarente, au même endroit.
 * Les distances sont en pixels, les durées en millisecondes.
 * Change une valeur, enregistre : la page se recharge toute seule en local.
 */

/** Taille de la tarente : 1 = taille du logo (120 px de haut). */
export const ECHELLE = 0.7;

// ─── Sprint et arrêt net ──────────────────────────────────────────────
/** Vitesse de pointe d'un sprint. */
export const VITESSE_SPRINT = 420;
/** Temps pour atteindre la vitesse de pointe (très court : départ explosif). */
export const DUREE_DEMARRAGE = 60;
/** Longueur d'un sprint, tirée au hasard entre ces deux valeurs. */
export const SPRINT_MIN = 70;
export const SPRINT_MAX = 220;
/** Immobilité totale entre deux sprints, tirée au hasard entre ces deux valeurs. */
export const PAUSE_MIN = 160;
export const PAUSE_MAX = 620;
/** Vitesse de virage pendant un sprint (radians par seconde). */
export const VIRAGE = 11;
/** En dessous de cette distance, la tarente considère qu'elle est arrivée. */
export const ARRIVEE = 6;

// ─── Demi-tour sur place ──────────────────────────────────────────────
/** Au-delà de cet angle (radians, ~65°), elle pivote sur place avant de courir. */
export const PIVOT_SEUIL = 1.15;
/** Vitesse du pivot (radians par seconde) : un demi-tour en ~0,35 s. */
export const PIVOT_VITESSE = 9;
/** Pendant un pivot, la queue suit avec ce retard (1 = elle tourne autant que la tête). */
export const PIVOT_QUEUE = 0.55;

// ─── Tête ─────────────────────────────────────────────────────────────
/** Angle maximum de la tête par rapport au corps (radians, ~45°). */
export const TETE_ANGLE_MAX = 0.8;
/** Durée du coup de tête vers la prochaine destination. */
export const TETE_DUREE = 90;

// ─── Pattes ───────────────────────────────────────────────────────────
/** Longueur d'une foulée, en unités du logo. */
export const FOULEE = 30;
/** Durée minimale et maximale d'un pas (une paire de pattes en l'air). */
export const PAS_MIN = 35;
export const PAS_MAX = 110;
/** Longueur de chaque moitié de patte (bras + avant-bras), en unités du logo. */
export const PATTE_AVANT = 14;
export const PATTE_ARRIERE = 13;
/** Ondulation du corps pendant la course, en unités du logo. */
export const ONDULATION = 4;

// ─── Clavier ──────────────────────────────────────────────────────────
/** Avec les flèches : distance visée devant la tarente tant que la touche est enfoncée. */
export const DISTANCE_FLECHE = 140;
/** Marge entre la tarente et le bord du mur. */
export const MARGE_BORD = 40;

// ─── Lampes ───────────────────────────────────────────────────────────
/** Espace visé autour de chaque lampe : le mur s'agrandit s'il y a beaucoup de projets. */
export const LAMPE_ESPACE = 190;
/** Distance minimale entre deux lampes. */
export const LAMPE_ECART_MIN = 150;
/** Hauteur réservée en bas du mur (point de départ de la tarente, lien vers la liste). */
export const RESERVE_BAS = 150;
/** Où la tarente s'arrête sous une lampe (distance entre l'applique et sa tête). */
export const SOUS_LAMPE = 88;
/** Si elle n'est pas arrivée au bout de ce délai, la fiche s'ouvre quand même. */
export const FICHE_DELAI_MAX = 3000;

// ─── Colonie ──────────────────────────────────────────────────────────
/** Distance minimale entre une tarente de la colonie et une lampe ou une autre tarente. */
export const MEMBRE_ECART = 140;
/** La tarente du studio découvre une personne cachée quand elle passe à moins de cette distance. */
export const DECOUVERTE_RAYON = 110;
/** Où elle s'arrête quand on l'envoie voir quelqu'un (distance entre les deux). */
export const PRES_DU_MEMBRE = 56;

// ─── Thème Jour ───────────────────────────────────────────────────────
/** En plein jour, la tarente s'endort (des « z » s'envolent) après ce délai d'immobilité. */
export const SIESTE_DELAI = 2500;

// ─── Visite guidée ────────────────────────────────────────────────────
/** Temps passé sur chaque fiche pendant la visite guidée. */
export const VISITE_DUREE = 7000;

// ─── Jeu ──────────────────────────────────────────────────────────────
/** Papillons qui tournent autour d'une lampe, selon sa maturité. */
export const PAPILLONS: Record<string, number> = {
  oeuf: 1,
  eclosion: 1,
  jeune: 2,
  adulte: 3,
  mue: 2,
  sommeil: 0,
};
/** Empreintes laissées derrière elle : combien à la fois (la charte dit 5 max) et combien de temps. */
export const TRACES_MAX = 5;
export const TRACE_DUREE = 1400;
/** Insectes guides : après combien de temps sans rien faire un moucheron vient l'appâter. */
export const GUIDE_DELAI = 9000;
/** Quand tout a été vu, ils se font rares. */
export const GUIDE_DELAI_FIN = 45000;
/** Durée d'affichage des petits messages (sauf la récompense finale, qui reste). */
export const MESSAGE_DUREE = 7000;
/** Œuf de Pâques : nombre de tarentes qui traversent le mur. */
export const QUARANTE = 40;
