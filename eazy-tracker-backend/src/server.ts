


// ════════════════════════════════════════════════════════════════════════════════
// src/server.ts
// ════════════════════════════════════════════════════════════════════════════════

import mongoose from "mongoose";
import app from "./app";

const PORT     = Number(process.env.PORT) || 4000;
const MONGO_URI = process.env.MONGO_URI!;

async function bootstrap() {
  if (!MONGO_URI) throw new Error("MONGO_URI is not set in .env");
  await mongoose.connect(MONGO_URI);
  console.log("✅  MongoDB connected");
  app.listen(PORT, () => console.log(`🚀  Server running on http://localhost:${PORT}`));
}

bootstrap().catch((err) => {
  console.error("❌  Failed to start:", err);
  process.exit(1);
});
