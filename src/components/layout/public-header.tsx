import Link from "next/link";
import { Menu, X, Github } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/theme-toggle";
import { Logo } from "@/components/logo";

export const PublicHeader = () => {
  return (
    <header className="bg-background/95 supports-[backdrop-filter]:bg-background/60 sticky top-0 z-10 border-b backdrop-blur">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Logo />

          <nav className="hidden items-center gap-6 md:flex">
            <a
              href="#kako-funkcionise"
              className="text-muted-foreground hover:text-foreground text-sm font-medium transition-colors"
            >
              Kako funkcioniše
            </a>
            <a
              href="#funkcije"
              className="text-muted-foreground hover:text-foreground text-sm font-medium transition-colors"
            >
              Funkcije
            </a>
            <a
              href="#aplikacija"
              className="text-muted-foreground hover:text-foreground text-sm font-medium transition-colors"
            >
              Aplikacija
            </a>
            <a
              href="#pitanja"
              className="text-muted-foreground hover:text-foreground text-sm font-medium transition-colors"
            >
              Pitanja
            </a>
          </nav>

          <div className="hidden items-center gap-4 md:flex">
            <a
              href="https://github.com/shommey/racunica"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              <Github className="h-4 w-4" />
              GitHub
            </a>

            <ThemeToggle />

            <div className="bg-border h-5 w-px" />

            <Link href="/api/auth/signin">
              <Button variant="default" size="sm">
                Uloguj se
              </Button>
            </Link>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle />

            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm" className="h-9 w-9 p-0">
                  <Menu className="h-4 w-4" />
                  <span className="sr-only">Toggle menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                className="w-[300px] px-6 py-6 sm:w-[350px]"
              >
                <SheetHeader className="flex-row items-center justify-between px-0 text-left">
                  <SheetTitle className="text-foreground text-xl font-bold">
                    Meni
                  </SheetTitle>
                  <SheetClose asChild>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <X className="h-4 w-4" />
                      <span className="sr-only">Close menu</span>
                    </Button>
                  </SheetClose>
                </SheetHeader>

                <nav className="flex flex-col gap-1">
                  <SheetClose asChild>
                    <a
                      href="#kako-funkcionise"
                      className="text-foreground hover:text-primary hover:bg-accent/50 -mx-3 rounded-lg px-3 py-3 text-base font-medium transition-all duration-200"
                    >
                      Kako funkcioniše
                    </a>
                  </SheetClose>
                  <SheetClose asChild>
                    <a
                      href="#funkcije"
                      className="text-foreground hover:text-primary hover:bg-accent/50 -mx-3 rounded-lg px-3 py-3 text-base font-medium transition-all duration-200"
                    >
                      Funkcije
                    </a>
                  </SheetClose>
                  <SheetClose asChild>
                    <a
                      href="#aplikacija"
                      className="text-foreground hover:text-primary hover:bg-accent/50 -mx-3 rounded-lg px-3 py-3 text-base font-medium transition-all duration-200"
                    >
                      Aplikacija
                    </a>
                  </SheetClose>
                  <SheetClose asChild>
                    <a
                      href="#pitanja"
                      className="text-foreground hover:text-primary hover:bg-accent/50 -mx-3 rounded-lg px-3 py-3 text-base font-medium transition-all duration-200"
                    >
                      Pitanja
                    </a>
                  </SheetClose>
                </nav>

                <div className="border-border mt-8 border-t pt-6 space-y-3">
                  <a
                    href="https://github.com/shommey/racunica"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 -mx-3 rounded-lg px-3 py-3 text-base font-medium text-foreground hover:text-primary hover:bg-accent/50 transition-all duration-200"
                  >
                    <Github className="h-5 w-5" />
                    GitHub
                  </a>
                  <Link href="/api/auth/signin" className="block">
                    <Button variant="default" size="lg" className="w-full">
                      Uloguj se
                    </Button>
                  </Link>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
};
