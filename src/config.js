const mongoose = require('mongoose');

// 🌍 Connection URIs
const cloudURI = "mongodb+srv://gabriel01maina:knowva@userinfocluster.r46tcch.mongodb.net/?retryWrites=true&w=majority";
const localURI = "mongodb://127.0.0.1:27017/smartlearning";

// 🧠 State tracking
let activeConnection = "None";

// 🔹 Connect function
const connectDB = async () => {
  try {
    console.log("🌍 Attempting MongoDB Cloud connection...");

    // Try connecting to MongoDB Atlas (Cloud)
    await mongoose.connect(cloudURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000, // timeout if unreachable
    });

    console.log("✅ Connected to MongoDB Cloud (Atlas)");
    activeConnection = "Cloud (Atlas)";
  } catch (err) {
    console.warn("⚠️ Cloud DB connection failed. Attempting Local MongoDB...");

    try {
      // Try connecting to Local MongoDB
      await mongoose.connect(localURI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });

      console.log("✅ Connected to Local MongoDB (Compass)");
      activeConnection = "Local (Compass)";
    } catch (localErr) {
      console.error("❌ Both Cloud and Local MongoDB connections failed:", localErr);
    }
  }

  // 🧩 Connection monitoring events
  const db = mongoose.connection;

  db.on("connected", () => {
    console.log(`🔗 Mongoose connected to ${activeConnection}`);
  });

  db.on("error", (err) => {
    console.error("💥 Mongoose connection error:", err);
  });

  db.on("disconnected", async () => {
    console.warn("⚠️ Mongoose disconnected! Attempting to reconnect...");
    try {
      await mongoose.connect(activeConnection === "Cloud (Atlas)" ? cloudURI : localURI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      console.log("♻️ Reconnected successfully!");
    } catch (reconnectErr) {
      console.error("🚫 Reconnection failed:", reconnectErr);
    }
  });
};

connectDB(); // Run immediately when imported

// 🔐 Authorization Codes
const CODES = {
  ADMIN: 'e!G7@k.34#',
  SCHOOL_REP: '456128',
  TEACHER: '789255',
  SCHOOL: '101010',
};

const ADMIN_EMAILS = [
  'michaelokebiro@gmail.com',
  'vic.nyaga.ngure@gmail.com',
  'gabriel01maina@gmail.com',
];

module.exports = {
    mongoose,
    CODES,
    ADMIN_EMAILS
};