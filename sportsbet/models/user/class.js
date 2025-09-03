const bcryptjs = require("bcryptjs");
class newClass {
    static async init() {
        // await this.updateWinLogAndUnits();
        // await this.initRank();
    }
    static async updateWinLogAndUnits() {
        const users = await this.find({});
        for (let i = 0; i < users.length; i++) {
            const user = users[i];
            await user.updateWinLogAndUnits();
        }
    }
    static async create(data) {
        const user = new this(data);
        await user.save();
        await user.updateWinLogAndUnits();
        return user;
    }
    static hashPassword(password) {
        return bcryptjs.hashSync(password, 10);
    }
    static verifyPasswordStyle(password) {
        return password.length >= 8 &&
            /[a-z]/.test(password) &&
            /[A-Z]/.test(password) &&
            /[0-9]/.test(password) &&
            /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password);
    }
    comparePassword(password) {
        return this.password && bcryptjs.compareSync(password, this.password);
    }
    async updateWinLogAndUnits() {
        const BetSlip = require("mongoose").model("betSlip");
        const slip = await BetSlip.find({ bettor: this.bettorId, outcome: { $in: ["win", "loss"] } }).sort("-timePlaced");

        this.log = slip.map(v => v.outcome === "win" ? 1 : 0);
        this.units = slip.reduce((a, b) => a + b.netProfit / 100, 0) / (this.unit || 1);
        this.total = slip.reduce((a, b) => a + b.atRisk / 100, 0);
        await this.save();
    }
    isPlaned() {
        return true
        // return this.plan && this.planedEndAt > new Date()
        return Math.round(Math.random())
    }
    static async initRank() {
        let users = await this.find({}, { units: 1, total: 1 })
        users = users.sort((b, a) => b.total - a.total).sort((b, a) => b.units - a.units)

        for (let i = 0; i < users.length; i++) {
            try {
                const user = users[i];
                user.rankChange = user.rank ? user.rank - (i + 1) : 0;
                user.rank = i + 1;
                await user.save();
            } catch (error) {
                console.log("initUserRank", error)
            }
        }
    }
    requireRefresh() {
        return this.bettorAccountId;
        if (!this.lastRefreshedAt || ((new Date(this.lastRefreshedAt)).valueOf() + 24 * 60 * 60 * 1000 < Date.now())) return this.bettorAccountId;
        else return false;
    }
}
module.exports = newClass;
