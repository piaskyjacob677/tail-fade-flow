const catchAsync = require("../utils/catchAsync");
const BetSlip = require("mongoose").model("betSlip");
const User = require("mongoose").model("user");
setInterval(() => {
    (async () => {
        await BetSlip.initializeAllData();
        await User.initRank();
        await User.updateWinLogAndUnits();
    })();
}, 10 * 60 * 1000);
exports.initBetSlip = catchAsync(async (req, res, next) => {
    await BetSlip.initializeAllData();
    res.json();
})

exports.initUserRank = catchAsync(async (req, res, next) => {
    await User.initRank();
    res.json();
})

exports.updateWinLogAndUnits = catchAsync(async (req, res, next) => {
    await User.updateWinLogAndUnits();
    res.json();
})