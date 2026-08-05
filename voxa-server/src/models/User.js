const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, trim: true, unique: true, index: true },
  email: { type: String, required: true, unique: true, lowercase: true, index: true },
  passwordHash: { type: String, required: true },
  avatar: { type: String, default: "👤" },
  bio: { type: String, default: "Communicating across boundaries with Voxa." },
  preferredLang: { type: String, default: "en" },
  status: { type: String, enum: ["online", "offline", "away", "busy"], default: "offline" },
  customStatus: { type: String, default: "" },
  lastSeen: { type: Date, default: Date.now },
  blockedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
