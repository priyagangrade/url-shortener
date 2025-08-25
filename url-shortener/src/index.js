import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import Url from "./models/Url.js";
import apiRoutes from "./routes/urlRoutes.js";
dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());
app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api", apiRoutes);
app.get("/:shortcode", async (req, res) => {
  try {
    const doc = await Url.findOne({ shortCode: req.params.shortcode });
    if (!doc) return res.status(404).send("Short URL not found");
    doc.clicks += 1; await doc.save();
    return res.redirect(301, doc.longUrl);
  } catch { return res.status(500).send("Server error"); }
});
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.static(path.join(__dirname, "..", "public")));
app.get("/", (_req, res) => { res.sendFile(path.join(__dirname, "..", "public", "index.html")); });
const PORT = process.env.PORT || 5000;
const MONGO = process.env.MONGO_URI || "mongodb://localhost:27017/urlshort";
mongoose.connect(MONGO).then(()=>{ console.log("MongoDB connected"); app.listen(PORT, ()=>console.log(`Server running on :${PORT}`)); })
.catch((e)=>{ console.error("Mongo connect error", e); process.exit(1); });