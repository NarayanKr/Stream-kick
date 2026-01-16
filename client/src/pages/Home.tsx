import { useMatches } from "@/hooks/use-matches";
import { MatchCard } from "@/components/MatchCard";
import { Navbar } from "@/components/Navbar";
import { Loader2, Search } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";

export default function Home() {
  const { data: matches, isLoading, error } = useMatches();
  const [search, setSearch] = useState("");

  const filteredMatches = matches?.filter(m => 
    m.homeTeam.toLowerCase().includes(search.toLowerCase()) || 
    m.awayTeam.toLowerCase().includes(search.toLowerCase()) ||
    m.competition.toLowerCase().includes(search.toLowerCase())
  );

  const liveMatches = filteredMatches?.filter(m => m.status === "live") || [];
  const upcomingMatches = filteredMatches?.filter(m => m.status !== "live") || [];

  return (
    <div className="min-h-screen bg-background pb-12">
      <Navbar />
      
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-card border-b border-border mb-8">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-transparent to-background/90 pointer-events-none"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 text-center">
          <h1 className="text-4xl md:text-6xl font-display font-bold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-white/60">
            Never Miss a Kickoff
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            The premium aggregator for high-quality football streams. Find verified links, ad-ratings, and community upvotes.
          </p>
          
          <div className="max-w-md mx-auto relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-muted-foreground" />
            </div>
            <Input 
              className="pl-10 h-12 bg-background/50 backdrop-blur border-border focus:ring-primary/50 text-base rounded-xl"
              placeholder="Search teams or competitions..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
            <p className="text-muted-foreground">Loading matches...</p>
          </div>
        ) : error ? (
          <div className="text-center py-20 bg-destructive/10 rounded-2xl border border-destructive/20">
            <h3 className="text-xl font-bold text-destructive mb-2">Failed to load matches</h3>
            <p className="text-muted-foreground">Please try again later.</p>
          </div>
        ) : (
          <div className="space-y-12 animate-enter">
            {/* Live Matches */}
            {liveMatches.length > 0 && (
              <section>
                <div className="flex items-center gap-3 mb-6">
                  <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse"></div>
                  <h2 className="text-2xl font-display font-bold">Live Now</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {liveMatches.map((match) => (
                    <MatchCard key={match.id} match={match} />
                  ))}
                </div>
              </section>
            )}

            {/* Upcoming Matches */}
            <section>
              <h2 className="text-2xl font-display font-bold mb-6">Upcoming Matches</h2>
              {upcomingMatches.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-border rounded-2xl">
                  <p className="text-muted-foreground">No upcoming matches found matching your search.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {upcomingMatches.map((match) => (
                    <MatchCard key={match.id} match={match} />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
