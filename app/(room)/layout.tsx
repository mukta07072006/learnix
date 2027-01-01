import type { ReactNode } from "react";
import { AppStoreProvider } from "@/components/AppStore";

/** Full-screen session room: no tab header, the room owns the whole screen. */
export default function RoomLayout({ children }: { children: ReactNode }) {
  return <AppStoreProvider>{children}</AppStoreProvider>;
}
