import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import * as sqlite3 from "sqlite3";
import { open } from "sqlite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // Start listening IMMEDIATELY
  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on port ${PORT}`);
  });

  // Health check available immediately
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Lazy database initialization
  let db: any = null;
  const getDb = async () => {
    if (!db) {
      db = await open({
        filename: "./database.sqlite",
        driver: sqlite3.Database,
      });
      await db.exec(`
        CREATE TABLE IF NOT EXISTS complaints (
          id TEXT PRIMARY KEY,
          userId TEXT,
          userName TEXT,
          imageUrl TEXT,
          latitude REAL,
          longitude REAL,
          description TEXT,
          status TEXT,
          createdAt TEXT,
          aiValidation TEXT
        )
      `);

      // Seed sample data if empty
      const count = await db.get("SELECT COUNT(*) as count FROM complaints");
      if (count.count === 0) {
        console.log("Seeding sample data...");
        const sampleComplaints = [
          {
            id: 'sample-1',
            userId: 'guest_sample',
            userName: 'Eco Guardian',
            imageUrl: 'https://picsum.photos/seed/waste/800/600',
            latitude: 37.7749,
            longitude: -122.4194,
            description: 'Illegal dumping found near the park entrance. Multiple plastic bags and old tires.',
            status: 'pending',
            createdAt: new Date(Date.now() - 86400000).toISOString(),
            aiValidation: JSON.stringify({
              isValid: true,
              confidence: 0.95,
              detectedIssues: ['Illegal Dumping', 'Plastic Waste'],
              severity: 'medium'
            })
          },
          {
            id: 'sample-2',
            userId: 'guest_sample',
            userName: 'Green Citizen',
            imageUrl: 'https://picsum.photos/seed/river/800/600',
            latitude: 37.7833,
            longitude: -122.4167,
            description: 'Water pollution observed in the local stream. Discoloration and oily film on surface.',
            status: 'in-progress',
            createdAt: new Date(Date.now() - 172800000).toISOString(),
            aiValidation: JSON.stringify({
              isValid: true,
              confidence: 0.88,
              detectedIssues: ['Water Pollution', 'Chemical Leak'],
              severity: 'high'
            })
          }
        ];

        for (const c of sampleComplaints) {
          await db.run(
            `INSERT INTO complaints (id, userId, userName, imageUrl, latitude, longitude, description, status, createdAt, aiValidation) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [c.id, c.userId, c.userName, c.imageUrl, c.latitude, c.longitude, c.description, c.status, c.createdAt, c.aiValidation]
          );
        }
      }
    }
    return db;
  };

  // API routes
  app.post("/api/complaints", async (req, res) => {
    const { id, userId, userName, imageUrl, latitude, longitude, description, status, createdAt, aiValidation } = req.body;
    try {
      const database = await getDb();
      await database.run(
        `INSERT INTO complaints (id, userId, userName, imageUrl, latitude, longitude, description, status, createdAt, aiValidation) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, userId, userName, imageUrl, latitude, longitude, description, status, createdAt, JSON.stringify(aiValidation)]
      );
      res.status(201).json({ id });
    } catch (error) {
      console.error("Error saving complaint:", error);
      res.status(500).json({ error: "Failed to save complaint" });
    }
  });

  app.get("/api/complaints", async (req, res) => {
    const { userId } = req.query;
    try {
      const database = await getDb();
      let complaints;
      if (userId) {
        complaints = await database.all("SELECT * FROM complaints WHERE userId = ? ORDER BY createdAt DESC", [userId]);
      } else {
        complaints = await database.all("SELECT * FROM complaints ORDER BY createdAt DESC");
      }
      
      const parsedComplaints = complaints.map((c: any) => ({
        ...c,
        aiValidation: c.aiValidation ? JSON.parse(c.aiValidation) : null
      }));
      
      res.json(parsedComplaints);
    } catch (error) {
      console.error("Error fetching complaints:", error);
      res.status(500).json({ error: "Failed to fetch complaints" });
    }
  });

  app.patch("/api/complaints/:id", async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    try {
      const database = await getDb();
      await database.run("UPDATE complaints SET status = ? WHERE id = ?", [status, id]);
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating complaint:", error);
      res.status(500).json({ error: "Failed to update complaint" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }
}

startServer().catch(err => {
  console.error("Failed to start server:", err);
});
