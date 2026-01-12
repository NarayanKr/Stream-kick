import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { InsertStream } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

// ============================================
// READ HOOKS
// ============================================

export function useMatches() {
  return useQuery({
    queryKey: [api.matches.list.path],
    queryFn: async () => {
      const res = await fetch(api.matches.list.path);
      if (!res.ok) throw new Error("Failed to fetch matches");
      const data = await res.json();
      return api.matches.list.responses[200].parse(data);
    },
  });
}

export function useMatch(id: number) {
  return useQuery({
    queryKey: [api.matches.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.matches.get.path, { id });
      const res = await fetch(url);
      if (!res.ok) {
        if (res.status === 404) return null;
        throw new Error("Failed to fetch match details");
      }
      const data = await res.json();
      return api.matches.get.responses[200].parse(data);
    },
  });
}

// ============================================
// MUTATION HOOKS
// ============================================

export function useCreateStream(matchId: number) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: Omit<InsertStream, "matchId">) => {
      const url = buildUrl(api.streams.create.path, { id: matchId });
      // Validate with Zod before sending if possible, but here we trust the form
      const res = await fetch(url, {
        method: api.streams.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.message || "Failed to add stream");
      }

      return api.streams.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.matches.get.path, matchId] });
      toast({
        title: "Stream Added",
        description: "Thanks for contributing to the community!",
        variant: "default", 
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useVoteStream() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, matchId, increment }: { id: number, matchId: number, increment: boolean }) => {
        const url = buildUrl(api.streams.vote.path, { id });
        const res = await fetch(url, {
            method: api.streams.vote.method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ increment })
        });
        
        if (!res.ok) throw new Error("Failed to vote");
        return api.streams.vote.responses[200].parse(await res.json());
    },
    onSuccess: (_, variables) => {
        // Invalidate the match details to refresh the stream list
        queryClient.invalidateQueries({ queryKey: [api.matches.get.path, variables.matchId] });
    }
  });
}
