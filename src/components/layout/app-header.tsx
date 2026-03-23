import { Github } from "lucide-react"
import { auth } from "@/server/auth"
import { ThemeToggle } from "@/components/theme-toggle"
import { UserMenu } from "@/components/user-menu"
import { Logo } from "@/components/logo"
import { Button } from "@/components/ui/button"

interface HeaderProps {
  showUser?: boolean
  className?: string
}

export const AppHeader = async ({ showUser = true, className }: HeaderProps) => {
  const session = await auth()

  return (
    <header
      className={`sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 ${className ?? ""}`}
    >
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Logo />

          <div className="flex items-center gap-2">
            <a
              href="https://github.com/shommey/racunica"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
            >
              <Button variant="ghost" size="sm" className="h-9 w-9 p-0">
                <Github className="h-4 w-4" />
              </Button>
            </a>

            <ThemeToggle />

            {showUser && session?.user && (
              <>
                {/* Mobile */}
                <div className="sm:hidden">
                  <UserMenu user={session.user} />
                </div>

                {/* Desktop */}
                <div className="hidden sm:flex sm:items-center sm:gap-3">
                  <div className="text-right">
                    {session.user.name && <p className="text-sm font-medium">{session.user.name}</p>}
                    <p className="text-xs text-muted-foreground">{session.user.email}</p>
                  </div>
                  <UserMenu user={session.user} />
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
