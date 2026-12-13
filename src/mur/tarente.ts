/**
 * La tarente du studio : le symbole du logo, découpé en morceaux et animé par code.
 *
 * Comment elle bouge :
 * - Son corps suit le chemin parcouru par sa tête (comme un train suit ses rails) :
 *   on garde la « trace » des dernières positions de la tête, et chaque point du corps
 *   et de la queue est placé plus loin sur cette trace.
 * - Elle avance par sprints vifs, s'arrête net, reste parfaitement immobile, tourne
 *   la tête vers sa destination, puis repart.
 * - Si sa destination est sur le côté ou derrière elle, elle pivote d'abord sur place
 *   (le corps se courbe, la queue suit en retard), au lieu de tourner en rond.
 * - Ses pieds restent collés au mur. Quand le corps s'est trop éloigné d'un pied,
 *   la paire diagonale (avant gauche + arrière droite, ou avant droite + arrière gauche)
 *   se soulève et se repose plus loin, en alternance.
 * - Chaque patte a une longueur fixe et se plie au coude ou au genou : elle ne s'étire jamais.
 *
 * Toutes les mesures du corps sont celles de `brand/logo/tarente-mark.svg`
 * (« unités du logo »), multipliées par ECHELLE.
 */
import * as R from './reglages';
import {
  angleCourt,
  angleDe,
  borne,
  dans,
  direction,
  distance,
  f,
  fois,
  hasard,
  mix,
  moins,
  normaliser,
  plus,
  repere,
  type Pt,
  type Repere,
} from './vecteur';

const E = R.ECHELLE;
const SVG = 'http://www.w3.org/2000/svg';

// ─── Anatomie, en unités du logo, mesurée le long de la colonne depuis le centre de la tête ───
const S_EPAULES = 11;
const S_MILIEU = 30;
const S_HANCHES = 49;
const S_FIN_CORPS = 57;
const S_BOUT_QUEUE = 104;
const LONGUEUR_TRACE = (S_BOUT_QUEUE + 10) * E;

/**
 * Épaisseur du corps et de la queue à `s` unités derrière la tête : celle du logo (15) jusqu'aux
 * hanches, puis la queue s'affine en douceur jusqu'à sa pointe.
 */
const EPAISSEUR_CORPS = 15;
const EPAISSEUR_POINTE = 3.5;
function epaisseur(s: number): number {
  if (s <= S_FIN_CORPS) return EPAISSEUR_CORPS;
  const t = Math.min(1, (s - S_FIN_CORPS) / (S_BOUT_QUEUE - S_FIN_CORPS));
  return EPAISSEUR_POINTE + (EPAISSEUR_CORPS - EPAISSEUR_POINTE) * Math.pow(1 - t, 1.3);
}

/** La tête du logo : ovale et deux yeux (évidés), centrée sur (60, 29). */
const TETE_D =
  'M45 29 a15 13 0 1 0 30 0 a15 13 0 1 0 -30 0 Z M48.6 25 a2.8 2.8 0 1 0 5.6 0 a2.8 2.8 0 1 0 -5.6 0 Z M65.8 25 a2.8 2.8 0 1 0 5.6 0 a2.8 2.8 0 1 0 -5.6 0 Z';

/** Doigts du côté gauche, relatifs à la base du pied, dans le repère du logo (x à droite, y vers l'arrière). */
const DOIGTS_AVANT: [number, number][] = [
  [-8, 2.9],
  [-7.4, -4.2],
  [-1.5, -8.4],
];
const DOIGTS_ARRIERE: [number, number][] = [
  [-1.2, 6.9],
  [-6.1, 3.5],
  [-6.6, -2.4],
];

interface Anatomie {
  avant: boolean;
  /** -1 gauche, +1 droite */
  cote: -1 | 1;
  /** Paire diagonale : 0 = avant gauche + arrière droite, 1 = avant droite + arrière gauche. */
  paire: 0 | 1;
}

interface Patte extends Anatomie {
  /** Longueur d'une moitié de patte, en pixels. */
  segment: number;
  pose: Pt;
  angle: number;
  enLair: boolean;
  depart: Pt;
  t: number;
  duree: number;
  trait: SVGPathElement;
  /** Avant seulement : la barre des épaules (le haut du T du logo), plus épaisse que la patte. */
  barre: SVGPathElement | null;
  doigts: SVGPathElement;
  pelotes: SVGPathElement;
}

type Etat = 'arret' | 'pivot' | 'sprint';

export class Tarente {
  /** Positions passées de la tête, de la plus récente à la plus ancienne. */
  private trace: Pt[] = [];
  private cap = -Math.PI / 2;
  private vitesse = 0;
  private etat: Etat = 'arret';
  private pause = 0;
  private sprintRestant = 0;
  private cible: Pt | null = null;
  /** Ce qu'elle regarde quand elle est arrêtée sans destination (une lampe, par exemple). */
  private regard: Pt | null = null;
  private teteDecalage = 0;
  private parcouru = 0;
  private dernierePaire: 0 | 1 = 1;
  private pattes: Patte[] = [];

  /** Appelé chaque fois qu'un pied se pose (pour laisser des empreintes). */
  quandPose?: (pied: Pt, angle: number, avant: boolean) => void;

  /** Le corps et la queue, d'un seul tenant : une silhouette pleine qui s'affine. */
  private corps: SVGPathElement;
  private tete: SVGPathElement;

  constructor(calque: SVGGElement, depart: Pt, cap = -Math.PI / 2) {
    const chemin = (classe: string) => {
      const el = document.createElementNS(SVG, 'path');
      el.setAttribute('class', classe);
      return el;
    };

    // Ordre de dessin : pattes, corps, tête.
    const anatomies: Anatomie[] = [
      { avant: true, cote: -1, paire: 0 },
      { avant: true, cote: 1, paire: 1 },
      { avant: false, cote: -1, paire: 1 },
      { avant: false, cote: 1, paire: 0 },
    ];
    for (const a of anatomies) {
      const p: Patte = {
        ...a,
        segment: (a.avant ? R.PATTE_AVANT : R.PATTE_ARRIERE) * E,
        pose: depart,
        angle: cap,
        enLair: false,
        depart,
        t: 0,
        duree: 0,
        trait: chemin('trait'),
        barre: a.avant ? chemin('trait') : null,
        doigts: chemin('trait'),
        pelotes: chemin('plein'),
      };
      p.trait.setAttribute('stroke-width', f((a.avant ? 8 : 7.5) * E));
      p.doigts.setAttribute('stroke-width', f((a.avant ? 3.6 : 3) * E));
      if (p.barre) p.barre.setAttribute('stroke-width', f(12 * E));
      calque.append(p.trait, p.doigts, p.pelotes);
      if (p.barre) calque.append(p.barre);
      this.pattes.push(p);
    }
    this.corps = chemin('plein');
    calque.append(this.corps);
    this.tete = chemin('plein');
    this.tete.setAttribute('d', TETE_D);
    this.tete.setAttribute('fill-rule', 'evenodd');
    calque.append(this.tete);

    this.teleporter(depart, cap);
  }

  /** Position de la tête. */
  get position(): Pt {
    return this.trace[0];
  }

  get aUneCible(): boolean {
    return this.cible !== null;
  }

  get immobile(): boolean {
    return this.etat === 'arret' && this.pattes.every((p) => !p.enLair);
  }

  /** Donne une destination (ou `null` pour s'arrêter net). */
  allerVers(cible: Pt | null, regard: Pt | null = null) {
    this.cible = cible;
    this.regard = regard;
    if (!cible && this.etat !== 'arret') this.arretNet();
  }

  /** Place la tarente d'un coup, sans animation (mouvement réduit). */
  teleporter(p: Pt, cap = this.cap) {
    this.cap = cap;
    this.cible = null;
    this.regard = null;
    this.etat = 'arret';
    this.vitesse = 0;
    this.teteDecalage = 0;
    const arriere = direction(cap + Math.PI);
    this.trace = [];
    for (let s = 0; s <= LONGUEUR_TRACE; s += 3) this.trace.push(plus(p, fois(arriere, s)));
    for (const patte of this.pattes) {
      patte.pose = this.maison(patte, 0);
      patte.angle = cap;
      patte.enLair = false;
    }
    this.dessiner();
  }

  /** Avance l'animation de `dt` millisecondes. */
  maj(dtMs: number) {
    const dt = Math.min(dtMs, 50) / 1000;
    if (this.etat === 'arret') this.majArret(dt);
    else if (this.etat === 'pivot') this.majPivot(dt);
    else this.majSprint(dt);
    this.majPattes(dt);
    this.dessiner();
  }

  // ─── Comportement ─────────────────────────────────────────────────

  private majArret(dt: number) {
    this.pause -= dt * 1000;
    const tete = this.position;

    // Pendant l'arrêt, seule la tête bouge : un coup sec vers la destination.
    let teteVoulue = this.teteDecalage;
    const vise = this.cible ?? this.regard;
    if (vise) {
      const vers = angleCourt(angleDe(moins(vise, tete)) - this.capCorps());
      teteVoulue = borne(vers, -R.TETE_ANGLE_MAX, R.TETE_ANGLE_MAX);
    }
    this.tournerTete(teteVoulue, dt);

    if (this.pause > 0 || !this.cible) return;

    // Destination sur elle-même (clic sur son corps) : elle y est déjà, elle se contente de regarder.
    const milieu = this.surTrace(S_MILIEU * E);
    if (distance(this.cible, tete) < R.ARRIVEE || distance(this.cible, milieu) < S_MILIEU * E * 1.1) {
      this.cible = null;
      return;
    }

    // Destination sur le côté ou derrière : demi-tour sur place d'abord.
    const ecart = angleCourt(angleDe(moins(this.cible, milieu)) - this.capCorps());
    const ecartTete = angleCourt(angleDe(moins(this.cible, tete)) - this.capCorps());
    if (Math.abs(ecart) > R.PIVOT_SEUIL || Math.abs(ecartTete) > R.PIVOT_SEUIL) {
      this.etat = 'pivot';
      return;
    }
    this.demarrerSprint();
  }

  private demarrerSprint() {
    if (!this.cible) return;
    const reste = distance(this.cible, this.position);
    // S'il ne resterait presque rien après ce sprint, on va jusqu'au bout.
    let longueur = hasard(R.SPRINT_MIN, R.SPRINT_MAX);
    if (reste - longueur < R.SPRINT_MIN * 0.5) longueur = reste;
    this.sprintRestant = longueur;
    this.cap = this.capCorps();
    this.etat = 'sprint';
    this.vitesse = 0;
  }

  /**
   * Demi-tour sur place : l'avant du corps tourne autour du milieu,
   * l'arrière suit avec du retard, ce qui courbe le corps en C.
   */
  private majPivot(dt: number) {
    if (!this.cible) return this.arretNet();
    this.tournerTete(0, dt);

    const milieu = this.surTrace(S_MILIEU * E);
    const ecart = angleCourt(angleDe(moins(this.cible, milieu)) - this.capCorps());
    if (Math.abs(ecart) < 0.12) return this.demarrerSprint();

    const dTheta = borne(ecart, -R.PIVOT_VITESSE * dt, R.PIVOT_VITESSE * dt);
    const tourner = (p: Pt, angle: number): Pt => {
      const v = moins(p, milieu);
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      return plus(milieu, { x: v.x * c - v.y * s, y: v.x * s + v.y * c });
    };
    let cumul = 0;
    const avant = [...this.trace];
    for (let i = 0; i < avant.length; i++) {
      if (i > 0) cumul += distance(avant[i - 1], avant[i]);
      const devant = cumul <= S_MILIEU * E;
      this.trace[i] = tourner(avant[i], devant ? dTheta : dTheta * R.PIVOT_QUEUE);
    }
    this.cap += dTheta;
  }

  private majSprint(dt: number) {
    if (!this.cible) return this.arretNet();
    const tete = this.position;
    this.tournerTete(0, dt);

    // Accélération explosive.
    this.vitesse = Math.min(R.VITESSE_SPRINT, this.vitesse + (R.VITESSE_SPRINT / R.DUREE_DEMARRAGE) * dt * 1000);

    const reste = distance(this.cible, tete);
    const ecart = angleCourt(angleDe(moins(this.cible, tete)) - this.cap);
    const virageMax = R.VIRAGE * (1 + 2 * (1 - this.vitesse / R.VITESSE_SPRINT));

    // Cible passée sur le côté, trop près pour l'attraper en courant : arrêt net, puis demi-tour.
    if (Math.abs(ecart) > R.PIVOT_SEUIL && reste < (this.vitesse / virageMax) * 2.5) {
      this.arretNet();
      this.pause = R.PAUSE_MIN * 0.5;
      return;
    }

    // Ralentir juste assez pour pouvoir tourner vers la cible sans la manquer.
    const rayonUtile = reste / (2 * Math.max(Math.abs(Math.sin(ecart)), 0.05));
    this.vitesse = Math.min(this.vitesse, Math.max(60, virageMax * rayonUtile));

    const virage = virageMax * dt;
    this.cap += borne(ecart, -virage, virage);

    const pas = this.vitesse * dt;
    if (reste <= pas + 0.5) {
      this.avancerA(this.cible);
      this.cible = null;
      return this.arretNet();
    }
    this.avancerA(plus(tete, fois(direction(this.cap), pas)));
    this.sprintRestant -= pas;
    if (this.sprintRestant <= 0) this.arretNet();
  }

  private arretNet() {
    this.etat = 'arret';
    this.vitesse = 0;
    this.pause = hasard(R.PAUSE_MIN, R.PAUSE_MAX);
  }

  private tournerTete(voulu: number, dt: number) {
    const k = 1 - Math.exp((-dt * 1000 * 3) / R.TETE_DUREE);
    this.teteDecalage += (voulu - this.teteDecalage) * k;
  }

  /** Ajoute une position de tête à la trace et oublie ce qui dépasse la queue. */
  private avancerA(p: Pt) {
    this.parcouru += distance(p, this.trace[0]);
    if (this.trace.length < 2 || distance(p, this.trace[1]) >= 2) this.trace.unshift(p);
    else this.trace[0] = p;

    let cumul = 0;
    for (let i = 1; i < this.trace.length; i++) {
      cumul += distance(this.trace[i - 1], this.trace[i]);
      if (cumul > LONGUEUR_TRACE) {
        this.trace.length = i + 1;
        break;
      }
    }
  }

  // ─── Colonne vertébrale ───────────────────────────────────────────

  /** Point de la trace à `s` pixels derrière la tête. */
  private surTrace(s: number): Pt {
    let reste = Math.max(0, s);
    for (let i = 1; i < this.trace.length; i++) {
      const a = this.trace[i - 1];
      const b = this.trace[i];
      const l = distance(a, b);
      if (reste <= l && l > 0) return mix(a, b, reste / l);
      reste -= l;
    }
    // Au-delà de la trace : on prolonge en ligne droite.
    const n = this.trace.length;
    const dernier = this.trace[n - 1];
    const dir = n > 1 ? normaliser(moins(dernier, this.trace[n - 2])) : direction(this.cap + Math.PI);
    return plus(dernier, fois(dir, reste));
  }

  /** Ondulation latérale du corps pendant la course (onde stationnaire épaules / hanches). */
  private ondulation(s: number): number {
    const a = R.ONDULATION * E * Math.sin((Math.PI * this.parcouru) / (R.FOULEE * E));
    return a * Math.cos((Math.PI * (s - S_EPAULES)) / (S_HANCHES - S_EPAULES));
  }

  /** Repère du corps à `s` unités du logo derrière la tête, ondulation comprise. */
  private repereA(s: number): Repere {
    const px = s * E;
    const devant = this.surTrace(px - 3);
    const derriere = this.surTrace(px + 3);
    const r = repere(this.surTrace(px), normaliser(moins(devant, derriere)));
    return { ...r, o: plus(r.o, fois(r.droite, this.ondulation(s))) };
  }

  private capCorps(): number {
    return angleDe(this.repereA(S_EPAULES).avant);
  }

  // ─── Pattes ───────────────────────────────────────────────────────

  /** Là où la patte s'attache au corps : bout de la barre du T pour l'avant, hanche pour l'arrière. */
  private racine(p: Patte): Pt {
    if (p.avant) return dans(this.repereA(S_EPAULES), 20 * p.cote * E, 0);
    return this.repereA(S_HANCHES).o;
  }

  /** Où le pied voudrait être ; `avance` le décale vers l'avant (en course, il anticipe). */
  private maison(p: Patte, avance: number): Pt {
    const r = this.repereA(p.avant ? S_EPAULES : S_HANCHES);
    const lat = (p.avant ? 36 : 17) * p.cote * E;
    const av = (p.avant ? 9 : -9) * E + avance;
    return dans(r, lat, av);
  }

  private lever(p: Patte, duree: number) {
    p.enLair = true;
    p.depart = p.pose;
    p.t = 0;
    p.duree = duree;
  }

  private majPattes(dt: number) {
    const enCourse = this.etat === 'sprint' && this.vitesse > 0;
    const enPivot = this.etat === 'pivot';
    const avance = enCourse ? R.FOULEE * E * 0.4 : 0;

    // Pieds en l'air : ils filent vers leur prochaine prise.
    for (const p of this.pattes) {
      if (!p.enLair) continue;
      p.t += dt * 1000;
      const k = Math.min(1, p.t / p.duree);
      p.pose = mix(p.depart, this.maison(p, avance), 1 - (1 - k) * (1 - k));
      p.angle = this.capCorps();
      if (k >= 1) {
        p.enLair = false;
        this.quandPose?.(p.pose, p.angle, p.avant);
      }
    }
    // Pas de rattrapage (même à l'arrêt) : un pied trop loin du corps se décolle tout de suite.
    for (const p of this.pattes) {
      if (!p.enLair && distance(this.racine(p), p.pose) > p.segment * 2 * 0.95) this.lever(p, R.PAS_MIN);
    }
    if (!enCourse && !enPivot) return;

    // Pas normal : une seule paire diagonale en l'air à la fois, en alternance.
    if (this.pattes.some((p) => p.enLair)) return;
    const suivante: 0 | 1 = this.dernierePaire === 0 ? 1 : 0;
    const paire = this.pattes.filter((p) => p.paire === suivante);
    const besoin = Math.max(...paire.map((p) => distance(p.pose, this.maison(p, avance))));
    if (besoin < R.FOULEE * E * (enPivot ? 0.3 : 0.5)) return;

    const duree = enPivot ? 70 : borne(((R.FOULEE * E) / this.vitesse) * 500, R.PAS_MIN, R.PAS_MAX);
    for (const p of paire) this.lever(p, duree);
    this.dernierePaire = suivante;
  }

  /**
   * Coude ou genou : deux segments de même longueur entre la racine et le pied.
   * Renvoie le pied (rapproché s'il est hors de portée) et l'articulation.
   */
  private articulation(p: Patte, racine: Pt, r: Repere) {
    let pied = p.pose;
    const v = moins(pied, racine);
    const d = Math.hypot(v.x, v.y) || 0.001;
    const portee = p.segment * 2 * 0.98;
    if (d > portee) pied = plus(racine, fois(v, portee / d));
    const dd = Math.min(d, portee);
    const milieu = mix(racine, pied, 0.5);
    const h = Math.sqrt(Math.max(0, p.segment * p.segment - (dd / 2) * (dd / 2)));
    // Le coude part vers l'extérieur et l'arrière, le genou vers l'extérieur et l'avant.
    const prefere = plus(fois(r.droite, p.cote), fois(r.avant, p.avant ? -0.6 : 0.6));
    let n = { x: -v.y / d, y: v.x / d };
    if (n.x * prefere.x + n.y * prefere.y < 0) n = fois(n, -1);
    return { pied, genou: plus(milieu, fois(n, h)) };
  }

  // ─── Dessin ───────────────────────────────────────────────────────

  private dessiner() {
    // Corps et queue.
    // Corps et queue : on longe la colonne d'un côté, on fait le tour de la pointe, et on revient
    // de l'autre côté, avec à chaque point l'épaisseur voulue.
    const gauche: Pt[] = [];
    const droite: Pt[] = [];
    let bout: Repere | null = null;
    for (let s = 4; s <= S_BOUT_QUEUE + 0.01; s += 2.5) {
      const r = this.repereA(Math.min(s, S_BOUT_QUEUE));
      const demi = (epaisseur(s) / 2) * E;
      gauche.push(plus(r.o, fois(r.droite, -demi)));
      droite.push(plus(r.o, fois(r.droite, demi)));
      bout = r;
    }
    // Pointe arrondie : un demi-cercle vers l'arrière.
    if (bout) {
      const demi = (EPAISSEUR_POINTE / 2) * E;
      for (let k = 1; k < 6; k++) {
        const a = (k / 6) * Math.PI;
        gauche.push(plus(bout.o, plus(fois(bout.droite, -demi * Math.cos(a)), fois(bout.avant, -demi * Math.sin(a)))));
      }
    }
    const contour = [...gauche, ...droite.reverse()];
    this.corps.setAttribute('d', `M${contour.map((p) => `${f(p.x)} ${f(p.y)}`).join('L')}Z`);

    // Pattes et doigts.
    for (const p of this.pattes) {
      const r = this.repereA(p.avant ? S_EPAULES : S_HANCHES);
      const racine = this.racine(p);
      const { pied, genou } = this.articulation(p, racine, r);
      // Deux segments droits (bras et avant-bras, cuisse et jambe) : une vraie articulation,
      // pas une courbe molle.
      p.trait.setAttribute('d', `M${f(racine.x)} ${f(racine.y)}L${f(genou.x)} ${f(genou.y)}L${f(pied.x)} ${f(pied.y)}`);
      // L'avant part du milieu des épaules : c'est la barre du T du logo.
      p.barre?.setAttribute('d', `M${f(r.o.x)} ${f(r.o.y)}L${f(racine.x)} ${f(racine.y)}`);

      const rp = repere(pied, direction(p.angle));
      const rayon = (p.avant ? 3.2 : 2.8) * E;
      let traits = '';
      let pelotes = '';
      for (const [x, y] of p.avant ? DOIGTS_AVANT : DOIGTS_ARRIERE) {
        const bout = dans(rp, x * -p.cote * E, -y * E);
        traits += `M${f(pied.x)} ${f(pied.y)}L${f(bout.x)} ${f(bout.y)}`;
        pelotes += `M${f(bout.x - rayon)} ${f(bout.y)}a${f(rayon)} ${f(rayon)} 0 1 0 ${f(2 * rayon)} 0a${f(rayon)} ${f(rayon)} 0 1 0 ${f(-2 * rayon)} 0Z`;
      }
      p.doigts.setAttribute('d', traits);
      p.pelotes.setAttribute('d', pelotes);
    }

    // Tête : le dessin du logo, tourné selon le corps + le coup de tête.
    const o = this.surTrace(0);
    const angle = ((this.capCorps() + this.teteDecalage) * 180) / Math.PI + 90;
    this.tete.setAttribute(
      'transform',
      `translate(${f(o.x)} ${f(o.y)}) rotate(${f(angle)}) scale(${E}) translate(-60 -29)`,
    );
  }
}
