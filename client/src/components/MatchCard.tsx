import { format } from "date-fns";
import { Link } from "wouter";
import { CalendarClock, Tv } from "lucide-react";
import type { Match } from "@shared/schema";

interface MatchCardProps {
  match: Match;
}

export function MatchCard({ match }: MatchCardProps) {
  const isLive = match.status === "live";
  
  return (
    <Link href={`/match/${match.id}`} className="block group">
      <div className="relative overflow-hidden rounded-2xl bg-card border border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary/5 h-full">
        {/* Status Indicator Stripe */}
        <div className={`absolute top-0 left-0 right-0 h-1 ${isLive ? 'bg-red-500 animate-pulse' : 'bg-transparent'}`} />
        
        <div className="p-6 flex flex-col h-full justify-between">
          {/* Header: Competition & Time */}
          <div className="flex justify-between items-start mb-6">
            <span className="inline-flex items-center rounded-md bg-secondary px-2 py-1 text-xs font-medium text-secondary-foreground ring-1 ring-inset ring-white/10">
              {match.competition}
            </span>
            <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              {isLive ? (
                <span className="flex items-center gap-1.5 text-red-500">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                  </span>
                  LIVE
                </span>
              ) : (
                <>
                  <CalendarClock className="w-3.5 h-3.5" />
                  {format(new Date(match.startTime), "MMM d, HH:mm")}
                </>
              )}
            </div>
          </div>

          {/* Teams */}
          <div className="flex flex-col items-center gap-4 mb-6">
            <div className="flex w-full items-center justify-between gap-4">
              <div className="flex-1 flex flex-col items-end gap-2 text-right">
                {match.homeLogo && (
                  <div className="w-10 h-10 flex items-center justify-center bg-white/5 rounded-lg p-1">
                    <img src={match.homeLogo} alt={match.homeTeam} className="max-w-full max-h-full object-contain" />
                  </div>
                )}
                <h3 className="font-display font-bold text-lg md:text-xl leading-tight text-foreground group-hover:text-primary transition-colors">
                  {match.homeTeam}
                </h3>
              </div>
              
              <div className="flex flex-col items-center justify-center min-w-[40px]">
                <span className="text-muted-foreground font-display text-sm font-medium">VS</span>
              </div>
              
              <div className="flex-1 flex flex-col items-start gap-2 text-left">
                {match.awayLogo && (
                  <div className="w-10 h-10 flex items-center justify-center bg-white/5 rounded-lg p-1">
                    <img src={match.awayLogo} alt={match.awayTeam} className="max-w-full max-h-full object-contain" />
                  </div>
                )}
                <h3 className="font-display font-bold text-lg md:text-xl leading-tight text-foreground group-hover:text-primary transition-colors">
                  {match.awayTeam}
                </h3>
              </div>
            </div>
          </div>

          {/* Footer Action */}
          <div className="mt-auto pt-4 border-t border-border/50 flex items-center justify-between text-sm">
            <span className="text-muted-foreground group-hover:text-foreground transition-colors">
              View streams
            </span>
            <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all duration-300">
              <Tv className="w-4 h-4" />
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
