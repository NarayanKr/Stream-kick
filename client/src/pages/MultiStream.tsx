import { Navbar } from "@/components/Navbar";
import { useMatches } from "@/hooks/use-matches";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Maximize2, Grid2X2, LayoutGrid, Layout, X } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Match, Stream } from "@shared/schema";

export default function MultiStream() {
  const { data: matches } = useMatches();
  const [streams, setStreams] = useState<(Stream | null)[]>([null, null, null, null]);
  const [layout, setLayout] = useState<"2x2" | "1x2" | "2x1">("2x2");

  const handleAddStream = (index: number, stream: Stream) => {
    const newStreams = [...streams];
    newStreams[index] = stream;
    setStreams(newStreams);
  };

  const handleRemoveStream = (index: number) => {
    const newStreams = [...streams];
    newStreams[index] = null;
    setStreams(newStreams);
  };

  return (
    <div className="min-h-screen bg-background pb-12">
      <Navbar />

      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 bg-card border border-border/50 p-6 rounded-2xl">
          <div className="flex items-center gap-4">
            <div className="bg-primary/10 p-3 rounded-xl">
              <Layout className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-display font-bold">Multi Stream</h1>
              <p className="text-muted-foreground text-sm">Watch multiple events at once</p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-secondary/50 p-1 rounded-xl border border-border/50">
            <Button
              variant={layout === "2x2" ? "default" : "ghost"}
              size="icon"
              onClick={() => setLayout("2x2")}
              className="h-9 w-9"
            >
              <LayoutGrid className="w-4 h-4" />
            </Button>
            <Button
              variant={layout === "1x2" ? "default" : "ghost"}
              size="icon"
              onClick={() => setLayout("1x2")}
              className="h-9 w-9"
            >
              <Grid2X2 className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Grid */}
        <div className={`grid gap-4 ${layout === "2x2" ? "grid-cols-2" : "grid-cols-1 md:grid-cols-2"} aspect-video`}>
          {streams.map((stream, index) => (
            <Card
              key={index}
              className="relative aspect-video bg-black/40 border-dashed border-2 border-border/50 flex flex-col items-center justify-center group overflow-hidden"
            >
              {stream ? (
                <div className="absolute inset-0 w-full h-full bg-black">
                   {stream.embedCode ? (
                    <div 
                      className="w-full h-full flex items-center justify-center"
                      dangerouslySetInnerHTML={{ __html: stream.embedCode }} 
                    />
                  ) : (
                    <iframe
                      src={stream.url}
                      className="w-full h-full border-0"
                      allowFullScreen
                      allow="autoplay; encrypted-media"
                    />
                  )}
                  <Button
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10 h-8 w-8"
                    onClick={() => handleRemoveStream(index)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <Dialog>
                  <DialogTrigger asChild>
                    <div className="flex flex-col items-center gap-3 cursor-pointer hover:text-primary transition-colors group/btn">
                      <div className="bg-secondary/50 p-4 rounded-full group-hover/btn:bg-primary/20 transition-all">
                        <Plus className="w-6 h-6" />
                      </div>
                      <span className="font-medium">Add Stream</span>
                    </div>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[600px] h-[80vh] flex flex-col p-0 overflow-hidden">
                    <DialogHeader className="p-6 border-b border-border/50">
                      <DialogTitle>Select a Stream</DialogTitle>
                    </DialogHeader>
                    <ScrollArea className="flex-1 p-6">
                      <div className="grid gap-6">
                        {matches?.filter(m => m.status === 'live').map((match) => (
                          <div key={match.id} className="space-y-3">
                            <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground px-2">
                              {match.homeTeam} vs {match.awayTeam}
                            </h4>
                            <div className="grid gap-2">
                              {/* In a real app we'd fetch streams per match, for now we assume they might be in a separate field or use mock data */}
                              {/* For simplicity we'll show a button for the default stream if available */}
                              <Button
                                variant="outline"
                                className="justify-start h-auto py-3 px-4 flex-col items-start gap-1 bg-secondary/30 border-border/50 hover:border-primary/50"
                                onClick={() => {
                                    // Normally we'd fetch the stream, for now we'll just create a mock or use the crackstreams URL
                                    handleAddStream(index, {
                                        id: match.id,
                                        matchId: match.id,
                                        streamerName: "Default Stream",
                                        url: "https://crackstreams24.cfd/",
                                        quality: "1080p",
                                        adIntrusiveness: "Medium",
                                        language: "English",
                                        upvotes: 0
                                    } as Stream);
                                }}
                              >
                                <span className="font-bold">Watch Stream</span>
                                <span className="text-xs text-muted-foreground italic">Powered by PitchSide</span>
                              </Button>
                            </div>
                          </div>
                        ))}
                        {(!matches || matches.filter(m => m.status === 'live').length === 0) && (
                          <p className="text-center text-muted-foreground py-12">No live matches available to stream.</p>
                        )}
                      </div>
                    </ScrollArea>
                  </DialogContent>
                </Dialog>
              )}
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
