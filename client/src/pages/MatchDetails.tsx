import { useRoute } from "wouter";
import { useMatch, useVoteStream } from "@/hooks/use-matches";
import { Navbar } from "@/components/Navbar";
import { StreamForm } from "@/components/StreamForm";
import { Loader2, ArrowLeft, ExternalLink, ThumbsUp, ShieldAlert, MonitorPlay, Wifi, AlertTriangle } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import clsx from "clsx";

export default function MatchDetails() {
  const [, params] = useRoute("/match/:id");
  const matchId = parseInt(params?.id || "0");
  const { data: match, isLoading, error } = useMatch(matchId);
  const voteMutation = useVoteStream();

  if (isLoading) return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    </div>
  );

  if (error || !match) return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <div className="flex-1 flex flex-col items-center justify-center p-4 text-center">
        <h2 className="text-2xl font-bold mb-2">Match not found</h2>
        <Link href="/" className="text-primary hover:underline">Return Home</Link>
      </div>
    </div>
  );

  const handleVote = (streamId: number) => {
    voteMutation.mutate({ id: streamId, matchId, increment: true });
  };

  return (
    <div className="min-h-screen bg-background pb-12">
      <Navbar />
      
      {/* Match Header */}
      <div className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          <Link href="/" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to matches
          </Link>
          
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
             <div className="flex-1 text-center md:text-right">
                <h1 className="text-3xl md:text-5xl font-display font-bold">{match.homeTeam}</h1>
             </div>
             
             <div className="flex flex-col items-center">
                <span className="text-sm font-medium text-muted-foreground uppercase tracking-widest mb-2">{match.competition}</span>
                <div className="text-xl md:text-2xl font-mono font-bold bg-secondary/50 px-4 py-2 rounded-lg border border-white/5">
                  VS
                </div>
                <div className="mt-3 text-sm text-muted-foreground flex items-center gap-1.5">
                   {match.status === 'live' ? (
                      <span className="text-red-500 font-bold animate-pulse">LIVE NOW</span>
                   ) : (
                      format(new Date(match.startTime), "MMM d, HH:mm")
                   )}
                </div>
             </div>
             
             <div className="flex-1 text-center md:text-left">
                <h1 className="text-3xl md:text-5xl font-display font-bold">{match.awayTeam}</h1>
             </div>
          </div>
        </div>
      </div>

      {/* Streams Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row items-center justify-between mb-8 gap-4">
          <div>
            <h2 className="text-2xl font-display font-bold flex items-center gap-2">
              <MonitorPlay className="w-6 h-6 text-primary" />
              Available Streams
            </h2>
            <p className="text-muted-foreground mt-1">
              {match.streams?.length || 0} links found. Verified by the community.
            </p>
          </div>
          <StreamForm matchId={match.id} />
        </div>

        {!match.streams || match.streams.length === 0 ? (
          <div className="text-center py-16 bg-card/50 rounded-2xl border border-dashed border-border">
            <Wifi className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground">No streams available yet</h3>
            <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
              Be the first to add a stream link for this match and help the community!
            </p>
            <StreamForm matchId={match.id} />
          </div>
        ) : (
          <div className="grid gap-4">
            {match.streams
              .sort((a, b) => (b.upvotes || 0) - (a.upvotes || 0))
              .map((stream) => (
              <div 
                key={stream.id} 
                className="bg-card hover:bg-card/80 border border-border/50 rounded-xl p-4 md:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all duration-200 hover:shadow-lg hover:shadow-black/20 hover:border-primary/20"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="font-bold text-lg text-foreground truncate">{stream.streamerName}</h3>
                    {stream.quality && (
                      <span className={clsx(
                        "px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide border",
                        stream.quality.includes("1080") || stream.quality.includes("4k") 
                          ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" 
                          : stream.quality.includes("720") 
                          ? "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
                          : "bg-zinc-500/10 text-zinc-500 border-zinc-500/20"
                      )}>
                        {stream.quality}
                      </span>
                    )}
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                     <span className="flex items-center gap-1.5">
                       <span className="w-1 h-1 rounded-full bg-current opacity-50" />
                       {stream.language}
                     </span>
                     
                     <span className={clsx(
                        "flex items-center gap-1.5",
                        stream.adIntrusiveness === "None" || stream.adIntrusiveness === "Low"
                          ? "text-emerald-500"
                          : stream.adIntrusiveness === "Medium"
                          ? "text-yellow-500"
                          : "text-red-500"
                     )}>
                        <ShieldAlert className="w-3.5 h-3.5" />
                        Ads: {stream.adIntrusiveness}
                     </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto">
                   <div className="flex items-center bg-secondary/50 rounded-lg border border-border/50">
                      <div className="px-3 py-2 text-sm font-mono font-medium text-muted-foreground border-r border-border/50">
                        {stream.upvotes || 0}
                      </div>
                      <button 
                        onClick={() => handleVote(stream.id)}
                        disabled={voteMutation.isPending}
                        className="px-3 py-2 hover:bg-white/5 text-muted-foreground hover:text-primary transition-colors disabled:opacity-50"
                        title="Upvote this stream"
                      >
                        <ThumbsUp className="w-4 h-4" />
                      </button>
                   </div>
                   
                   <Button 
                     asChild 
                     className="flex-1 md:flex-none bg-primary hover:bg-primary/90 text-white font-semibold shadow-lg shadow-primary/20"
                   >
                     <a href={stream.url} target="_blank" rel="noopener noreferrer">
                       Watch Stream
                       <ExternalLink className="w-4 h-4 ml-2" />
                     </a>
                   </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
