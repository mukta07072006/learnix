import type { SubjectId } from "./types";

/**
 * Demo tutor data for the clickable build.
 * Shaped like TeacherProfile + User, so it can be swapped for API data later.
 */

export interface DemoTutor {
  id: string;
  name: string;
  /** Short credential line, never a full CV. */
  expertise: string;
  subjects: SubjectId[];
  /** Topics this tutor teaches, taken from the beta catalog. */
  topics: string[];
  ratingAverage: number;
  ratingCount: number;
  sessionsTaught: number;
  availableNow: boolean;
  bio: string;
}

export const TUTORS: readonly DemoTutor[] = [
  {
    id: "t-nabil",
    name: "Nabil Hasan",
    expertise: "BUET EEE, 3rd year",
    subjects: ["hsc-physics"],
    topics: [
      "Vectors",
      "Newton's laws",
      "Work, energy, power",
      "Gravitation",
      "Simple harmonic motion",
      "Waves",
      "Current electricity",
    ],
    ratingAverage: 4.9,
    ratingCount: 57,
    sessionsTaught: 214,
    availableNow: true,
    bio: "I break physics problems into the smallest possible steps. Bring a photo of the question and we solve it together.",
  },
  {
    id: "t-sadia",
    name: "Sadia Rahman",
    expertise: "CU Chemistry, MSc",
    subjects: ["hsc-chemistry"],
    topics: [
      "Mole concept",
      "Periodic properties",
      "Chemical bonding",
      "Equilibrium",
      "Acid-base titration",
      "Organic nomenclature",
    ],
    ratingAverage: 4.8,
    ratingCount: 41,
    sessionsTaught: 168,
    availableNow: true,
    bio: "Organic chemistry is memory work with a system. I give you that system in one session.",
  },
  {
    id: "t-arif",
    name: "Arif Chowdhury",
    expertise: "BUET CSE, 4th year",
    subjects: ["hsc-math"],
    topics: [
      "Differentiation",
      "Integration",
      "Conic sections",
      "Inverse trigonometry",
      "Complex numbers",
      "Probability",
      "Statics",
    ],
    ratingAverage: 4.8,
    ratingCount: 36,
    sessionsTaught: 149,
    availableNow: false,
    bio: "I teach the method, not the answer. After one session you can solve the next ten problems alone.",
  },
  {
    id: "t-tanvir",
    name: "Tanvir Ahmed",
    expertise: "CUET ME, 3rd year",
    subjects: ["hsc-physics", "hsc-math"],
    topics: ["Vectors", "Current electricity", "Modern physics", "Differentiation", "Probability"],
    ratingAverage: 4.7,
    ratingCount: 29,
    sessionsTaught: 96,
    availableNow: true,
    bio: "Fast, patient help on the exact problem in front of you. No long lectures.",
  },
] as const;

export function tutorById(id: string): DemoTutor | undefined {
  return TUTORS.find((tutor) => tutor.id === id);
}

export function tutorsForSubject(subjectId: SubjectId): DemoTutor[] {
  return TUTORS.filter((tutor) => tutor.subjects.includes(subjectId));
}
