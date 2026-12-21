require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const passport = require("passport");
const authRoutes = require("./routes/auth");
const casinoGamesRoutes = require("./routes/casinoGames");
const casinoGamesApiRoutes = require("./routes/casinoGamesApi");
const identityRoutes = require("./routes/identity");
const redemptionRoutes = require("./routes/redemptions");
const authMiddleware = require("./middleware/authMiddleware");
const { me } = require("./controllers/authController");
const { syncGames } = require("./lib/syncGames");
const configurePassport = require("./config/passport");
const { allowedFrontendOrigins } = require("./config/frontendOrigins");

const app = express();

app.set("trust proxy", 1);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedFrontendOrigins.has(origin)) {
        return callback(null, true);
      }
      return callback(Object.assign(new Error("Not allowed by CORS"), { status: 403 }));
    },
    credentials: true,
  })
);

configurePassport(passport);

// SweepPark signature verification requires the raw body before JSON parsing.
app.use("/casino-games", express.raw({ type: "application/json" }), casinoGamesRoutes);
app.use("/api/webhooks/evs", require("./routes/evsWebhook"));
app.use(express.json());
app.use(cookieParser());
app.use(passport.initialize());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/identity", identityRoutes);
app.use("/api/redemptions", redemptionRoutes);
app.use("/api", casinoGamesApiRoutes);
app.get("/api/user/me", authMiddleware, me);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found." });
});

// Global error handler
app.use((err, req, res, next) => {
  if (err.status === 403) return res.status(403).json({ error: "Forbidden." });
  // JSON parser errors can include the raw identity or location request.
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON." });
  console.error("Request failed", err.status || 500);
  res.status(500).json({ error: "Internal server error." });
});

let catalogueSyncRunning = false;
async function refreshCatalogue() {
  if (catalogueSyncRunning) return;
  catalogueSyncRunning = true;
  try {
    const { synced, errors } = await syncGames();
    console.log(`Catalogue sync finished (${synced} games, ${errors.length} errors)`);
  } catch {
    console.error("Catalogue sync failed");
  } finally {
    catalogueSyncRunning = false;
  }
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  void refreshCatalogue();
  setInterval(refreshCatalogue, 5 * 60 * 1000).unref();
});
