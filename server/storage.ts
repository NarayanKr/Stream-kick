import { db } from "./db";
import { matches, streams, type InsertMatch, type InsertStream, type Match, type Stream } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getMatches(): Promise<Match[]>;
  getMatch(id: number): Promise<Match & { streams: Stream[] } | undefined>;
  createMatch(match: InsertMatch): Promise<Match>;
  createStream(stream: InsertStream): Promise<Stream>;
  getStreamsByMatchId(matchId: number): Promise<Stream[]>;
  voteStream(id: number, increment: boolean): Promise<Stream | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getMatches(): Promise<Match[]> {
    return await db.select().from(matches).orderBy(desc(matches.startTime));
  }

  async getMatch(id: number): Promise<Match & { streams: Stream[] } | undefined> {
    const [match] = await db.select().from(matches).where(eq(matches.id, id));
    if (!match) return undefined;

    const matchStreams = await db.select().from(streams).where(eq(streams.matchId, id));
    return { ...match, streams: matchStreams };
  }

  async createMatch(match: InsertMatch): Promise<Match> {
    const [newMatch] = await db.insert(matches).values(match).returning();
    return newMatch;
  }

  async createStream(stream: InsertStream & { embedCode?: string }): Promise<Stream> {
    const [newStream] = await db.insert(streams).values(stream).returning();
    return newStream;
  }

  async getStreamsByMatchId(matchId: number): Promise<Stream[]> {
    return await db.select().from(streams).where(eq(streams.matchId, matchId));
  }

  async voteStream(id: number, increment: boolean): Promise<Stream | undefined> {
    // Basic implementation: fetch, update, return.
    // In a real app, use sql increment
    const [stream] = await db.select().from(streams).where(eq(streams.id, id));
    if (!stream) return undefined;

    const newUpvotes = (stream.upvotes || 0) + (increment ? 1 : -1);
    const [updated] = await db.update(streams)
      .set({ upvotes: newUpvotes })
      .where(eq(streams.id, id))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
