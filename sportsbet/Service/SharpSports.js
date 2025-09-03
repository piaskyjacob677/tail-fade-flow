const sdk = require("@api/petstore");
const MAX_INT = 2147483647;
class SharpSports {
    constructor(internalId) {
        this.apiKey = process.env.SERVER_API_KEY;
        this.pubKey = process.env.SERVER_PUBLIC_KEY;
        this.internalId = internalId;
    }
    async initSharpSports() {
        return new Promise((resolve, reject) => {
            sdk.auth(this.apiKey);
            sdk.browserExtensionAuthToken({ internalId: this.internalId }, { platform: 'extension' })
                .then(({ data }) => {
                    this.token = data.token;
                    resolve();
                })
                .catch(err => reject(err));
        })
    }
    async getContextId() {
        sdk.auth(this.pubKey);
        const { data } = await sdk.betsyncContext({
            uiMode: 'system',
            internalId: this.internalId,
            redirectUrl: 'https://noshotapp.io/welcome/connect-sportsbooks',
            extensionAuthToken: this.token
        });
        sdk.auth(this.apiKey);
        return data.cid;
    }
    async refreshByBettorAccountId(bettorAccountID) {
        sdk.auth(this.pubKey);
        const { data } = await sdk.refreshBettoraccount({
            bettorAccountId: bettorAccountID,
            redirectUrl: 'https://noshotapp.io/welcome/settings',
        });
        sdk.auth(this.apiKey);
        console.log(data);

        return data.cid;
    }
    async getBooks() {
        const { data } = await sdk.bookList({ status: 'active' });
        return data;
    }
    async getBettorDetail(internalId) {
        const { data } = await sdk.bettorDetail({ id: internalId || this.internalId });
        return data;
    }
    async getBettorAccounts() {
        const { data } = await sdk.bettoraccountsList();
        return data;
    }
    async getBettorAccountsByBettor(bettorId) {
        const { data } = await sdk.bettoraccountsByBettor({ id: bettorId || this.internalId });
        return data;
    }
    async getSports() {
        const { data } = await sdk.sportList();
        return data;
    }
    async getLeagues(sportId) {
        const { data } = await sdk.leagueList({
            ...(sportId ? { sport: sportId } : {})
        });
        return data;
    }
    async getTeams(sportId, leagueId) {
        const { data } = await sdk.leagueList({
            ...(sportId ? { sport: sportId } : {}),
            ...(leagueId ? { league: leagueId } : {})
        });
        return data;
    }
    async getPlayers(sportId, leagueId, teamId) {
        const { data } = await sdk.leagueList({
            ...(sportId ? { sport: sportId } : {}),
            ...(leagueId ? { league: leagueId } : {}),
            ...(teamId ? { team: teamId } : {}),
        });
        return data;
    }
    async getBetSlipsByAccountId(accountId, limit = 50) {
        const { data } = await sdk.betslipsListCopy({
            limit: limit,
            id: accountId
        });
        return data;
    }
    async getAllBetSlip(limit) {
        const { data } = await sdk.betslipList({ limit });
        return data;
    }
    async last10Result(allBetSlip) {
        return allBetSlip.map(v => v.outcome).filter(Boolean).slice(0, 10);
    }
    async allBetSlipBySport(allBetSlip, sports = []) {
        return allBetSlip.filter(v => v.bets.find(bet => sports.includes(bet?.event?.sportId))).map(v => v.outcome);
    }
    async allBetSlipBySportOfCurrentSeason(allBetSlip, sports = []) {
        const currentSeasonStartDate = new Date();
        currentSeasonStartDate.setMonth(0, 0);
        currentSeasonStartDate.setHours(0, 0, 0, 0);
        return allBetSlip.filter(v => v.bets.find(bet => sports.includes(bet?.event?.sportId) && bet?.event?.startTime && new Date(bet.event.startTime) > currentSeasonStartDate)).map(v => v.outcome);
    }
    async allBetSlipByTime(allBetSlip, times = []) {
        return allBetSlip.filter(v => v.bets.find(bet => times.find(time => (bet?.event?.startTime?.toISOString() || "").includes(time)))).map(v => v.outcome);
    }
    async allBetSlipByProposition(allBetSlip, propositions = []) {
        return allBetSlip.filter(v => v.bets.find(bet => propositions.includes(bet?.proposition))).map(v => v.outcome);
    }
    async allBetSlipByBigBet(allBetSlip) {
        return allBetSlip.filter(v => v.bets.length >= 2).map(v => v.outcome);
    }
    async allBetSlipByTeamSpecific(allBetSlip, positions) {
        return allBetSlip.filter(v => v.bets.find(bet => positions.includes(bet?.position))).map(v => v.outcome);
    }
    async allBetSlipByChasingLosses(allBetSlip) {
        return allBetSlip.map(v => v.outcome).filter((v, k, a) => k >= 4 && ![a[k - 1], a[k - 2], a[k - 3]].includes('win'));
    }
    async allBetSlipByMarketTypeByBetSize(allBetSlip, marketTypeByBetSize) {
        return allBetSlip.filter(v => v.bets.length === marketTypeByBetSize.betSize && v.bets.find(bet => marketTypeByBetSize.preposition.includes(bet?.preposition))).map(v => v.outcome);
    }
    async situationalMetrics(allBetSlip, positions, marketTypeByBetSize, weightOne) {
        let fadeConfidence = 0;
        const weight = [weightOne / 3, weightOne / 3, weightOne / 3];
        fadeConfidence += this.calculateRate(weight[0], await this.allBetSlipByTeamSpecific(allBetSlip, positions)); //Team-Specific Record: 10%
        if (process.env.DEBUG_MODE) console.log("SUM - Team-Specific Record: 10% - ", fadeConfidence)

        fadeConfidence += this.calculateRate(weight[1], await this.allBetSlipByChasingLosses(allBetSlip)); //Chasing Losses Performance: 10%
        if (process.env.DEBUG_MODE) console.log("SUM - Chasing Losses Performance: 10% - ", fadeConfidence)

        fadeConfidence += this.calculateRate(weight[2], await this.allBetSlipByMarketTypeByBetSize(allBetSlip, marketTypeByBetSize)); //Market Type by Bet Size: 10%
        if (process.env.DEBUG_MODE) console.log("SUM - Market Type by Bet Size: 10% - ", fadeConfidence)

        return fadeConfidence;
    }
    calculateRate(weight, data) {
        if (data.length === 0) return 0;
        return weight * data.filter(v => v === 'win').length / data.length
    }
    async calculateFadeConfidence(allBetSlip, metaData) {
        return await this.calculateFadeConfidenceOneV1_1(allBetSlip, metaData.sports, metaData.times, metaData.propositions);
    }
    async calculateFadeConfidenceOne(accountId, sports, times, propositions, positions, marketTypeByBetSize) {
        const allBetSlip = await this.getBetSlipsByAccountId(accountId, MAX_INT);
        return {
            v1_1: await this.calculateFadeConfidenceOneV1_1(allBetSlip, sports, times, propositions),
            v1_2: await this.calculateFadeConfidenceOneV1_2(allBetSlip, sports, times, propositions),
            v2_1: await this.calculateFadeConfidenceOneV2_1(allBetSlip, sports, times, propositions, positions, marketTypeByBetSize),
            v2_2: await this.calculateFadeConfidenceOneV2_2(allBetSlip, sports, times, propositions, positions, marketTypeByBetSize),
        }
    }
    async calculateFadeConfidenceOneV1_1(allBetSlip, sports, times, propositions) {
        if (process.env.DEBUG_MODE) console.log("Version 1 – First Month of Season")
        let fadeConfidence = 0;
        const weight = [0.4, 0.3, 0.1, 0.1, 0.1];
        fadeConfidence += this.calculateRate(weight[0], await this.last10Result(allBetSlip)); //Recent Form (last 10 bets): 40%
        if (process.env.DEBUG_MODE) console.log("SUM - Recent Form (last 10 bets): 40% - ", fadeConfidence)

        fadeConfidence += this.calculateRate(weight[1], await this.allBetSlipBySport(allBetSlip, sports)); //Sport Win Rate (lifetime): 30%
        if (process.env.DEBUG_MODE) console.log("SUM - Sport Win Rate (lifetime): 30% - ", fadeConfidence)

        fadeConfidence += this.calculateRate(weight[2], await this.allBetSlipByTime(allBetSlip, times)); //Time Slot Record: 10%
        if (process.env.DEBUG_MODE) console.log("SUM - Time Slot Record: 10% - ", fadeConfidence)

        fadeConfidence += this.calculateRate(weight[3], await this.allBetSlipByProposition(allBetSlip, propositions)); //Market Type Record: 10%
        if (process.env.DEBUG_MODE) console.log("SUM - Market Type Record: 10% - ", fadeConfidence)

        fadeConfidence += this.calculateRate(weight[4], await this.allBetSlipByBigBet(allBetSlip)); //Big Bet Record (>2 units): 10%
        if (process.env.DEBUG_MODE) console.log("SUM - Big Bet Record (>2 units): 10% - ", fadeConfidence);

        return fadeConfidence;
    }
    async calculateFadeConfidenceOneV1_2(allBetSlip, sports, times, propositions) {
        if (process.env.DEBUG_MODE) console.log("\nVersion 2 – After the First Month")
        let fadeConfidence = 0;
        const weight = [0.2, 0.2, 0.2, 0.1, 0.1, 0.2];
        fadeConfidence += this.calculateRate(weight[0], await this.last10Result(allBetSlip)); //Recent Form (last 10 bets): 20%
        if (process.env.DEBUG_MODE) console.log("SUM - Recent Form (last 10 bets): 20% - ", fadeConfidence)

        fadeConfidence += this.calculateRate(weight[1], await this.allBetSlipBySport(allBetSlip, sports)); //Sport Win Rate (lifetime): 20%
        if (process.env.DEBUG_MODE) console.log("SUM - Sport Win Rate (lifetime): 20% - ", fadeConfidence)

        fadeConfidence += this.calculateRate(weight[1], await this.allBetSlipBySportOfCurrentSeason(allBetSlip, sports)); //Sport Win Rate (current season): 20%
        if (process.env.DEBUG_MODE) console.log("SUM - Sport Win Rate (current season): 20% - ", fadeConfidence)

        fadeConfidence += this.calculateRate(weight[2], await this.allBetSlipByTime(allBetSlip, times)); //Time Slot Record: 10%
        if (process.env.DEBUG_MODE) console.log("SUM - Time Slot Record: 10% - ", fadeConfidence)

        fadeConfidence += this.calculateRate(weight[3], await this.allBetSlipByProposition(allBetSlip, propositions)); //Market Type Record: 10%
        if (process.env.DEBUG_MODE) console.log("SUM - Market Type Record: 10% - ", fadeConfidence)

        fadeConfidence += this.calculateRate(weight[4], await this.allBetSlipByBigBet(allBetSlip)); //Big Bet Record (>2 units): 20%
        if (process.env.DEBUG_MODE) console.log("SUM - Big Bet Record (>2 units): 20% - ", fadeConfidence);

        return fadeConfidence;
    }
    async calculateFadeConfidenceOneV2_1(allBetSlip, sports, times, propositions, positions, marketTypeByBetSize) {
        if (process.env.DEBUG_MODE) console.log("\nVersion 1 – First Month of Season With Situational Metrics")
        let fadeConfidence = 0;
        const weight = [0.1, 0.3, 0.3, 0.1, 0.1, 0.1];
        fadeConfidence += await this.situationalMetrics(allBetSlip, positions, marketTypeByBetSize, weight[0]); //Situational Metrics: 10%

        fadeConfidence += this.calculateRate(weight[0], await this.last10Result(allBetSlip)); //Recent Form (last 10 bets): 30%
        if (process.env.DEBUG_MODE) console.log("SUM - Recent Form (last 10 bets): 30% - ", fadeConfidence)


        fadeConfidence += this.calculateRate(weight[1], await this.allBetSlipBySport(allBetSlip, sports)); //Sport Win Rate (lifetime): 30%
        if (process.env.DEBUG_MODE) console.log("SUM - Sport Win Rate (lifetime): 30% - ", fadeConfidence)

        fadeConfidence += this.calculateRate(weight[2], await this.allBetSlipByTime(allBetSlip, times)); //Time Slot Record: 10%
        if (process.env.DEBUG_MODE) console.log("SUM - Time Slot Record: 10% - ", fadeConfidence)

        fadeConfidence += this.calculateRate(weight[3], await this.allBetSlipByProposition(allBetSlip, propositions)); //Market Type Record: 10%
        if (process.env.DEBUG_MODE) console.log("SUM - Market Type Record: 10% - ", fadeConfidence)

        fadeConfidence += this.calculateRate(weight[4], await this.allBetSlipByBigBet(allBetSlip)); //Big Bet Record (>2 units): 10%
        if (process.env.DEBUG_MODE) console.log("SUM - Big Bet Record (>2 units): 10% - ", fadeConfidence);

        return fadeConfidence;
    }
    async calculateFadeConfidenceOneV2_2(allBetSlip, sports, times, propositions, positions, marketTypeByBetSize) {
        if (process.env.DEBUG_MODE) console.log("\nVersion 2 – After the First Month With Situational Metrics")
        let fadeConfidence = 0;
        const weight = [0.1, 0.1, 0.2, 0.2, 0.1, 0.1, 0.2];
        fadeConfidence += await this.situationalMetrics(allBetSlip, positions, marketTypeByBetSize, weight[0]); //Situational Metrics: 10%

        fadeConfidence += this.calculateRate(weight[0], await this.last10Result(allBetSlip)); //Recent Form (last 10 bets): 30%
        if (process.env.DEBUG_MODE) console.log("SUM - Recent Form (last 10 bets): 10% - ", fadeConfidence)


        fadeConfidence += this.calculateRate(weight[1], await this.allBetSlipBySport(allBetSlip, sports)); //Sport Win Rate (lifetime): 20%
        if (process.env.DEBUG_MODE) console.log("SUM - Sport Win Rate (lifetime): 20% - ", fadeConfidence)

        fadeConfidence += this.calculateRate(weight[1], await this.allBetSlipBySportOfCurrentSeason(allBetSlip, sports)); //Sport Win Rate (current season): 20%
        if (process.env.DEBUG_MODE) console.log("SUM - Sport Win Rate (current season): 20% - ", fadeConfidence)

        fadeConfidence += this.calculateRate(weight[2], await this.allBetSlipByTime(allBetSlip, times)); //Time Slot Record: 10%
        if (process.env.DEBUG_MODE) console.log("SUM - Time Slot Record: 10% - ", fadeConfidence)

        fadeConfidence += this.calculateRate(weight[3], await this.allBetSlipByProposition(allBetSlip, propositions)); //Market Type Record: 10%
        if (process.env.DEBUG_MODE) console.log("SUM - Market Type Record: 10% - ", fadeConfidence)

        fadeConfidence += this.calculateRate(weight[4], await this.allBetSlipByBigBet(allBetSlip)); //Big Bet Record (>2 units): 20%
        if (process.env.DEBUG_MODE) console.log("SUM - Big Bet Record (>2 units): 20% - ", fadeConfidence);

        return fadeConfidence;
    }
}
module.exports = SharpSports;