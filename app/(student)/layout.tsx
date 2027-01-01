import type { ReactNode } from "react";
import { AppHeader } from "@/components/system/AppHeader";
import { AppSidebar } from "@/components/system/AppSidebar";
import { AppStoreProvider } from "@/components/AppStore";

/**
 * Signed-in student area. On a phone the top bar holds the tabs; on a wide
 * screen a sidebar holds the navigation and the content fills the rest.
 */
export default function StudentLayout({ children }: { children: ReactNode }) {
  return (
    <AppStoreProvider>
      <div className="flex min-h-dvh">
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <AppHeader />
          <div className="flex-1">{children}</div>
        </div>
      </div>
    </AppStoreProvider>
  );
}
