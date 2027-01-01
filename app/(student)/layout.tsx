import type { ReactNode } from "react";
import { AppHeader } from "@/components/system/AppHeader";
import { AppSidebar } from "@/components/system/AppSidebar";
import { AppStoreProvider } from "@/components/AppStore";

/**
 * Student shell, redesigned from zero in the blue-glass reference system.
 * Phone: floating pill header + bottom thumb tabs. Wide screen: glass
 * sidebar, content centred with generous whitespace. The shell mounts once;
 * only page content swaps.
 */
export default function StudentLayout({ children }: { children: ReactNode }) {
  return (
    <AppStoreProvider>
      <div className="flex min-h-dvh bg-surface">
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <AppHeader />
          <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-28 pt-4 sm:px-6 lg:pb-14 lg:pt-8">
            {children}
          </main>
        </div>
      </div>
    </AppStoreProvider>
  );
}
