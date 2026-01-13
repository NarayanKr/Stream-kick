import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { insertStreamSchema } from "@shared/schema";

import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get(api.matches.list.path, async (req, res) => {
    const matches = await storage.getMatches();
    res.json(matches);
  });

  // Health check endpoint
  app.get("/api/health", async (req, res) => {
    res.json({ 
      status: "operational", 
      timestamp: new Date().toISOString(),
      services: {
        api: "healthy",
        database: "healthy"
      }
    });
  });

  app.post("/api/feedback", async (req, res) => {
    try {
      const { name, email, message } = req.body;
      
      console.log(`FEEDBACK RECEIVED from ${name} (${email}): ${message}`);

      if (resend) {
        await resend.emails.send({
          from: "onboarding@resend.dev",
          to: "sumanarayan42@gmail.com",
          subject: `New Feedback from ${name}`,
          text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
        });
        console.log("Email sent via Resend");
      } else {
        console.log("RESEND_API_KEY not found, email not sent");
      }

      res.status(200).json({ message: "Feedback sent successfully" });
    } catch (e) {
      console.error("Feedback error:", e);
      res.status(500).json({ message: "Failed to process feedback" });
    }
  });

  app.get(api.matches.get.path, async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(404).json({ message: "Invalid ID" });

    const match = await storage.getMatch(id);
    if (!match) return res.status(404).json({ message: "Match not found" });
    res.json(match);
  });

  app.post(api.streams.create.path, async (req, res) => {
    const matchId = parseInt(req.params.id);
    if (isNaN(matchId)) return res.status(400).json({ message: "Invalid Match ID" });

    try {
        // We need to inject matchId into the body or validate it separate
        // The schema in shared/routes expects input without matchId, but storage needs it.
        const input = api.streams.create.input.parse(req.body);
        const stream = await storage.createStream({ ...input, matchId });
        res.status(201).json(stream);
    } catch (e) {
        if (e instanceof z.ZodError) {
            return res.status(400).json({ message: e.errors[0].message });
        }
        res.status(500).json({ message: "Internal Server Error" });
    }
  });

    app.post(api.streams.vote.path, async (req, res) => {
        const id = parseInt(req.params.id);
        if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });

        const { increment } = req.body;
        const stream = await storage.voteStream(id, increment);
        if (!stream) return res.status(404).json({ message: "Stream not found" });
        res.json(stream);
    });

  // Seed data
  const matches = await storage.getMatches();
  if (matches.length === 0) {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const m1 = await storage.createMatch({
        sportType: "Football",
        homeTeam: "Real Madrid",
        awayTeam: "Barcelona",
        startTime: tomorrow,
        competition: "La Liga",
        status: "scheduled"
    });

    const m2 = await storage.createMatch({
        sportType: "Football",
        homeTeam: "Manchester City",
        awayTeam: "Liverpool",
        startTime: today,
        competition: "Premier League",
        status: "live"
    });

    await storage.createMatch({
        sportType: "Football",
        homeTeam: "Bayern Munich",
        awayTeam: "Dortmund",
        startTime: tomorrow,
        competition: "Bundesliga",
        status: "scheduled"
    });

    const m3 = await storage.createMatch({
        sportType: "Football",
        homeTeam: "Eintracht Frankfurt",
        awayTeam: "VfB Stuttgart",
        startTime: tomorrow,
        competition: "Bundesliga",
        status: "scheduled"
    });

    await storage.createStream({
        matchId: m3.id,
        streamerName: "PappaHD",
        url: "https://pappahd.pro/stuttgart-vs-eintracht-frankfurt/",
        quality: "1080p",
        adIntrusiveness: "Low",
        language: "German"
    });

    await storage.createStream({
        matchId: m3.id,
        streamerName: "BundesligaTV",
        url: "https://example.com/bundesliga1",
        quality: "1080p",
        adIntrusiveness: "Low",
        language: "German"
    });

    await storage.createStream({
        matchId: m3.id,
        streamerName: "PandasFootball",
        url: "https://pandasfootball.icu/pcsa559/p1.php",
        quality: "1080p",
        adIntrusiveness: "Medium",
        language: "German"
    });

    await storage.createStream({
        matchId: m3.id,
        streamerName: "SportZone",
        url: "https://sportzone.su/match/stuttgart-vs-eintracht-frankfurt-2026-01-13",
        quality: "1080p",
        adIntrusiveness: "Medium",
        language: "German"
    });

    await storage.createStream({
        matchId: m3.id,
        streamerName: "PawaStreams",
        url: "https://pawastreams.net/stuttgart-vs-frankfurt/96946/",
        quality: "720p",
        adIntrusiveness: "Low",
        language: "English"
    });

    await storage.createStream({
        matchId: m3.id,
        streamerName: "ESPN SportsBizz 1",
        url: "https://espnsportsbizz.blogspot.com/2026/01/blog-post.html",
        quality: "1080p",
        adIntrusiveness: "Low",
        language: "English"
    });

    await storage.createStream({
        matchId: m3.id,
        streamerName: "MutStreams",
        url: "https://espnsportsbizz.blogspot.com/2026/01/welcome-to-mutstreams2.html",
        quality: "1080p",
        adIntrusiveness: "Low",
        language: "English"
    });

    // Additional Matches
    await storage.createMatch({
        sportType: "Football",
        homeTeam: "Arsenal",
        awayTeam: "Chelsea",
        startTime: new Date(today.getTime() + 2 * 60 * 60 * 1000), // Live soon
        competition: "Premier League",
        status: "scheduled"
    });

    await storage.createMatch({
        sportType: "Football",
        homeTeam: "Juventus",
        awayTeam: "AC Milan",
        homeLogo: "/images/juventus.jpg",
        startTime: tomorrow,
        competition: "Serie A",
        status: "scheduled"
    });

    const psgMatch = await storage.createMatch({
        sportType: "Football",
        homeTeam: "PSG",
        awayTeam: "Marseille",
        startTime: today,
        competition: "Ligue 1",
        status: "live"
    });

    await storage.createStream({
        matchId: psgMatch.id,
        streamerName: "ESPN",
        url: "https://StreamSports99.website",
        embedCode: `<div style="max-width:800px;margin:0 auto;font-family:system-ui,sans-serif;">
  <div style="background:#1a1a2e;padding:12px 16px;border-radius:8px 8px 0 0;border:1px solid #333;border-bottom:none;">
    <h3 style="margin:0;color:#fff;font-size:16px;">ESPN - Live Stream</h3>
  </div>
  <div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:0 0 8px 8px;border:1px solid #333;border-top:none;">
    <iframe src="https://cdn-live.tv/api/v1/channels/player/?name=ESPN&code=us&user=cdnlivetv&plan=free" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allowfullscreen allow="autoplay;encrypted-media;picture-in-picture"></iframe>
  </div>
  <div style="background:#1a1a2e;padding:8px 16px;border-radius:0 0 8px 8px;border:1px solid #333;border-top:none;text-align:center;">
    <a href="https://StreamSports99.website" target="_blank" style="color:#22c55e;text-decoration:none;font-size:12px;">Powered by StreamSports99</a>
  </div>
</div>`,
        quality: "1080p",
        adIntrusiveness: "Low",
        language: "English"
    });

    await storage.createMatch({
        sportType: "Football",
        homeTeam: "Inter Milan",
        awayTeam: "Napoli",
        startTime: new Date(today.getTime() + 24 * 60 * 60 * 1000),
        competition: "Serie A",
        status: "scheduled"
    });

    await storage.createMatch({
        sportType: "Football",
        homeTeam: "Tottenham",
        awayTeam: "Newcastle",
        startTime: new Date(today.getTime() + 48 * 60 * 60 * 1000),
        competition: "Premier League",
        status: "scheduled"
    });

    // New non-football matches
    await storage.createMatch({
        sportType: "Cricket",
        homeTeam: "India",
        awayTeam: "Australia",
        startTime: tomorrow,
        competition: "ICC Champions Trophy",
        status: "scheduled"
    });

    await storage.createMatch({
        sportType: "F1",
        homeTeam: "Monaco Grand Prix",
        awayTeam: "Qualifying",
        startTime: today,
        competition: "Formula 1",
        status: "live"
    });

    await storage.createStream({
        matchId: m1.id,
        streamerName: "StreamKing",
        url: "https://example.com/stream1",
        quality: "1080p",
        adIntrusiveness: "Low",
        language: "English"
    });

    await storage.createStream({
        matchId: m1.id,
        streamerName: "SoccerLive",
        url: "https://example.com/stream2",
        quality: "720p",
        adIntrusiveness: "Medium",
        language: "Spanish"
    });

    await storage.createStream({
        matchId: m2.id,
        streamerName: "EPLFan",
        url: "https://example.com/stream3",
        quality: "4k",
        adIntrusiveness: "High",
        language: "English"
    });
  }

  return httpServer;
}
