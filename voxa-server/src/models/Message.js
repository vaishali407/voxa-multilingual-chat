const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  chatId: { type: mongoose.Schema.Types.ObjectId, ref: 'Chat', required: true, index: true },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  originalText: { type: String, required: true },
  sourceLang: { type: String, default: "auto" },
  translations: [{
    targetLang: { type: String, required: true },
    translatedText: { type: String, required: true }
  }],
  messageType: { type: String, enum: ["text", "voice", "image", "file"], default: "text" },
  mediaUrl: { type: String, default: "" },
  voiceDuration: { type: Number, default: 0 },
  deliveredTo: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  reactions: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    emoji: { type: String, required: true }
  }],
  isPinned: { type: Boolean, default: false }
}, { timestamps: true });

messageSchema.index({ chatId: 1, createdAt: -1 });

module.exports = mongoose.model('Message', messageSchema);
