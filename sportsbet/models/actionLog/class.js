const ip = require("ip");
class newClass {
    static async createLog(data) {
        const newLog = new this(data);
        return await newLog.save();
    }
    static async init() {
        await this.create({
            ip: ip.address(),
        });
    }
}
module.exports = newClass;
