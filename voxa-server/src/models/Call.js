const mongoose = require('mongoose');

const callSchema = new mongoose.Schema({
  caller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ["missed", "completed", "rejected"], default: "completed" },
  duration: { type: Number, default: 0 },
  startedAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Call', callSchema);
