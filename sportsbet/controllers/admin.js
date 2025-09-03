const catchAsync = require("../utils/catchAsync");
const User = require("mongoose").model("user");
const ActionLog = require("mongoose").model("actionLog");
exports.users = catchAsync(async (req, res, next) => {
    if (req.query.limit) {
        const limit = Math.min(Number(req.query.limit), 3);
        const users = await User.find().limit(limit);
        res.json(users);
    }
    else {
        const users = await User.find();
        res.json(users);
    }
})
exports.statistic = catchAsync(async (req, res, next) => {
    const churnedUsers = await User.countDocuments({ churned: 1 })
    let data = {
        users: await User.countDocuments(),
        usersOfThisWeek: await User.countDocuments({
            createdAt: {
                $gte: new Date(new Date().setDate(new Date().getDate() - 7)),
                $lte: new Date()
            }
        }),
        bettorTotal: await User.countDocuments({
            bettorId: {
                $ne: null
            }
        }),
    };
    res.json({
        ...data,
        bettorRate: Math.round(data.bettorTotal / data.users * 1000) / 10,
        churnedRate: Math.round(churnedUsers / data.users * 1000) / 10
    });
})
exports.logs = catchAsync(async (req, res, next) => {
    const logs = await ActionLog.find({}).sort("-createdAt").limit(5).populate("user");
    res.json(logs.filter(v => v.user).map(v => ({
        id: v._id,
        type: v.tag,
        user: v.user?.username,
        action: v.description,
        time: v.createdAt,
        amount: v.payAmount
    })));
})