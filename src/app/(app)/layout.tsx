import { redirect } from "next/navigation";

import { auth } from "@/server/auth";
import { AppHeader } from "@/components/layout/app-header";
import { SettingsProvider } from "@/components/providers/settings-provider";
import { TagsProvider } from "@/components/providers/tags-provider";
import { DesktopActionRibbon } from "@/components/layout/desktop-action-ribbon";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";
import { PWAInstallPrompt } from "@/components/pwa-install-prompt";
import { ErrorBoundary } from "@/components/error-boundary";

export default async function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session) {
    redirect("/");
  }

  return (
    <SettingsProvider>
      <TagsProvider>
        <div className="min-h-screen bg-background">
          <AppHeader />
          <DesktopActionRibbon />
          <main className="container mx-auto px-4 py-6 pb-24 lg:pb-6">
            <ErrorBoundary>{children}</ErrorBoundary>
          </main>
          <MobileBottomNav />
          <PWAInstallPrompt />
        </div>
      </TagsProvider>
    </SettingsProvider>
  );
}