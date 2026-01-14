import { Link } from "wouter";
import { Tv2, Search } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

export function Navbar() {
  return (
    <nav className="border-b border-border/40 bg-background/50 backdrop-blur-xl sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="bg-gradient-to-tr from-primary to-emerald-400 p-2 rounded-lg group-hover:scale-110 transition-transform duration-200">
                <Tv2 className="h-6 w-6 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight font-display bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
                PitchSide
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-6 ml-4">
              <Link 
                href="/search" 
                className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors flex items-center gap-1.5"
                data-testid="link-search"
              >
                <Search className="w-4 h-4" />
                Search
              </Link>
              <Link 
                href="/schedule" 
                className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
                data-testid="link-schedule"
              >
                Schedule
              </Link>
              <Link 
                href="/multistream" 
                className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
                data-testid="link-multistream"
              >
                Multi Stream
              </Link>
              <Link 
                href="/status" 
                className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
                data-testid="link-status"
              >
                Status
              </Link>
              <Link 
                href="/feedback" 
                className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
                data-testid="link-feedback"
              >
                Feedback
              </Link>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <a 
              href="https://github.com" 
              target="_blank"
              rel="noreferrer"
              className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors hidden sm:block"
            >
              Contribute
            </a>
            <div className="h-8 w-px bg-border/50 hidden sm:block"></div>
            <button className="text-sm font-semibold text-primary bg-primary/10 px-4 py-2 rounded-full hover:bg-primary/20 transition-colors">
              Premium
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
