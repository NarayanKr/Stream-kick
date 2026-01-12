import { Link } from "wouter";
import { AlertTriangle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="flex justify-center">
          <div className="h-24 w-24 bg-destructive/10 rounded-full flex items-center justify-center animate-bounce">
            <AlertTriangle className="h-12 w-12 text-destructive" />
          </div>
        </div>
        
        <h1 className="text-4xl font-display font-bold tracking-tight text-foreground">
          404 - Offside!
        </h1>
        
        <p className="text-muted-foreground text-lg">
          The page you're looking for has been flagged by the referee. It doesn't seem to exist on this pitch.
        </p>

        <Link href="/" className="inline-flex items-center justify-center rounded-xl bg-primary px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-primary/25 transition-all hover:bg-primary/90 hover:scale-105">
          Return to Home
        </Link>
      </div>
    </div>
  );
}
