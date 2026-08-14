import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

// Broker base URL. Overridable so the relay can be pointed at a mock or a
// mirror when api.alerce.online is unreachable from the deployment network.
const ALERCE_API_BASE = process.env.ALERCE_API_BASE ?? 'https://api.alerce.online/ztf/v1';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // ALeRCE Broker API Proxy Header
  app.get("/api/alerce", async (req, res) => {
    try {
      const response = await fetch(`${ALERCE_API_BASE}/objects?page_size=30&order_by=lastmjd&order_mode=DESC`);
      if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
      const data = await response.json();
      res.json(data);
    } catch (err) {
      console.error('ALeRCE proxy error:', err);
      res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
    }
  });

  // ALeRCE Features Proxies
  app.get("/api/alerce/lightcurve/:oid", async (req, res) => {
    try {
      const response = await fetch(`${ALERCE_API_BASE}/objects/${req.params.oid}/lightcurve`);
      if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
      res.json(await response.json());
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
    }
  });

  app.get("/api/alerce/probabilities/:oid", async (req, res) => {
    try {
      const response = await fetch(`${ALERCE_API_BASE}/objects/${req.params.oid}/probabilities`);
      if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
      res.json(await response.json());
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
    }
  });

  // Health API
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production: Serve built static files
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
