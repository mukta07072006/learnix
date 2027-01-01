import type { SubjectId } from "./types";

/**
 * Beta catalog: one city, one segment (Blueprint 9).
 * Topics are tapped chips, never free typing (UX rule 4).
 */

export interface Subject {
  id: SubjectId;
  name: string;
  topics: readonly string[];
}

export const SUBJECTS: readonly Subject[] = [
  {
    id: "hsc-physics",
    name: "HSC Physics",
    topics: [
      "Vectors",
      "Newton's laws",
      "Work, energy, power",
      "Gravitation",
      "Simple harmonic motion",
      "Waves",
      "Ideal gas",
      "Current electricity",
      "Magnetic effect of current",
      "Modern physics",
    ],
  },
  {
    id: "hsc-chemistry",
    name: "HSC Chemistry",
    topics: [
      "Mole concept",
      "Periodic properties",
      "Chemical bonding",
      "Equilibrium",
      "Acid-base titration",
      "Electrochemistry",
      "Organic nomenclature",
      "Hydrocarbons",
      "Polymers",
    ],
  },
  {
    id: "hsc-math",
    name: "HSC Math",
    topics: [
      "Vectors",
      "Differentiation",
      "Integration",
      "Conic sections",
      "Inverse trigonometry",
      "Complex numbers",
      "Permutation and combination",
      "Probability",
      "Statics",
    ],
  },
] as const;

export function subjectById(id: SubjectId): Subject | undefined {
  return SUBJECTS.find((subject) => subject.id === id);
}
