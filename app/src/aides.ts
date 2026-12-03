/**
 * Textes des infobulles d'aide des champs (aedificium-ui, `brancherAides`). PUR.
 *
 * Cle : le `data-champ` (ou `data-role`) d'un champ de la page. Texte [francais, anglais],
 * lu au rendu dans la langue courante. Une clause n'est citee que si elle est sure.
 */

import { langueCourante } from 'aedificium-ui';

const AIDES: Record<string, [string, string]> = {
  // --- Radier ---
  Lx: ['Dimension du rectangle qui contient le radier, selon x.', 'Size of the rectangle containing the raft, along x.'],
  Ly: ['Dimension du rectangle qui contient le radier, selon y.', 'Size of the rectangle containing the raft, along y.'],
  contour: ['Contour du radier, points « x ; y » séparés par « / ». Vide : tout le rectangle Lx × Ly.', 'Raft outline, “x; y” points separated by “/”. Empty: the whole Lx × Ly rectangle.'],
  ouvertures: ['Trémies et réservations, séparées par « / » : « x1 ; y1 ; x2 ; y2 » pour un rectangle, ou une liste de points.', 'Openings, separated by “/”: “x1; y1; x2; y2” for a rectangle, or a list of points.'],
  t: ['Épaisseur du radier, souvent 0,3 à 1 m selon les charges et la portée entre appuis.', 'Raft thickness, often 0.3 to 1 m depending on loads and span between supports.'],
  E: ['Module d’Young du béton pour la rigidité de la plaque, souvent un module réduit pour tenir compte du fluage et de la fissuration (10 à 30 GPa).', 'Young’s modulus of concrete for the plate stiffness, often reduced for creep and cracking (10 to 30 GPa).'],
  nu: ['Coefficient de Poisson du béton, 0,2 en général.', 'Poisson’s ratio of concrete, generally 0.2.'],
  poidsPropre: ['Ajoute le poids du radier (25 kN/m³) aux charges permanentes.', 'Adds the raft self-weight (25 kN/m³) to the permanent loads.'],
  maillage: ['Taille des mailles. De l’ordre de la taille des poteaux ; plus fin, le calcul est plus long.', 'Mesh size. About the size of the columns; finer, the calculation is slower.'],
  // --- Sol ---
  k: ['Module de réaction du sol : pression divisée par le tassement. Ce n’est pas une propriété du sol seul : il dépend aussi de la taille du radier. Ordre de grandeur : 5 à 50 MN/m³.', 'Modulus of subgrade reaction: pressure divided by settlement. It is not a property of the soil alone: it also depends on the raft size. Order of magnitude: 5 to 50 MN/m³.'],
  Esol: ['Module de déformation du sol, pour estimer k à partir de la taille du radier.', 'Deformation modulus of the soil, to estimate k from the raft size.'],
  nuSol: ['Coefficient de Poisson du sol, pour l’estimation de k : 0,3 couramment.', 'Poisson’s ratio of the soil, for the estimate of k: commonly 0.3.'],
  bord: ['Raidit les ressorts sur une bande le long du bord : des ressorts uniformes sous-estiment les effets de bord.', 'Stiffens the springs on a strip along the edge: uniform springs underestimate edge effects.'],
  bordLargeur: ['Largeur de la bande de bord plus raide. À fixer par le projet, la norme n’en donne pas.', 'Width of the stiffer edge strip. To be set by the project, the standard gives none.'],
  bordFacteur: ['Facteur sur k dans la bande de bord, souvent 1,5 à 2. À fixer par le projet.', 'Factor on k in the edge strip, often 1.5 to 2. To be set by the project.'],
  decollement: ['Ressorts sans traction : un point soulevé n’est plus porté par le sol. Calcul itératif.', 'Tensionless springs: a lifted point is no longer supported by the ground. Iterative calculation.'],
  // --- Charges ---
  'grille-x': ['Abscisses des files de la grille, séparées par « ; » : les boutons placent poteaux ou voiles sur la grille.', 'Abscissas of the grid lines, separated by “;”: the buttons place columns or walls on the grid.'],
  'grille-y': ['Ordonnées des files de la grille, séparées par « ; ».', 'Ordinates of the grid lines, separated by “;”.'],
  // --- Verifications ---
  qRd: ['Portance de calcul du sol, par exemple tirée de l’outil Fondations superficielles. Vide : pas de vérification.', 'Design bearing resistance of the ground, for example from the Shallow foundations tool. Empty: no check.'],
  wAdm: ['Tassement admissible fixé par le projet, souvent 25 à 50 mm pour un radier.', 'Allowable settlement set by the project, often 25 to 50 mm for a raft.'],
  betaAdm: ['Distorsion angulaire admissible entre deux appuis : 1/500 couramment (EN 1997-1:2004, annexe H), à confirmer pour l’ouvrage.', 'Allowable angular distortion between two supports: 1/500 commonly (EN 1997-1:2004, Annex H), to be confirmed for the structure.'],
  // --- Generation ---
  profilNormatif: ['Jeu de coefficients partiels : valeurs recommandées ou annexe belge.', 'Set of partial factors: recommended values or the Belgian annex.'],
  approche1: ['Approche de calcul de l’EN 1997-1:2004 : DA1 (deux combinaisons), DA2 (actions et résistances), DA3 (actions et matériaux).', 'Design approach of EN 1997-1:2004: DA1 (two combinations), DA2 (actions and resistances), DA3 (actions and materials).'],
  risque: ['Niveau de risque de l’ouvrage, qui module les coefficients avec l’annexe belge.', 'Risk level of the structure, which adjusts the factors with the Belgian annex.'],
  consequences: ['Classe de conséquences de l’ouvrage (2<sup>e</sup> génération) : CC3 pour une rupture aux conséquences graves.', 'Consequence class of the structure (2nd generation): CC3 for a failure with severe consequences.'],
  // --- Listes generees : poteaux et voiles ---
  'poteau/N': ['Numéro du poteau, pour le repérer dans les résultats (P1, P2…).', 'Column number, to find it in the results (P1, P2…).'],
  'poteau/x': ['Abscisse du centre du poteau, en m.', 'Abscissa of the column centre, in m.'],
  'poteau/y': ['Ordonnée du centre du poteau, en m.', 'Ordinate of the column centre, in m.'],
  'poteau/a': ['Dimension de la section du poteau selon x, en m. Avec la dimension b, elle fixe la zone où les moments sont moyennés sous le poteau : (a + 2t) × (b + 2t).', 'Section dimension of the column along x, in m. With dimension b, it sets the zone over which moments are averaged under the column: (a + 2t) × (b + 2t).'],
  'poteau/b': ['Dimension de la section du poteau selon y, en m.', 'Section dimension of the column along y, in m.'],
  'poteau/G': ['Charge permanente du poteau, en kN, répartie sur sa section.', 'Permanent load of the column, in kN, spread over its section.'],
  'poteau/Q': ['Charge variable du poteau, en kN, répartie sur sa section.', 'Variable load of the column, in kN, spread over its section.'],
  'voile/N': ['Numéro du voile, pour le repérer dans les résultats.', 'Wall number, to find it in the results.'],
  'voile/x1': ['Abscisse du point de départ du voile, en m.', 'Abscissa of the wall start point, in m.'],
  'voile/y1': ['Ordonnée du point de départ du voile, en m.', 'Ordinate of the wall start point, in m.'],
  'voile/x2': ['Abscisse du point d’arrivée du voile, en m. Le voile relie (x<sub>1</sub> ; y<sub>1</sub>) à (x<sub>2</sub> ; y<sub>2</sub>).', 'Abscissa of the wall end point, in m. The wall joins (x<sub>1</sub>; y<sub>1</sub>) to (x<sub>2</sub>; y<sub>2</sub>).'],
  'voile/y2': ['Ordonnée du point d’arrivée du voile, en m.', 'Ordinate of the wall end point, in m.'],
  'voile/g': ['Charge permanente du voile, en kN/m, le long de sa longueur.', 'Permanent load on the wall, in kN/m, along its length.'],
  'voile/q': ['Charge variable du voile, en kN/m, le long de sa longueur.', 'Variable load on the wall, in kN/m, along its length.'],
};

/** Texte de l'aide d'une cle, dans la langue courante ; `undefined` si la cle n'a pas d'aide. */
export function aide(cle: string): string | undefined {
  const a = AIDES[cle];
  return a ? a[langueCourante() === 'en' ? 1 : 0] : undefined;
}

/** Toutes les cles qui ont une aide. */
export const CLES_AIDE: readonly string[] = Object.keys(AIDES);

/** Attribut `data-aide` d'une cle, a poser dans une balise generee ; vide si la cle n'a pas d'aide. */
export const attributAide = (cle: string): string => (AIDES[cle] ? ` data-aide="${cle}"` : '');
