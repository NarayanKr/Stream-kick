import { pgTable, text, serial, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const matches = pgTable("matches", {
  id: serial("id").primaryKey(),
  sportType: text("sport_type").notNull().default("Football"), // Football, Cricket, F1, etc.
  homeTeam: text("home_team").notNull(),
  awayTeam: text("away_team").notNull(),
  homeLogo: text("home_logo"),
  awayLogo: text("away_logo"),
  startTime: timestamp("start_time").notNull(),
  competition: text("competition").notNull(), // Tournament / league
  status: text("status").notNull().default("scheduled"), // scheduled, live, finished
});

export const streams = pgTable("streams", {
  id: serial("id").primaryKey(),
  matchId: integer("match_id").notNull(),
  streamerName: text("streamer_name").notNull(),
  url: text("url").notNull(),
  embedCode: text("embed_code"),
  quality: text("quality").notNull(), // 720p, 1080p, 4k
  adIntrusiveness: text("ad_intrusiveness").notNull(), // Low, Medium, High
  language: text("language").notNull().default("English"),
  upvotes: integer("upvotes").default(0),
});

export const matchesRelations = relations(matches, ({ many }) => ({
  streams: many(streams),
}));

export const streamsRelations = relations(streams, ({ one }) => ({
  match: one(matches, {
    fields: [streams.matchId],
    references: [matches.id],
  }),
}));

export const insertMatchSchema = createInsertSchema(matches).omit({ id: true });
export const insertStreamSchema = createInsertSchema(streams).omit({ id: true, upvotes: true });

export type Match = typeof matches.$inferSelect;
export type InsertMatch = z.infer<typeof insertMatchSchema>;
export type Stream = typeof streams.$inferSelect;
export type InsertStream = z.infer<typeof insertStreamSchema>;
