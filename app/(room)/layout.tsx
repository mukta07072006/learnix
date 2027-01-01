import type { ReactNode } from "react";
import { AppStoreProvider } from "@/components/AppStore";

/** Full-screen session room: no shell, the room owns the whole screen. */
export default function RoomLayout({ children }: { children: ReactNode }) {
  return (
    <AppStoreProvider>
      <div className="min-h-dvh bg-navy">{children}</div>
    </AppStoreProvider>
  );
}
