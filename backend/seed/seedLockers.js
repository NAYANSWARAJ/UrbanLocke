require("dotenv").config();
const mongoose = require("mongoose");
const Location = require("../models/Location");
const Locker = require("../models/Locker");

// Base prices (INR). Airports cost a bit more.
const PRICES = {
  small: { hour: 20, day: 150 },
  medium: { hour: 35, day: 250 },
  large: { hour: 50, day: 350 },
};
const TYPE_MULTIPLIER = { railway: 1, tourist: 1, airport: 1.5 };

const pad = (n) => String(n).padStart(2, "0");

function buildLockers(loc) {
  const total = loc.totalLockers > 0 ? loc.totalLockers : 20;
  const small = Math.round(total * 0.5);
  const medium = Math.round(total * 0.3);
  const large = Math.max(total - small - medium, 0);
  const mult = TYPE_MULTIPLIER[loc.type] || 1;

  const plan = [
    ["small", "S", small],
    ["medium", "M", medium],
    ["large", "L", large],
  ];

  const docs = [];
  for (const [size, prefix, count] of plan) {
    for (let i = 1; i <= count; i++) {
      docs.push({
        location: loc._id,
        lockerNumber: `${prefix}-${pad(i)}`,
        size,
        pricePerHour: Math.round(PRICES[size].hour * mult),
        pricePerDay: Math.round(PRICES[size].day * mult),
        status: "available",
        description: `${size[0].toUpperCase() + size.slice(1)} locker`,
        isActive: true,
      });
    }
  }
  return docs;
}

async function run() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    const locations = await Location.find({});
    console.log(`Found ${locations.length} locations`);

    let created = 0;
    for (const loc of locations) {
      const docs = buildLockers(loc);

      // Upsert by (location, lockerNumber): safe to re-run, no duplicates,
      // existing lockers (and their bookings) are not touched.
      const ops = docs.map((d) => ({
        updateOne: {
          filter: { location: d.location, lockerNumber: d.lockerNumber },
          update: { $setOnInsert: d },
          upsert: true,
        },
      }));
      const res = await Locker.bulkWrite(ops);
      created += res.upsertedCount;

      // Keep the location's counters in sync with real lockers
      const total = await Locker.countDocuments({ location: loc._id, isActive: true });
      const available = await Locker.countDocuments({
        location: loc._id,
        isActive: true,
        status: "available",
        activeBooking: null,
      });
      await Location.updateOne(
        { _id: loc._id },
        { $set: { totalLockers: total, availableLockers: available } }
      );
    }

    console.log(`Done. New lockers created: ${created}`);
    console.log(`Total lockers in DB: ${await Locker.countDocuments()}`);
  } catch (err) {
    console.error("Seed failed:", err.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

run();