import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/Home";
import Schedule from "@/pages/Schedule";
import Status from "@/pages/Status";
import Feedback from "@/pages/Feedback";
import MatchDetails from "@/pages/MatchDetails";
import MultiStream from "@/pages/MultiStream";
import NotFound from "@/pages/not-found";

import { ThemeProvider } from "@/hooks/use-theme";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/schedule" component={Schedule} />
      <Route path="/multistream" component={MultiStream} />
      <Route path="/status" component={Status} />
      <Route path="/feedback" component={Feedback} />
      <Route path="/match/:id" component={MatchDetails} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <div className="flex flex-col min-h-screen">
            <div className="flex-1">
              <Router />
            </div>
            <footer className="border-t border-border/40 bg-background/50 backdrop-blur-xl py-4">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                <span className="text-[10px] font-medium text-primary uppercase tracking-widest leading-none">
                  Keep in mind we are in beta!
                </span>
              </div>
            </footer>
          </div>
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
