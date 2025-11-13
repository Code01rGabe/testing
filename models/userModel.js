const mongoose = require("mongoose");

const schoolSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  code: { type: String, required: true, unique: true },
  teacherCode: { type: String, default: '' },
  representative: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  teachers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  students: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  bannedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  school: { type: String, required: true, trim: true },
  role: { type: String, default: "Student" },
  schoolCode: { type: String },
  associatedSchool: { type: mongoose.Schema.Types.ObjectId, ref: "School" },
  bannedSchools: [{ type: mongoose.Schema.Types.ObjectId, ref: "School" }],
  forceLogout: { type: Boolean, default: false },

  // 🧑‍🤝‍🧑 Friends and Requests
  friends: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  friendRequestsSent: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  friendRequestsReceived: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],

  // Overview Data
  time: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  modules: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  Achievements: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  Assignments: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  Quizes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],

  // Weekly Performance Metrics
  Knowledge: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  Skills: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  Projects: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  Weekly_Time: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],

  // 🧩 User Settings — automatically saved and loaded
  settings: {
    theme: { type: String, default: "light" },
    volume: { type: Number, default: 0.7 },
    notifications: { type: Boolean, default: true },
    language: { type: String, default: "en" },
    textSize: { type: String, default: "medium" },
    autoSave: { type: Boolean, default: true },
    soundEffects: { type: Boolean, default: true },
    highContrast: { type: Boolean, default: false },
    dataSaver: { type: Boolean, default: false },
    layout: { type: String, default: "standard" },
    musicMuted: { type: Boolean, default: false },
    messagePreview: { type: Boolean, default: true },
    backgroundBlur: { type: Boolean, default: false },
  },

  // 🌐 Profile Data
  profile: {
    avatar: { type: String, default: "" },
    bio: { type: String, default: "Hey there! I'm using KnowVa ✨" },
    pronouns: { type: String, default: "They/Them" },
    location: { type: String, default: "" },
    lastActive: { type: Date, default: Date.now },
  },

  // --- Points & Badges (simple gamification fields) ---
  points: { type: Number, default: 0 },
  badges: [{ type: String }],
  pointsHistory: [
    {
      amount: Number,
      reason: String,
      date: { type: Date, default: Date.now },
    },
  ],

  // Track completed module IDs so we don't award points twice
  completedModules: [{ type: String }],

  // 🔐 Session + Security
  devices: [
    {
      deviceName: String,
      ipAddress: String,
      lastLogin: Date,
    },
  ],
}, { timestamps: true });

// 🧠 Auto-clean whitespace before saving
userSchema.pre("save", function (next) {
  if (this.name) this.name = this.name.trim();
  if (this.email) this.email = this.email.trim().toLowerCase();
  next();
});

const User = mongoose.model("User", userSchema);
const School = mongoose.model("School", schoolSchema);

module.exports = { User, School };