const mongoose = require("mongoose");
const { SchemaTypes } = require("mongoose");
const newSchema = new mongoose.Schema({
  openId: String,
  bettor: String,
  timePlaced: Date,
  status: String,
  outcome: String,
  dateClosed: Date,
  timeClosed: Date,
  book: {
    name: String,
    id: String,
    abbr: String
  },
  atRisk: Number,
  toWin: Number,
  netProfit: Number,
  bets: {
    type: [new mongoose.Schema({
      openId: String,
      event: {
        openId: String,
        sport: String,
        name: String,
        startTime: Date,
        startDate: Date,
        sportId: String,
        contestantAway: {
          id: String,
          fullName: String,
          abbr: String
        },
        contestantHome: {
          id: String,
          fullName: String,
          abbr: String
        },
      },
      proposition: String,
      position: String,
      line: Number,
      bookDescription: String,
    })]
  },
  fadeConfidence: {
    type: Number
  },
  win: Number,
  loss: Number,
  fadeUsers: {
    type: [new mongoose.Schema({
      user: SchemaTypes.ObjectId,
      oppositeBet: SchemaTypes.Mixed
    })],
    default: []
  },
}, {
  timestamps: true,
  collection: "betSlip"
});
module.exports = newSchema;