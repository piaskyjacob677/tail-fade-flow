const SharpSports = require("../../Service/SharpSports")
class newClass {
    static async getList(trendId, userId) {
        const comments = await this.find({
            betSlip: trendId,
        }).populate("user");
        return comments.map(v => ({
            id: v._id,
            item_id: v.betSlip,
            user_id: v.user._id,
            username: v.user.username,
            content: v.content,
            created_at: v.created_at,
            likes_count: (v.votes || []).length || 0,
            user_has_liked: v.votes.find(vote => String(vote) === String(userId)) ? true : false
        }));
    }
    static async create(data) {
        const comment = new this(data);
        return await comment.save();
    }
    async like(userId) {
        if (this.votes.find(vote => String(vote) === String(userId))) {
            await this.updateOne({
                $pull: {
                    votes: userId
                }
            })
        }
        else {
            await this.updateOne({
                $push: {
                    votes: userId
                }
            })
        }
    }
}
module.exports = newClass;
