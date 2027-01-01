/** Brand, navigation and route map. One source of truth for links. */

export const SITE = {
  name: "Learnix",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://learnix.app",
  tagline: "Stuck on a topic? Get a teacher in minutes.",
  description:
    "Book a verified teacher for one topic and one short session. Help in minutes, not next week.",
  city: "Chittagong",
} as const;

export const ROUTES = {
  // public
  landing: "/",
  login: "/login",
  signup: "/signup",
  // student
  studentHome: "/home",
  sessions: "/sessions",
  wallet: "/wallet",
  teacherProfile: (teacherId: string) => `/teachers/${teacherId}`,
  book: (teacherId: string) => `/book/${teacherId}`,
  session: (bookingId: string) => `/session/${bookingId}`,
  rate: (bookingId: string) => `/session/${bookingId}/rate`,
  // teacher
  tutorApply: "/teach",
  teacherDashboard: "/dashboard",
  // admin
  admin: "/admin",
} as const;

export const NAV_LINKS = [
  { label: "Find a tutor", href: ROUTES.studentHome },
  { label: "Become a tutor", href: ROUTES.tutorApply },
  { label: "How it works", href: "/#how-it-works" },
] as const;

/** Tabs at the top of the signed-in student area. Keep it to three. */
export const STUDENT_TABS = [
  { label: "Home", href: ROUTES.studentHome },
  { label: "Sessions", href: ROUTES.sessions },
  { label: "Wallet", href: ROUTES.wallet },
] as const;
