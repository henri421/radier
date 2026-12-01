// Classeur Excel du radier (fiche 11.3, T5/T6, mode Valeurs). Purs (aucun jsdom).
import { afterEach, describe, expect, it } from 'vitest';
import { classeurDeCalcul, definirLangue, ecartsDeConcordance, verifierGabaritXlsx, type ClasseurCalcul, type LigneCalculXlsx } from 'aedificium-ui';
import { classeurDuCalcul, fichierExcel } from '../app/src/excel';
import { lireSaisie, saisieExempleVoiles, saisieParDefaut, verifier, type Calcul, type Resultat, type Saisie } from '../app/src/form';

afterEach(() => definirLangue('fr'));

const d = saisieParDefaut();
const infos = { titre: 'Radier', projet: 'P', element: 'E', date: '2026-12-01' };

/** Mots francais qui ne doivent pas sortir dans le classeur anglais. */
const FRANCAIS = /\b(de|du|des|et|oui|non|poteau|voile|contour|ouvertures|géométrie|matériaux|critères|combinaison|pression|tassement|distorsion|décollée|maille|bande|bord|largeur|facteur|longueur|épaisseur|poids|propre|dalle|permanente|abscisse|ordonnée|côté|résistance|admissible|somme|retenus|lisses|sol|nœud|minimal|maximal|maximale|angulaire|ELU|ELS)\b/i;
const ACCENTS = /[àâçéèêëîïôûùüœ]/i;

/** Cas du test : la saisie de la maquette, puis une variante par branche du noyau. */
const CAS: Record<string, Saisie> = {
  maquette: d,
  'voiles': saisieExempleVoiles(),
  'contour et ouvertures': { ...d, contour: '0 ; 0 / 12 ; 0 / 12 ; 18 / 0 ; 18', ouvertures: '7 ; 2 ; 9 ; 4 / 1 ; 3 ; 3 ; 3 ; 2 ; 5' },
  'approche DA1, 1re generation': { ...d, generation: '1re', profilNormatif: 'recommande', approche1: 'DA1' },
  'norme anb 2022, 1re generation': { ...d, generation: '1re', profilNormatif: 'anb2022' },
  'bande de bord': { ...d, bord: true, bordLargeur: '1,5', bordFacteur: '2' },
  'non conforme (q_Rd trop faible)': { ...d, qRd: '20' },
  'sans critere admissible': { ...d, qRd: '', wAdm: '', betaAdm: '' },
};

function calcul(s: Saisie): { calcul: Calcul; r: Resultat } {
  const l = lireSaisie(s);
  if (!l.ok) throw new Error(l.message);
  return { calcul: l.calcul, r: verifier(l.calcul) };
}

const suffixe = (nom: string): string => nom.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '');

function lignesDeCalcul(c: ClasseurCalcul): LigneCalculXlsx[] {
  return c.calcul.flatMap((g) => g.lignes);
}

function ligne(c: ClasseurCalcul, nom: string): LigneCalculXlsx {
  const l = lignesDeCalcul(c).find((x) => x.nom === nom);
  if (l === undefined) throw new Error(`Ligne absente : ${nom}`);
  return l;
}

/** Toutes les chaines d'un classeur qu'un lecteur voit (libelles, valeurs texte, clauses, unites). */
function chaines(c: ClasseurCalcul): string[] {
  const out: string[] = [c.cartouche.titre, c.cartouche.projet, c.cartouche.element, c.cartouche.norme];
  for (const g of c.donnees) {
    out.push(g.titre);
    for (const l of g.lignes) out.push(l.grandeur, l.unite, typeof l.valeur === 'string' ? l.valeur : '');
  }
  for (const g of c.calcul) {
    out.push(g.titre);
    for (const l of g.lignes) out.push(l.grandeur, l.unite, l.clause ?? '');
  }
  for (const v of c.verifications) out.push(v.nom, v.unite, v.clause ?? '');
  return out;
}

describe('classeur radier : concordance et gabarit', () => {
  it('chaque cas : concordance [] et gabarit commun [], en francais et en anglais', () => {
    expect(Object.keys(CAS)).toHaveLength(8);
    for (const langue of ['fr', 'en'] as const) {
      definirLangue(langue);
      for (const [nom, s] of Object.entries(CAS)) {
        const { calcul: c, r } = calcul(s);
        const k = classeurDuCalcul(c, r, infos);
        expect(ecartsDeConcordance(k), `${langue} ${nom} : concordance`).toEqual([]);
        expect(verifierGabaritXlsx(classeurDeCalcul(k)), `${langue} ${nom} : gabarit`).toEqual([]);
      }
    }
  });
});

describe('classeur radier : valeurs figees et verifications', () => {
  it('les valeurs figees egalent les resultats du noyau (mode Valeurs)', () => {
    const { calcul: c, r } = calcul(d);
    const k = classeurDuCalcul(c, r, infos);
    for (const x of r.combinaisons) {
      expect(ligne(k, `p_max_${suffixe(x.nom)}`).valeur).toBe(x.pmax);
      expect(ligne(k, `F_tot_${suffixe(x.nom)}`).valeur).toBe(x.champ.Ftot);
    }
    expect(ligne(k, 'M_x_inf').valeur).toBe(r.moments.infX);
    expect(ligne(k, 'M_y_sup').valeur).toBe(r.moments.supY);
    expect(ligne(k, 'w_els_max').valeur).toBe(r.service.wmax * 1000);
    expect(ligne(k, 'p_els_max').valeur).toBe(r.service.pmax);
    expect(ligne(k, 'beta_els').valeur).toBe(r.service.beta);
  });

  it('les verifications suivent les branches du noyau (pression, tassement, distorsion)', () => {
    for (const [nom, s] of Object.entries(CAS)) {
      const { calcul: c, r } = calcul(s);
      const k = classeurDuCalcul(c, r, infos);
      const noms = k.verifications.map((v) => v.nom);
      const pressions = r.combinaisons.filter((x) => x.taux !== null).length;
      expect(noms.filter((n) => n.startsWith('Pression du sol')).length, `${nom} : pressions`).toBe(
        c.donnees.verifications.qRd !== null && c.donnees.verifications.qRd > 0 ? pressions : 0
      );
      expect(noms.includes('Tassement maximal'), `${nom} : tassement`).toBe(r.service.tauxW !== null && (c.donnees.verifications.wAdm ?? 0) > 0);
      expect(noms.includes('Distorsion angulaire'), `${nom} : distorsion`).toBe(
        r.service.tauxBeta !== null && r.service.entre !== null && (c.donnees.verifications.betaAdm ?? 0) > 0
      );
    }
  });

  it('le cas non conforme porte une verification dont la sollicitation depasse la resistance', () => {
    const { calcul: c, r } = calcul(CAS['non conforme (q_Rd trop faible)']);
    const k = classeurDuCalcul(c, r, infos);
    expect(k.verifications.some((v) => v.valeurSollicitation > v.valeurResistance)).toBe(true);
  });

  it('le cas sans critere ne porte aucune verification de tassement, de distorsion ni de pression', () => {
    const { calcul: c, r } = calcul(CAS['sans critere admissible']);
    const k = classeurDuCalcul(c, r, infos);
    expect(k.verifications).toEqual([]);
  });
});

describe('classeur radier : langue et nom de fichier', () => {
  it('en anglais, aucun libelle francais dans le classeur', () => {
    definirLangue('en');
    for (const [nom, s] of Object.entries(CAS)) {
      const { calcul: c, r } = calcul(s);
      const k = classeurDuCalcul(c, r, infos);
      const trouves = chaines(k).filter((t) => FRANCAIS.test(t) || ACCENTS.test(t));
      expect(trouves, `${nom} : mots francais`).toEqual([]);
    }
  });

  it('nom du fichier : outil, element, generation et date', () => {
    const { calcul: c, r } = calcul(d);
    const k = classeurDuCalcul(c, r, infos);
    expect(fichierExcel(k, 2).nom).toBe('radier_E_2e-generation_2026-12-01.xlsx');
    expect(fichierExcel(k, 1).nom).toBe('radier_E_1re-generation_2026-12-01.xlsx');
  });
});
