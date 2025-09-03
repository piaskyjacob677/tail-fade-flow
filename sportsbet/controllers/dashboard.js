const catchAsync = require("../utils/catchAsync");
const BetSlip = require("mongoose").model("betSlip");
const User = require("mongoose").model("user");
const Plan = require("mongoose").model("plan");
const Comment = require("mongoose").model("comment");
exports.getFades = catchAsync(async (req, res) => {
    const user = await User.findOne({ _id: req.user._id });
    const top5Fades = await BetSlip.top5Fades(user.isPlaned());
    res.send(top5Fades);
})
exports.getTrends = catchAsync(async (req, res) => {
    const user = await User.findOne({ _id: req.user._id });
    const fadeout = req.query.fadeout;
    if (fadeout) {
        const trends = await BetSlip.trends(user.isPlaned(), req.query.id || req.user._id);
        res.send(trends);
    }
    else {
        const trends = await BetSlip.trends(user.isPlaned());
        res.send(trends);
    }
})
exports.getUsers = catchAsync(async (req, res) => {
    const users = await User.find({
        log: {
            $ne: []
        }
    }, { _id: 1, username: 1, units: 1, log: 1 });
    res.send(users.sort((a, b) => Math.abs(b.units) - Math.abs(a.units)).slice(0, 5));
})
exports.getLeaders = catchAsync(async (req, res) => {
    const users = await User.find({
        log: {
            $ne: []
        }
    }, { _id: 1, username: 1, units: 1, log: 1, rank: 1 }).sort("rank");
    const tmp = users.map(v => ({
        ...v.toObject(),
        winRate: v.log.filter(Boolean).length / v.log.length
    }))
    res.send(tmp.slice(0, 10));
})
exports.getProfile = catchAsync(async (req, res) => {
    const user = await User.findById(req.params.id || req.user._id);
    const biggestBets = await BetSlip.find({ netProfit: { $ne: null } }).sort("netProfit").limit(5);
    const matchingBet = (bet) => {
        if (bet.proposition === "moneyline") return bet.position + " ML";
        if (bet.proposition === "exact score") return bet.position;
        if (bet.proposition === "spread") return bet.position + " " + bet.line;
        if (bet.proposition === "total") return bet.position + " " + bet.line;
        if (bet.proposition === "winner") return bet.position;
    }
    let tmp = [];
    for (let i = 0; i < biggestBets.length; i++) {
        const v = biggestBets[i];
        const bet = v?.bets?.[0];
        if (bet) {
            try {
                const user = await User.findOne({ bettorId: v.bettor });
                tmp.push({
                    id: v._id,
                    bettorName: user?.username || v.bettor,
                    bet: matchingBet(bet),
                    unitsGained: Math.round(v.netProfit / (100 * (user?.unit || 1))),
                    atRisk: Math.round(v.atRisk / 100)
                })
            } catch (error) {
                console.log(error)
            }
        }
    }
    res.send({
        username: user.username,
        winRate: Math.round(100 * user.log.filter(Boolean).length / user.log.length),
        roi: Math.round(100 * (user.units * user.unit) / (user.total || 1)),
        profit: Math.round(user.units),
        totalBets: Math.round(user.total / (user.unit || 1)),
        rank: user.rank,
        rankChange: user.rankChange,
        chartData: [
            { timestamp: "2024-01-01", units: 120 },
            { timestamp: "2024-02-01", units: 200 },
            { timestamp: "2024-03-01", units: 150 },
            { timestamp: "2024-04-01", units: 300 },
            { timestamp: "2024-05-01", units: 400 },
        ],
        performanceByTimeframe: {
            '1D': 25,
            '1W': 120,
            '1M': 380,
            '3M': 560,
            '1Y': 780
        },
        tailingFadingWins: tmp.sort((b, a) => b.unitsGained - a.unitsGained)
    });
})
exports.getPublicFade = catchAsync(async (req, res) => {
    const user = await User.findOne({ _id: req.user._id });
    const publicFades = await BetSlip.publicFade(user.isPlaned());
    res.send(publicFades);
})

exports.fadeout = catchAsync(async (req, res) => {
    const user = await User.findOne({ _id: req.user._id });
    const slip = await BetSlip.findById(req.body.trendId);
    if (!slip) throw "Not found";
    const fadeUser = slip.fadeUsers.find(v => v.user.toString() === req.user._id.toString());
    if (fadeUser) throw "Already faded out";
    if (!user.isPlaned()) throw "Please choose a plan first";
    slip.fadeUsers.push({
        user: req.user._id,
        oppositeBet: req.body.oppositeBet
    })
    await slip.save();
    res.send("Success!");
})

exports.plans = catchAsync(async (req, res) => {
    const plans = await Plan.find({});
    res.send({
        connected: !!req.user.bettorId,
        plans
    });
})


exports.getComments = catchAsync(async (req, res) => {
    const comments = await Comment.getList(req.params.trendId, req.user._id);
    res.send(comments);
})
exports.createComment = catchAsync(async (req, res) => {
    await Comment.create({
        user: req.user._id,
        betSlip: req.params.trendId,
        content: req.body.content
    });
    res.send();
})
exports.likeComment = catchAsync(async (req, res) => {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) throw "Not found";
    await comment.like(req.user._id);
    res.send();
})