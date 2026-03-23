"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Download, X, Smartphone } from "lucide-react";
import { cn } from "@/lib/utils";

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

interface NavigatorWithStandalone extends Navigator {
  standalone?: boolean;
}

export function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    const checkInstalled = () => {
      if (
        window.matchMedia("(display-mode: standalone)").matches ||
        (window.navigator as NavigatorWithStandalone).standalone ||
        document.referrer.includes("android-app://")
      ) {
        setIsInstalled(true);
        return true;
      }
      return false;
    };

    const checkIOS = () => {
      return /iPad|iPhone|iPod/.test(navigator.userAgent);
    };

    setIsIOS(checkIOS());

    if (checkInstalled()) {
      return;
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);

      setTimeout(() => {
        setShowPrompt(true);
      }, 5000);
    };

    const handleAppInstalled = () => {
      setShowPrompt(false);
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    try {
      await deferredPrompt.prompt();
      await deferredPrompt.userChoice;

      setDeferredPrompt(null);
      setShowPrompt(false);
    } catch {
      // Installation failed or was cancelled
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem("pwa-install-prompt-dismissed", "true");
  };

  if (
    isInstalled ||
    !showPrompt ||
    localStorage.getItem("pwa-install-prompt-dismissed")
  ) {
    return null;
  }

  if (isIOS) {
    return (
      <Card
        className={cn(
          "fixed right-4 bottom-4 left-4 z-50 mx-auto max-w-sm",
          "lg:right-auto lg:bottom-6 lg:left-6",
        )}
      >
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Smartphone className="text-primary h-5 w-5" />
              <CardTitle className="text-base">Instaliraj Računicu</CardTitle>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDismiss}
              className="h-6 w-6 p-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <CardDescription className="text-sm leading-relaxed">
            Za instalaciju na iOS: Dodirni <strong>Podeli</strong> dugme u
            Safari i izaberi <strong>Dodaj na početni ekran</strong>.
          </CardDescription>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      className={cn(
        "fixed right-4 bottom-4 left-4 z-50 mx-auto max-w-sm",
        "lg:right-auto lg:bottom-6 lg:left-6",
      )}
    >
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Download className="text-primary h-5 w-5" />
            <CardTitle className="text-base">Instaliraj Računicu</CardTitle>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDismiss}
            className="h-6 w-6 p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <CardDescription className="text-sm">
          Instaliraj aplikaciju za brži pristup i bolje korisničko iskustvo
        </CardDescription>
        <div className="flex gap-2">
          <Button onClick={handleInstall} size="sm" className="flex-1">
            <Download className="mr-2 h-4 w-4" />
            Instaliraj
          </Button>
          <Button variant="outline" size="sm" onClick={handleDismiss}>
            Ne sada
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
