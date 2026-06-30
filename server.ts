import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// List of VPN servers served by the API
const VPN_SERVERS = [
  { id: "som-1", country: "Somalia", city: "Mogadishu", countryCode: "SO", ip: "102.219.124.5", latency: 28, load: 34, isRecommended: true },
  { id: "usa-1", country: "United States", city: "New York", countryCode: "US", ip: "192.241.130.42", latency: 85, load: 52 },
  { id: "usa-2", country: "United States", city: "San Francisco", countryCode: "US", ip: "104.248.60.101", latency: 112, load: 68 },
  { id: "gbr-1", country: "United Kingdom", city: "London", countryCode: "GB", ip: "178.62.24.195", latency: 64, load: 41, isRecommended: true },
  { id: "deu-1", country: "Germany", city: "Frankfurt", countryCode: "DE", ip: "46.101.200.78", latency: 58, load: 72 },
  { id: "jpn-1", country: "Japan", city: "Tokyo", countryCode: "JP", ip: "139.162.115.39", latency: 145, load: 88 },
  { id: "sgp-1", country: "Singapore", city: "Jurong", countryCode: "SG", ip: "128.199.192.15", latency: 120, load: 45 },
  { id: "bra-1", country: "Brazil", city: "São Paulo", countryCode: "BR", ip: "191.235.120.50", latency: 175, load: 29 }
];

// Lazy-loaded GenAI client
let aiClient: GoogleGenAI | null = null;
function getAiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "dummy_key",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Check if Gemini API key is actually set and working
function isApiKeyConfigured() {
  return !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY" && process.env.GEMINI_API_KEY.trim() !== "";
}

// API Routes
app.get("/api/servers", (req, res) => {
  res.json(VPN_SERVERS);
});

// AI analysis route
app.post("/api/security/analyze", async (req, res) => {
  const { activeServer, activeProtocol, logs, userMessage } = req.body;

  // If no server is connected, return a default state
  if (!activeServer) {
    return res.status(400).json({ error: "No active VPN connection selected for analysis." });
  }

  // Graceful fallback if API key is not configured
  if (!isApiKeyConfigured()) {
    console.log("Gemini API key is missing. Using realistic simulated AI response.");
    
    // Provide a beautiful realistic simulation of cybersecurity feedback
    let score = 95;
    let evalText = "WireGuard is the gold standard of modern protocols. Operating over UDP, it leverages state-of-the-art cryptography (Noise protocol framework, Curve25519, ChaCha20, Poly1305) which offers massive performance leaps, minimal battery drain, and near-instant handshakes compared to legacy OpenVPN and IKEv2.";
    let vuls = ["Slight metadata exposure regarding connection times", "Potential speed throttling if local ISP limits UDP traffic"];
    let recs = ["Enable Double VPN or multi-hop routing if you require absolute geolocation masking.", "Perform periodic DNS leak checks.", "Activate Kill Switch to prevent accidental plaintext exposure."];
    let level: 'Low' | 'Medium' | 'High' = 'Low';

    if (activeProtocol === 'OpenVPN_TCP') {
      score = 80;
      evalText = "OpenVPN TCP is highly stable and excellent for bypassing strict network firewalls. However, running over TCP introduces the 'TCP-over-TCP' meltdown risk, which can severely impact performance and latency under high pack-loss conditions.";
      vuls.push("Slow connection handshake and higher latency overhead");
      recs.unshift("Switch to UDP variant or WireGuard to improve throughput speeds.");
    } else if (activeProtocol === 'IKEv2') {
      score = 85;
      evalText = "IKEv2 (Internet Key Exchange version 2) is extremely robust for mobile devices due to its MOBIKE protocol support, allowing seamless recovery when switching between cellular and Wi-Fi networks.";
      vuls.push("Restricted selection of cryptographic algorithms in some standard client implementations");
      recs.push("Ensure your local client is using AES-256-GCM rather than standard CBC mode.");
    }

    if (activeServer.load > 80) {
      score -= 10;
      vuls.push(`High server load (${activeServer.load}%) can lead to packet congestion and latency spikes.`);
      recs.push(`Migrate to a lower-load server in the same region (e.g., Mogadishu or London) to improve stability.`);
      level = 'Medium';
    }

    if (userMessage) {
      evalText = `Regarding your inquiry "${userMessage}": ${evalText} WireGuard and encrypted OpenVPN connections provide substantial defense against custom DPI (Deep Packet Inspection) vectors.`;
    }

    return res.json({
      securityScore: Math.max(10, score),
      summary: `Secured tunnel active via ${activeProtocol} on ${activeServer.city} (${activeServer.country}). Connection is heavily encrypted.`,
      vulnerabilities: vuls,
      recommendations: recs,
      protocolEvaluation: evalText,
      threatLevel: level
    });
  }

  try {
    const ai = getAiClient();
    const prompt = `
      You are an elite, military-grade VPN Security Auditor and AI Cyber-Advisor.
      Evaluate the security and performance profile of this active VPN connection.

      Active Server:
      - City: ${activeServer.city}
      - Country: ${activeServer.country}
      - IP: ${activeServer.ip}
      - Latency: ${activeServer.latency} ms
      - Current Load: ${activeServer.load}%
      
      Active Protocol: ${activeProtocol}
      
      Recent Security and Connection Logs:
      ${JSON.stringify(logs.slice(-10), null, 2)}

      ${userMessage ? `The user also sent a specific question or log file for you to analyze. Answer this query directly inside the evaluation fields: "${userMessage}"` : ""}

      Analyze this configuration, and output your assessment strictly matching the following schema.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["securityScore", "summary", "vulnerabilities", "recommendations", "protocolEvaluation", "threatLevel"],
          properties: {
            securityScore: {
              type: Type.INTEGER,
              description: "A score from 0 to 100 representing the security, performance and reliability integrity. Higher is better."
            },
            summary: {
              type: Type.STRING,
              description: "A professional, reassuring, and concise summary of the active connection state (1-2 sentences)."
            },
            vulnerabilities: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Specific risks, potential weak points, or operational bottlenecks associated with this configuration, protocol, or log entries."
            },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Highly actionable, professional cybersecurity recommendations to optimize protection and network performance."
            },
            protocolEvaluation: {
              type: Type.STRING,
              description: "A detailed evaluation of the active protocol (WireGuard, OpenVPN, etc.) and its encryption profile relative to the server load/latency."
            },
            threatLevel: {
              type: Type.STRING,
              description: "Overall connection threat level: 'Low', 'Medium', or 'High'."
            }
          }
        }
      }
    });

    const parsedResponse = JSON.parse(response.text || "{}");
    res.json(parsedResponse);

  } catch (error: any) {
    console.error("Gemini AI connection analysis failed:", error);
    res.status(500).json({ error: "AI evaluation failed to complete. Please try again." });
  }
});

// Vite & Static file handler
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`VPN server listening on port ${PORT}`);
  });
}

startServer();
