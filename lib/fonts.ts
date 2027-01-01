import { Inter, Poppins, Hind_Siliguri } from "next/font/google";

/**
 * Learnix typography (Blueprint 11.3).
 * - Poppins: headlines
 * - Inter: UI body
 * - Hind Siliguri: Bangla (core, not a fallback)
 *
 * Loaded once in the root layout. Use the CSS variables, not the objects.
 */

export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const poppins = Poppins({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind-siliguri",
  display: "swap",
});
