import express from "express";
import Url from "../models/Url.js";
import { customAlphabet } from "nanoid";
const router = express.Router();
const nanoid = customAlphabet("0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ", 7);

router.post("/shorten", async (req, res) => {
  try {
    const { longUrl } = req.body;
    if (!longUrl || typeof longUrl !== "string") return res.status(400).json({ error: "longUrl is required" });
    const normalized = (longUrl.startsWith("http://") || longUrl.startsWith("https://")) ? longUrl : `https://${longUrl}`;
    let existing = await Url.findOne({ longUrl: normalized });
    if (existing) return res.json({ shortUrl: `${process.env.BASE_URL}/${existing.shortCode}`, shortCode: existing.shortCode, longUrl: existing.longUrl, clicks: existing.clicks });
    const shortCode = nanoid();
    const doc = await Url.create({ longUrl: normalized, shortCode });
    return res.json({ shortUrl: `${process.env.BASE_URL}/${doc.shortCode}`, shortCode: doc.shortCode, longUrl: doc.longUrl, clicks: doc.clicks });
  } catch (err) { console.error("shorten error", err); return res.status(500).json({ error: "Server error" }); }
});

router.get("/urls", async (_req, res) => {
  try { const urls = await Url.find().sort({ createdAt: -1 }).lean(); res.json(urls); }
  catch { res.status(500).json({ error: "Server error" }); }
});

export default router;