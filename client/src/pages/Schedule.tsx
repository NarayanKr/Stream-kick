import { useMatches } from "@/hooks/use-matches";
import { MatchCard } from "@/components/MatchCard";
import { Navbar } from "@/components/Navbar";
import { Loader2, Calendar } from "lucide-react";
import { format, isSameDay, parseISO } from "date-fns";

export default function Schedule() {
  const { data: matches, isLoading, error } = useMatches();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
        <p className="text-muted-foreground">Loading schedule...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-20">
          <div className="text-center py-20 bg-destructive/10 rounded-2xl border border-destructive/20">
            <h3 className="text-xl font-bold text-destructive mb-2">Failed to load schedule</h3>
            <p className="text-muted-foreground">Please try again later.</p>
          </div>
        </div>
      </div>
    );
  }

  // Sort matches by date
  const sortedMatches = [...(matches || [])].sort((a, b) => 
    new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  );

  // Group matches by date
  const groupedMatches: { date: Date; matches: typeof sortedMatches }[] = [];
  sortedMatches.forEach((match) => {
    const date = new Date(match.startTime);
    const existingGroup = groupedMatches.find((group) => isSameDay(group.date, date));
    if (existingGroup) {
      existingGroup.matches.push(match);
    } else {
      groupedMatches.push({ date, matches: [match] });
    }
  });

  return (
    <div className="min-h-screen bg-background pb-12">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center gap-4 mb-12">
          <div className="bg-primary/10 p-3 rounded-2xl">
            <Calendar className="w-8 h-8 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-display font-bold">Match Schedule</h1>
            <p className="text-muted-foreground">Browse all upcoming and past matches</p>
          </div>
        </div>

        <div className="space-y-16">
          {groupedMatches.length === 0 ? (
            <div className="text-center py-20 border border-dashed border-border rounded-2xl">
              <p className="text-muted-foreground">No matches scheduled at the moment.</p>
            </div>
          ) : (
            groupedMatches.map((group, idx) => (
              <section key={idx} className="animate-enter" style={{ animationDelay: `${idx * 100}ms` }}>
                <div className="flex items-baseline gap-4 mb-6 border-b border-border pb-4">
                  <h2 className="text-2xl font-display font-bold">
                    {format(group.date, "EEEE, MMMM do")}
                  </h2>
                  <span className="text-muted-foreground font-medium">
                    {group.matches.length} {group.matches.length === 1 ? 'Match' : 'Matches'}
                  </span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {group.matches.map((match) => (
                    <MatchCard key={match.id} match={match} />
                  ))}
                </div>
              </section>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
