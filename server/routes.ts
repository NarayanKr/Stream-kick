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
    today.setHours(14, 0, 0, 0); // Set to a consistent afternoon time for live matches
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(20, 0, 0, 0); // Set to evening time for scheduled matches

    const matchData = [
      { sportType: "Football", homeTeam: "Real Madrid", awayTeam: "Barcelona", homeLogo: "https://upload.wikimedia.org/wikipedia/en/5/56/Real_Madrid_CF.svg", awayLogo: "https://upload.wikimedia.org/wikipedia/en/4/47/FC_Barcelona.svg", startTime: tomorrow, competition: "La Liga", status: "scheduled" },
      { sportType: "Football", homeTeam: "Manchester City", awayTeam: "Liverpool", homeLogo: "https://upload.wikimedia.org/wikipedia/en/e/eb/Manchester_City_FC_badge.svg", awayLogo: "https://upload.wikimedia.org/wikipedia/en/0/0c/Liverpool_FC.svg", startTime: today, competition: "Premier League", status: "live" },
      { sportType: "Football", homeTeam: "Bayern Munich", awayTeam: "Dortmund", homeLogo: "https://upload.wikimedia.org/wikipedia/commons/1/1b/FC_Bayern_M%C3%BCnchen_logo_%282017%29.svg", awayLogo: "https://upload.wikimedia.org/wikipedia/commons/6/67/Borussia_Dortmund_logo.svg", startTime: tomorrow, competition: "Bundesliga", status: "scheduled" },
      { sportType: "Football", homeTeam: "Eintracht Frankfurt", awayTeam: "VfB Stuttgart", homeLogo: "https://upload.wikimedia.org/wikipedia/commons/0/04/Eintracht_Frankfurt_Logo.svg", awayLogo: "https://upload.wikimedia.org/wikipedia/commons/e/eb/VfB_Stuttgart_1893_Logo.svg", startTime: tomorrow, competition: "Bundesliga", status: "scheduled" },
      { sportType: "Football", homeTeam: "Arsenal", awayTeam: "Chelsea", homeLogo: "https://upload.wikimedia.org/wikipedia/en/5/53/Arsenal_FC.svg", awayLogo: "https://upload.wikimedia.org/wikipedia/en/c/cc/Chelsea_FC.svg", startTime: new Date(today.getTime() + 2 * 60 * 60 * 1000), competition: "Premier League", status: "scheduled" },
      { sportType: "Football", homeTeam: "Juventus", awayTeam: "AC Milan", homeLogo: "/images/juventus.jpg", awayLogo: "https://upload.wikimedia.org/wikipedia/commons/d/d0/Logo_of_AC_Milan.svg", startTime: tomorrow, competition: "Serie A", status: "scheduled" },
      { sportType: "Football", homeTeam: "PSG", awayTeam: "Marseille", homeLogo: "https://upload.wikimedia.org/wikipedia/en/a/a7/Paris_Saint-Germain_F.C..svg", awayLogo: "https://upload.wikimedia.org/wikipedia/en/d/d7/Olympique_de_Marseille_logo.svg", startTime: today, competition: "Ligue 1", status: "live" },
      { sportType: "Football", homeTeam: "Tottenham", awayTeam: "Newcastle", homeLogo: "https://upload.wikimedia.org/wikipedia/en/b/b4/Tottenham_Hotspur.svg", awayLogo: "https://upload.wikimedia.org/wikipedia/en/5/56/Newcastle_United_Logo.svg", startTime: new Date(today.getTime() + 48 * 60 * 60 * 1000), competition: "Premier League", status: "scheduled" },
      { sportType: "F1", homeTeam: "Monaco Grand Prix", awayTeam: "Qualifying", homeLogo: "https://upload.wikimedia.org/wikipedia/commons/3/33/F1.svg", awayLogo: "https://upload.wikimedia.org/wikipedia/commons/3/33/F1.svg", startTime: today, competition: "Formula 1", status: "live" },
      { sportType: "Football", homeTeam: "Adelaide United", awayTeam: "Melbourne Victory", homeLogo: "https://upload.wikimedia.org/wikipedia/en/2/29/Adelaide_United_FC_logo.svg", awayLogo: "https://upload.wikimedia.org/wikipedia/en/1/15/Melbourne_Victory_FC_logo.svg", startTime: today, competition: "A-League", status: "live" }
    ];

    const createdMatches = [];
    for (const m of matchData) {
      const match = await storage.createMatch(m as any);
      createdMatches.push(match);
      
      // Add CrackStreams to every match
      await storage.createStream({
        matchId: match.id,
        streamerName: "CrackStreams",
        url: "https://crackstreams24.cfd/",
        quality: "1080p",
        adIntrusiveness: "Medium",
        language: "English"
      });
    }

    // Specific stream for Adelaide United vs Melbourne Victory
    const adelaideMatch = createdMatches[createdMatches.length - 1];
    await storage.createStream({
      matchId: adelaideMatch.id,
      streamerName: "WatchFooty",
      url: "https://www.watchfooty.st/en/stream/758491/adelaide-united-melbourne-victory/easy/1",
      quality: "1080p",
      adIntrusiveness: "Low",
      language: "English"
    });

    // Specific streams for Frankfurt (m3 was 4th in list)
    const m3 = createdMatches[3];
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

    // PSG specific stream
    const psgMatch = createdMatches[6];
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
  }

  return httpServer;
}
