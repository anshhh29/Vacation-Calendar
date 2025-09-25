import express from "express";
import Holiday from "../models/Holidays.js"

const router = express.Router();

// GET holidays by country
router.get("/", async (req, res) => {
  try {
    const { country } = req.query;
    if (!country) return res.status(400).json({ message: "Country is required" });

    const holidays = await Holiday.find({ country }).sort({ date: 1 });
    res.json(holidays);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST new holiday
router.post("/", async (req, res) => {
  try {
    const { country, name, date } = req.body;
    const holiday = new Holiday({ country, name, date });
    await holiday.save();
    res.status(201).json(holiday);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE holiday
router.delete("/:id", async (req, res) => {
  try {
    await Holiday.findByIdAndDelete(req.params.id);
    res.json({ message: "Holiday deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;