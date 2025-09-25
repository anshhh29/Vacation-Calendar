import mongoose from "mongoose";

const holidaySchema = new mongoose.Schema({
  country: { type: String, required: true }, // e.g. "US", "IN"
  name: { type: String, required: true },    // e.g. "Christmas"
  date: { type: Date, required: true }       // actual holiday date
});

export default mongoose.model("Holiday", holidaySchema);