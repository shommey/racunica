import { Github } from "lucide-react";

export function PublicFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative py-12 bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800">
      <div className="container mx-auto px-4">
        <div className="flex flex-col items-center justify-center space-y-6">
          <div className="text-center">
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
              Računi
              <span className="from-primary bg-gradient-to-r to-emerald-600 bg-clip-text text-transparent">
                ca
              </span>
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
              Zaboravi na neplaćene račune.
            </p>
          </div>

          {/* Made with love */}
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
            <span className="text-sm">Made with ❤️</span>
            <span className="text-sm">by</span>
            <a
              href="https://github.com/shommey/racunica"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:text-primary dark:text-white dark:hover:text-primary transition-colors"
            >
              <Github className="h-4 w-4" />
              Shommey
            </a>
          </div>

          {/* Copyright */}
          <div className="text-center text-xs text-slate-500 dark:text-slate-500">
            © {currentYear} Računica. Sva prava zadržana.
          </div>
        </div>
      </div>
    </footer>
  );
}