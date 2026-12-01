/**
 * Classeur Excel du calcul de radier (fiche 11.3, T5/T6, mode Valeurs). Module PUR : les donnees viennent
 * du calcul, les resultats du noyau (moments, pressions, tassements, distorsion, decollement) sont ecrits
 * en VALEURS FIGEES (le modele aux elements finis n'a pas de formule fermee), les verifications renvoient
 * aux noms (sollicitation et resistance). La mise en page est celle d'aedificium-ui (`classeurDeCalcul`) ;
 * ce module ne fournit que des donnees. Libelles en francais, traduits par `phraseClasseur`.
 * Contenu et ordre : ceux de la note de calcul (`noteDuCalcul`).
 * Unites : m, kN, kPa ; les tassements sont en mm (conversion locale des valeurs du noyau, comme la note).
 */

import {
  classeurDeCalcul,
  nomDeFichierXlsx,
  type CartoucheXlsx,
  type ClasseurCalcul,
  type GroupeXlsx,
  type LigneCalculXlsx,
  type LigneDonneeXlsx,
  type VerificationXlsx,
} from 'aedificium-ui';
import type { Calcul, Resultat } from './form';
import { normeDuCalcul } from './note';
import { phraseClasseur, textes, valeurClasseur } from './textes';
import { noeudLePlusProche } from './vue';
import { VERSION_OUTIL } from './version';

export const TYPE_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

/** Plus petit nombre de decimales (0 a 3) qui ecrit la valeur sans la deformer. */
function decimalesDe(v: number): number {
  for (let d = 0; d < 3; d++) if (Math.abs(Number(v.toFixed(d)) - v) < 1e-9) return d;
  return 3;
}

const fini = (v: number): boolean => Number.isFinite(v);

const donnee = (grandeur: string, symbole: string, valeur: number, unite: string, nom?: string, source?: string, decimales?: number): LigneDonneeXlsx => ({
  grandeur, symbole, nom, valeur, unite, decimales: decimales ?? decimalesDe(valeur), source,
});
const texte = (grandeur: string, valeur: string): LigneDonneeXlsx => ({ grandeur, symbole: '', valeur, unite: '' });
const fige = (grandeur: string, symbole: string, nom: string, valeur: number, unite: string, clause?: string, decimales?: number): LigneCalculXlsx => ({
  grandeur, symbole, nom, valeur, unite, clause, decimales,
});

/** Lignes de calcul dont la valeur est finie (une valeur non calculable n'a pas de cellule). */
const lignes = (...l: Array<LigneCalculXlsx | null>): LigneCalculXlsx[] => l.filter((x): x is LigneCalculXlsx => x !== null && fini(x.valeur));

/** Groupe de calcul, ajoute seulement s'il a au moins une ligne. */
function pousser(groupes: GroupeXlsx<LigneCalculXlsx>[], titre: string, l: LigneCalculXlsx[]): void {
  if (l.length > 0) groupes.push({ titre, lignes: l });
}

/** Nom de combinaison en suffixe de nom Excel. */
const suffixe = (nom: string): string => nom.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '');

/** Noms des coefficients partiels dans l'ordre du noyau (gamma_G, gamma_Q). */
const PREFIXES_COEFFICIENT = ['gG', 'gQ'];

const point = (p: [number, number]): string => `(${p[0]} ; ${p[1]})`;

function donneesDuClasseur(c: Calcul, r: Resultat): GroupeXlsx<LigneDonneeXlsx>[] {
  const d = c.donnees;
  const groupes: GroupeXlsx<LigneDonneeXlsx>[] = [];
  const ouvertures = d.ouvertures ?? [];
  groupes.push({
    titre: 'Géométrie',
    lignes: [
      donnee('Longueur L_x', 'L_x', d.Lx, 'm', 'Lx'),
      donnee('Longueur L_y', 'L_y', d.Ly, 'm', 'Ly'),
      donnee('Épaisseur t', 't', d.t, 'm', 't'),
      donnee('Maille de calcul', 'h', d.maillage, 'm', 'h_maille'),
      ...(d.contour ? [texte('Contour', d.contour.map(point).join(' – '))] : []),
      ...(ouvertures.length > 0 ? [texte('Ouvertures', ouvertures.map((o) => o.map(point).join(' – ')).join(' ; '))] : []),
      ...(d.bord === null ? [] : [
        donnee('Largeur de la bande de bord', 'b', d.bord.largeur, 'm', 'bord_largeur'),
        donnee('Facteur sur k en bord', 'f', d.bord.facteur, '-', 'bord_facteur'),
      ]),
    ],
  });
  groupes.push({
    titre: 'Matériaux',
    lignes: [
      donnee('Module du béton E', 'E', d.E / 1e6, 'GPa', 'E'),
      donnee('Coefficient de Poisson', 'ν', d.nu, '-', 'nu'),
      donnee('Module de réaction k', 'k', d.k, 'kN/m³', 'k'),
    ],
  });
  groupes.push({
    titre: 'Charges surfaciques',
    lignes: [
      donnee('Charge permanente g', 'g', d.surface.g, 'kPa', 'g_surf'),
      donnee('Charge variable q', 'q', d.surface.q, 'kPa', 'q_surf'),
      texte('Poids propre de la dalle', d.poidsPropre ? 'oui' : 'non'),
    ],
  });
  d.poteaux.forEach((p, i) => {
    const n = i + 1;
    groupes.push({
      titre: `Poteau ${n}`,
      lignes: [
        donnee('Abscisse x', 'x', p.x, 'm', `x_p${n}`),
        donnee('Ordonnée y', 'y', p.y, 'm', `y_p${n}`),
        donnee('Côté a', 'a', p.a, 'm', `a_p${n}`),
        donnee('Côté b', 'b', p.b, 'm', `b_p${n}`),
        donnee('Charge permanente G', 'G', p.G, 'kN', `G_p${n}`),
        donnee('Charge variable Q', 'Q', p.Q, 'kN', `Q_p${n}`),
      ],
    });
  });
  d.voiles.forEach((v, i) => {
    const n = i + 1;
    groupes.push({
      titre: `Voile ${n}`,
      lignes: [
        donnee('Point 1, abscisse', 'x₁', v.x1, 'm', `x1_v${n}`),
        donnee('Point 1, ordonnée', 'y₁', v.y1, 'm', `y1_v${n}`),
        donnee('Point 2, abscisse', 'x₂', v.x2, 'm', `x2_v${n}`),
        donnee('Point 2, ordonnée', 'y₂', v.y2, 'm', `y2_v${n}`),
        donnee('Charge permanente g', 'g', v.g, 'kN/m', `g_v${n}`),
        donnee('Charge variable q', 'q', v.q, 'kN/m', `q_v${n}`),
      ],
    });
  });
  for (const k of r.combinaisons) {
    const s = suffixe(k.nom);
    groupes.push({
      titre: `Coefficients, ${k.nom}`,
      lignes: k.coefficients.map((x, j) => donnee('Coefficient', x.nom, x.valeur, '-', `${PREFIXES_COEFFICIENT[j] ?? `coef${j + 1}`}_${s}`, x.source, 3)),
    });
  }
  const criteres: LigneDonneeXlsx[] = [];
  if (d.verifications.qRd !== null) criteres.push(donnee('Résistance du sol q_Rd', 'q_Rd', d.verifications.qRd, 'kPa', 'q_Rd'));
  if (d.verifications.wAdm !== null) criteres.push(donnee('Tassement admissible', 'w_adm', d.verifications.wAdm * 1000, 'mm', 'w_adm'));
  if (d.verifications.betaAdm !== null) criteres.push(donnee('Distorsion admissible', 'β_adm', d.verifications.betaAdm, '-', 'beta_adm', undefined, 5));
  if (criteres.length > 0) groupes.push({ titre: 'Critères admissibles', lignes: criteres });
  return groupes;
}

function calculDuClasseur(c: Calcul, r: Resultat): GroupeXlsx<LigneCalculXlsx>[] {
  const groupes: GroupeXlsx<LigneCalculXlsx>[] = [];

  // Resultats par combinaison : somme des charges, pression de contact, decollement, tassement maximal.
  for (const k of r.combinaisons) {
    const s = suffixe(k.nom);
    pousser(groupes, `Combinaison ${k.nom}`, lignes(
      fige('Somme des charges verticales', 'ΣF', `F_tot_${s}`, k.champ.Ftot, 'kN'),
      fige('Pression de contact maximale', 'p_max', `p_max_${s}`, k.pmax, 'kPa'),
      fige('Surface décollée', 'décollé', `decolle_${s}`, k.decolle * 100, '%', undefined, 1),
      fige('Tassement maximal de la combinaison', 'w_max', `w_c_${s}`, Math.max(...k.champ.w) * 1000, 'mm'),
    ));
  }

  // Moments retenus (enveloppe, lisses sous les poteaux) et pic au noeud de la combinaison gouvernante.
  pousser(groupes, 'Moments retenus, ELU', lignes(
    fige('Moment m*x, face inférieure', 'm_x', 'M_x_inf', r.moments.infX, 'kN·m/m'),
    fige('Moment m*y, face inférieure', 'm_y', 'M_y_inf', r.moments.infY, 'kN·m/m'),
    fige('Moment m*x, face supérieure', 'm_x', 'M_x_sup', r.moments.supX, 'kN·m/m'),
    fige('Moment m*y, face supérieure', 'm_y', 'M_y_sup', r.moments.supY, 'kN·m/m'),
  ));
  const pic = r.combinaisons.find((k) => k.nom === r.moments.combinaison);
  if (pic !== undefined) {
    pousser(groupes, `Pic au nœud, ${pic.nom}`, lignes(
      fige('Moment m*x, face inférieure', 'm_x', 'Pic_M_x_inf', pic.moments.pic.infX, 'kN·m/m'),
      fige('Moment m*y, face inférieure', 'm_y', 'Pic_M_y_inf', pic.moments.pic.infY, 'kN·m/m'),
      fige('Moment m*x, face supérieure', 'm_x', 'Pic_M_x_sup', pic.moments.pic.supX, 'kN·m/m'),
      fige('Moment m*y, face supérieure', 'm_y', 'Pic_M_y_sup', pic.moments.pic.supY, 'kN·m/m'),
    ));
  }

  // Service (ELS) : tassements, pression et distorsion angulaire.
  const sv = r.service;
  pousser(groupes, 'Service, ELS', lignes(
    fige('Tassement maximal', 'w_max', 'w_els_max', sv.wmax * 1000, 'mm'),
    fige('Tassement minimal', 'w_min', 'w_els_min', sv.wmin * 1000, 'mm'),
    fige('Pression de contact maximale, ELS', 'p_max', 'p_els_max', sv.pmax, 'kPa'),
    sv.entre === null ? null : fige('Distorsion angulaire β', 'β', 'beta_els', sv.beta, '-', undefined, 5),
  ));

  // Tassement de chaque poteau, au noeud le plus proche (ELS).
  const ch = sv.champ;
  pousser(groupes, 'Tassements des poteaux (ELS)', lignes(
    ...c.donnees.poteaux.map((p, i) => fige(`Tassement du poteau ${i + 1}`, 'w', `w_pot_${i + 1}`, ch.w[noeudLePlusProche(ch, p.x, p.y)] * 1000, 'mm')),
  ));
  return groupes;
}

/** Verifications, dans l'ordre de la note : pression par combinaison, tassement, distorsion. */
function verificationsDuClasseur(c: Calcul, r: Resultat): VerificationXlsx[] {
  const d = c.donnees;
  const cl = textes().note.clauses;
  const v: VerificationXlsx[] = [];
  if (d.verifications.qRd !== null && d.verifications.qRd > 0) {
    for (const k of r.combinaisons) {
      if (k.taux === null || !fini(k.pmax)) continue;
      v.push({
        nom: `Pression du sol · ${k.nom}`, sollicitation: `p_max_${suffixe(k.nom)}`, resistance: 'q_Rd', unite: 'kPa', decimales: 1,
        valeurSollicitation: k.pmax, valeurResistance: d.verifications.qRd, clause: cl.pression,
      });
    }
  }
  if (d.verifications.wAdm !== null && d.verifications.wAdm > 0 && r.service.tauxW !== null) {
    v.push({
      nom: 'Tassement maximal', sollicitation: 'w_els_max', resistance: 'w_adm', unite: 'mm', decimales: 1,
      valeurSollicitation: r.service.wmax * 1000, valeurResistance: d.verifications.wAdm * 1000, clause: cl.tassement,
    });
  }
  if (d.verifications.betaAdm !== null && d.verifications.betaAdm > 0 && r.service.tauxBeta !== null && r.service.entre !== null) {
    v.push({
      nom: 'Distorsion angulaire', sollicitation: 'beta_els', resistance: 'beta_adm', unite: '-', decimales: 5,
      valeurSollicitation: r.service.beta, valeurResistance: d.verifications.betaAdm, clause: cl.distorsion,
    });
  }
  return v;
}

/** Le classeur du calcul, libelles francais (noyau) : donnees, calcul en valeurs figees, verifications. */
export function classeurRadier(c: Calcul, r: Resultat, cartouche: CartoucheXlsx): ClasseurCalcul {
  return { cartouche, donnees: donneesDuClasseur(c, r), calcul: calculDuClasseur(c, r), verifications: verificationsDuClasseur(c, r) };
}

/** Traduction des libelles dans la langue courante (les valeurs texte et les sources passent aussi). */
function traduire(c: ClasseurCalcul): ClasseurCalcul {
  const p = phraseClasseur;
  const pv = (v: number | string): number | string => (typeof v === 'string' ? valeurClasseur(v) : v);
  const pc = (t: string | undefined): string | undefined => (t === undefined ? t : p(t));
  return {
    ...c,
    donnees: c.donnees.map((g) => ({
      titre: p(g.titre),
      lignes: g.lignes.map((l) => ({ ...l, grandeur: p(l.grandeur), valeur: pv(l.valeur), source: pc(l.source) })),
    })),
    calcul: c.calcul.map((g) => ({ titre: p(g.titre), lignes: g.lignes.map((l) => ({ ...l, grandeur: p(l.grandeur), clause: pc(l.clause) })) })),
    verifications: c.verifications.map((v) => ({ ...v, nom: p(v.nom), clause: pc(v.clause) })),
  };
}

/** Classeur traduit dans la langue courante de la page. */
export function classeurDuCalcul(
  c: Calcul,
  r: Resultat,
  infos: { titre: string; projet: string; element: string; date: string }
): ClasseurCalcul {
  const cartouche: CartoucheXlsx = {
    titre: infos.titre,
    projet: infos.projet,
    element: infos.element.trim() === '' ? textes().note.element : infos.element,
    outil: 'radier',
    version: VERSION_OUTIL,
    norme: normeDuCalcul(c.donnees.norme),
    date: infos.date,
  };
  return traduire(classeurRadier(c, r, cartouche));
}

/** Octets et nom du fichier. */
export function fichierExcel(c: ClasseurCalcul, generation: 1 | 2): { nom: string; octets: Uint8Array } {
  return {
    nom: nomDeFichierXlsx('radier', c.cartouche.element, generation === 2 ? '2e-generation' : '1re-generation', c.cartouche.date),
    octets: classeurDeCalcul(c),
  };
}
