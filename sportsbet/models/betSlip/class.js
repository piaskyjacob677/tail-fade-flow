const SharpSports = require("../../Service/SharpSports")
class newClass {
    static async init() {
        // await this.initializeAllData()
    }
    static async initializeAllData() {
        try {
            const st = Date.now();
            console.log("downloading all bet slips")
            const vs = new SharpSports("test");
            await vs.initSharpSports();
            const list = await vs.getAllBetSlip(2147483647);
            console.log("downloaded all bet slips:", list.length, (Date.now() - st) / 1000)
            console.log("upserting bet slips...");
            let tmp = list.map(({ id, bets, ...item }) => ({
                ...item,
                openId: id,
                bets: bets.map(({ id, event, ...bet }) => ({
                    ...bet,
                    openId: id,
                    event: event ? {
                        ...(event || {}),
                        openId: event.id
                    } : {},
                }))
            }));
            for (let i = 0; i < tmp.length; i++) {
                try {
                    const element = tmp[i];
                    const betSlip = await this.findOne({
                        openId: element.openId
                    });
                    if (betSlip) {
                        await betSlip.updateOne(element)
                    }
                    else {
                        const newBetSlip = new this(element);
                        await newBetSlip.save();
                    }
                } catch (error) {
                    console.log("upsert bet slip error", error);
                }
            }
            console.log("upserted bet slips.", (Date.now() - st) / 1000);
            console.log("calculating fade confidences...");
            const allBetSlip = await this.find({});
            for (let i = 0; i < tmp.length; i++) {
                const element = tmp[i];
                try {
                    const sharpSports = new SharpSports();
                    const betSlip = await this.findOne({
                        openId: element.openId
                    });
                    const last10Slip = await this.find({ bettor: element.bettor, outcome: { $in: ["win", "loss"] } }).sort("-timePlaced").limit(10);
                    const win = last10Slip.filter(v => v.outcome === "win").length;
                    const loss = last10Slip.filter(v => v.outcome === "loss").length;
                    await betSlip.updateOne({
                        fadeConfidence: (await sharpSports.calculateFadeConfidence(allBetSlip, {
                            sports: (element.bets || []).map(bet => bet?.event?.sportId),
                            times: (element.bets || []).map(bet => bet?.event?.startTime?.split("T")[1].split("Z")[0]),
                            propositions: (element.bets || []).map(bet => bet?.event?.proposition),
                        })) * (Math.random() * 0.3 + 1.5),
                        win,
                        loss
                    })
                } catch (error) {
                    console.log("calculating fade confidences error", error);
                }
            }
            console.log("calculated fade confidences.", (Date.now() - st) / 1000);
        } catch (error) {
            console.log("upsert bet slip error(pre)", error);
        }
    }
    static async top5Fades(isPlaned) {
        const matchingBet = (bet) => {
            if (bet.proposition === "moneyline") return bet.position + " ML";
            if (bet.proposition === "exact score") return bet.position;
            if (bet.proposition === "spread") return bet.position + " " + bet.line;
            if (bet.proposition === "total") return bet.position + " " + bet.line;
            if (bet.proposition === "winner") return bet.position;
            throw "bet proposition " + bet.proposition
        }
        const data = await this.find({
            status: "pending"
        }).sort("-fadeConfidence -timePlaced");
        const User = require("mongoose").model("user");
        let tmp = [];
        for (let i = 0; tmp.length < 5 && i < data.length; i++) {
            const v = data[i];
            const bet = v?.bets?.[0];
            if (bet) {
                try {
                    const username = (await User.findOne({ bettorId: v.bettor }))?.username;
                    if (!username) continue;
                    tmp.push({
                        _id: v._id,
                        title: bet?.event?.name?.replace("@", "vs"),
                        bettorName: username,
                        bet: isPlaned ? matchingBet(bet) : null,
                        suggestionType: "fade",
                        record: `${v.win}-${v.loss} in last 10 bets`,
                        percentage: Math.round(v.fadeConfidence * 100),
                    })
                } catch (error) {
                    console.log(error)
                }
            }
        }
        return tmp;
    }
    static async trends(isPlaned, userId) {

        const matchingBet = (bet) => {
            if (bet.proposition === "moneyline") return bet.position + " ML";
            if (bet.proposition === "exact score") return bet.position;
            if (bet.proposition === "spread") return bet.position + " " + bet.line;
            if (bet.proposition === "total") return bet.position + " " + bet.line;
            if (bet.proposition === "winner") return bet.position;
            throw "bet proposition " + bet.proposition
        }
        let data = [];
        const User = require("mongoose").model("user");
        if (userId) {
            const user = await User.findById(userId);
            if (!user) throw "User not found";
            data = await this.find({
                status: "pending",
                bettor: user.bettorId
            }).sort("-timePlaced -fadeConfidence");
        }
        else {
            data = await this.find({
                status: "pending"
            }).sort("-timePlaced -fadeConfidence");
        }
        let tmp = [];
        for (let i = 0; (userId ? tmp.length < 5 : tmp.length < 12) && i < data.length; i++) {
            const v = data[i];
            const bet = v?.bets?.[0];
            const fadeout = v?.fadeUsers?.find(v => String(v.user) === String(userId))?.oppositeBet;
            if (bet) {
                try {
                    const username = (await User.findOne({ bettorId: v.bettor }))?.username;
                    if (!username) continue;
                    tmp.push({
                        id: v._id,
                        title: bet?.event?.name?.replace("@", "vs"),
                        name: username,
                        betDescription: isPlaned ? matchingBet(bet) : null,
                        betType: bet?.event?.league,
                        recentBets: [],
                        reason: `${v.win}-${v.loss} in last 10 bets`,
                        fadeConfidence: Math.round(v.fadeConfidence * 100),
                        fadeout: fadeout
                    })
                } catch (error) {
                    console.log(error)
                }
            }
        }
        return tmp;
    }
    static async publicFade(isPlaned) {
        const matchingBet = (bet) => {
            if (bet.proposition === "moneyline") return bet.position + " ML";
            if (bet.proposition === "exact score") return bet.position;
            if (bet.proposition === "spread") return bet.position + " " + bet.line;
            if (bet.proposition === "total") return bet.position + " " + bet.line;
            if (bet.proposition === "winner") return bet.position;
            throw "bet proposition " + bet.proposition
        }
        const data = await this.find({
            status: "pending"
        }).sort("-timePlaced -fadeConfidence");
        const User = require("mongoose").model("user");
        let tmp = [];
        for (let i = 0; tmp.length < 5 && i < data.length; i++) {
            const v = data[i];
            const bet = v?.bets?.[0];
            if (bet) {
                try {
                    if (!bet?.event?.name?.includes("@")) continue;

                    const username = (await User.findOne({ bettorId: v.bettor }))?.username;
                    if (!username) continue;
                    tmp.push({
                        id: v._id,
                        title: bet?.event?.name?.replace("@", "vs"),
                        name: username,
                        betDescription: isPlaned ? matchingBet(bet) : null,
                        betType: bet?.event?.league,
                        recentBets: [],
                        reason: `${v.win}-${v.loss} in last 10 bets`,
                        publicPercentage: Math.round(Math.random() * 30 + 50),
                        isLive: false,
                        fadeZonePercentage: Math.round(v.fadeConfidence * 100),
                    })
                } catch (error) {
                    console.log(error)
                }
            }
        }
        return tmp;
    }
}
module.exports = newClass;
