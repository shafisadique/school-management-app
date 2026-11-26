const mongoose = require('mongoose');

const whatsappLogSchema = new mongoose.Schema({
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
  phone: { type: String, required: true },
  type: { type: String, enum: ['defaulter_reminder', 'payment_confirmation'], default: 'defaulter_reminder' },
  requestId: { type: String },
  status: { 
    type: String, 
    enum: ['sent', 'delivered', 'read', 'failed'], 
    default: 'sent' 
  },
  amount: Number,
  templateName: { type: String, default: 'fee_reminder_school' },
  sentAt: { type: Date, default: Date.now },
  deliveredAt: Date,
  readAt: Date,
  failedReason: String
});

module.exports = mongoose.model('WhatsAppMessageLog', whatsappLogSchema);