const mongoose = require("mongoose");
const { SchemaTypes } = require("mongoose");
const newSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true
  },
  password: {
    type: String,
  },
  phone: {
    type: String,
  },
  realname: {
    type: String
  },
  username: {
    type: String
  },
  verifyCode: {
    type: String
  },
  onboardingQuestions: {
    type: [{
      question: String,
      answer: String
    }],
    default: []
  },
  faceCredentials: {
    type: SchemaTypes.Mixed
  },
  bettorId: {
    type: String
  },
  bettorAccountId: {
    type: String
  },
  sportsbook: {
    type: String,
    default: "Hardrock"
  },
  unit: {
    type: Number
  },
  units: {
    type: Number,
  },
  log: {
    type: [Number],
    default: []
  },
  total: {
    type: Number,
    default: 0
  },
  rankChange: {
    type: Number
  },
  rank: {
    type: Number
  },
  churned: {
    type: Number,
    default: 0
  },
  plan: {
    type: SchemaTypes.ObjectId,
    ref: "plan"
  },
  planedAt: {
    type: Date
  },
  planedEndAt: {
    type: Date
  },
  isPublic: {
    type: Number,
    default: 0
  },
  emailNotification: {
    type: Number,
    default: 0
  },
  pushNotification: {
    type: Number,
    default: 0
  },
  lastRefreshedAt: {
    type: Date
  }
}, {
  timestamps: true,
  collection: "user"
});
module.exports = newSchema;