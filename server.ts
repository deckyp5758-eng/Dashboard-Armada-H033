import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;
const SPREADSHEET_ID = "1nCxvNqo7d0zRdLDAxWorFGOXOxfhr9S1x1man9O9xrw";

app.use(express.json());

// API health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

/**
 * Server-side proxy for Google Sheets API (Read-Only)
 * CONFIGURATION NOTE:
 * Accessing private spreadsheets requires backend authentication / OAuth / API Key.
 * Credentials must NEVER be stored in the frontend.
 * Set GOOGLE_SHEETS_API_KEY environment variable in your deployment environment.
 */
app.get("/api/sheets/:range", async (req, res) => {
  const range = req.params.range;
  const apiKey = process.env.GOOGLE_SHEETS_API_KEY || process.env.API_KEY;

  if (!apiKey) {
    return res.status(503).json({
      error: "Google Sheets API Key not configured on server. Falling back to MockDataSource.",
      needsConfig: true
    });
  }

  try {
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/${encodeURIComponent(
      range
    )}?valueRenderOption=FORMATTED_VALUE&majorDimension=ROWS&key=${apiKey}`;

    const response = await fetch(url);
    if (!response.ok) {
      const errText = await response.text();
      return res.status(response.status).json({
        error: `Google Sheets API error: ${response.statusText}`,
        details: errText
      });
    }

    const data = await response.json();
    res.json(data);
  } catch (error: any) {
    console.error("Error fetching Google Sheets:", error);
    res.status(500).json({ error: error.message || "Internal server error" });
  }
});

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
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
