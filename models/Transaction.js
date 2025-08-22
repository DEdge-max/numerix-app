const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  account: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true
  },
  trxNumber: {
    type: String,
    required: true,
    unique: true,
    default: function() {
      const year = new Date().getFullYear();
      const random = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
      return `TRX-${year}-${random}`;
    }
  },
  amount: {
    type: Number,
    required: true
  },
  isExpense: {
    type: Boolean,
    default: false
  },
  attachmentUrl: {
    type: String,
    default: null
  }
}, {
  timestamps: true
});

// Generate TRX number before saving if not provided
transactionSchema.pre('save', function(next) {
  if (!this.trxNumber) {
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
    this.trxNumber = `TRX-${year}-${random}`;
  }
  next();
});

module.exports = mongoose.model('Transaction', transactionSchema);