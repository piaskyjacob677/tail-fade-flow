const { format } = require("morgan");
const SocketIO = require("socket.io");
const User = require("mongoose").model("user");
const Message = require("mongoose").model("message");
let pairShakes = {};
const findedPair = async (email1, email2, cb) => {
    try {
        const user1 = await User.findUserForPair({ email: email1 });
        const user2 = await User.findUserForPair({ email: email2 });
        await User.pair(user1, user2);
        await User.pair(user2, user1);
        console.log(user1, user2);

        cb(user1, user2);
    } catch (error) {
        console.log(error);

    }
}
module.exports = (server, app, sessionMiddleware) => {
    const io = SocketIO(server, {
        cors: {
            origin: /./,
            methods: ["GET", "POST"],
            credentials: true
        }
    });
    const wrap = middleware => (socket, next) => middleware(socket.request, {}, next);
    io.use(wrap(sessionMiddleware));
    io.on("connection", async (socket) => {
        const user = await User.findById(socket.request.session?.user);
        if (!user) return socket.disconnect();
        // Example of using session data
        if (user) {
            console.log("connected:", user.email)
            socket.join("user-" + user.email);
            if (user.pairs?.[0]?.user) {
                const paired = await User.findUserForPair({ _id: user.pairs?.[0]?.user });
                const self = await User.findUserForPair({ _id: user._id });
                if (paired) {
                    socket.emit("pair-success-with-code", paired);
                    io.to("user-" + paired.email).emit("pair-success-with-code", self);
                }
            }
        }
        socket.on("disconnect", async () => {
            console.log("user disconnected");
            const self = await User.findOne({ _id: user._id }).populate("pairs.user");
            if (self?.onlineState) {
                const lastOnlineAt = new Date();
                await self.updateOne({ onlineState: 0, lastOnlineAt: lastOnlineAt });
                io.to("user-" + self.pairs?.[0]?.user?.email).emit("partner-message-online", false, lastOnlineAt);
            }
        });
        socket.on("partner-message-get-list", async () => {
            const messages = await Message.findByUserId(user._id);
            let formatedMessages = [];
            for (let i = 0; i < messages.length; i++) {
                formatedMessages.push(await messages[i].messageFormat(user._id))
            }
            socket.emit("partner-message-get-list", formatedMessages)
        });
        socket.on("partner-message-read", async ids => {
            const messages = await Message.find({ _id: { $in: ids } }).populate("sender");
            for (let i = 0; i < messages.length; i++) {
                const message = messages[i];
                await message.updateOne({ isReaded: 1 });
                io.to("user-" + message.sender.email).emit("partner-message-read", [String(message._id)])
            }
        });
        socket.on("partner-message", async (receiver, message, id) => {
            try {
                console.log("receiver, message, id", receiver, message, id);
                const self = await User.findOne({ email: user.email });
                if (!self.pairs?.length) {
                    socket.emit("partner-message-error", "You don't have any partners.");
                    return;
                }
                const partner = await User.findOne({ _id: self.pairs[0].user });
                const myMessage = await Message.create({
                    sender: self._id,
                    receiver: partner._id,
                    content: message,
                    isReaded: 0
                });
                io.to("user-" + self.email).emit("partner-message", await myMessage.messageFormat(user._id), id);
                io.to("user-" + partner.email).emit("partner-message", await myMessage.messageFormat(partner._id));
                const partnerAdvice = await myMessage.getAdvice();
                io.to("user-" + partner.email).emit("partner-message", await myMessage.messageFormat(partner._id), partnerAdvice._id);
            } catch (error) {
                console.log(error)
            }
        });
        socket.on("typing", () => {
            socket.broadcast.emit("typing", socket.handshake.session?.username);
        });
        socket.on("pair-shake", ({ shake, location }) => {
            console.log(111)
            if (user?.email) {
                pairShakes[user.email] = {
                    shake: shake,
                    location: location,
                    time: Date.now()
                };
                console.log("location", user.email, { shake, location });
                console.log(pairShakes)
                const users = Object.keys(pairShakes);
                const pair = users.find(v => v !== user.email && pairShakes[v].shake && pairShakes[v].time > Date.now() - 2000);
                if (pair) {
                    delete pairShakes[user.email];
                    delete pairShakes[pair];
                    findedPair(user.email, pair, (user1, user2) => {
                        io.to("user-" + user1.email).emit("pair-success", user1);
                        io.to("user-" + user2.email).emit("pair-success", user2);
                    });
                }
            }
            else {
                socket.emit("pair-shake-error", "Must Login!");
            }
        })
        socket.on("partner-message-online", async onlineState => {
            const self = await User.findOne({ _id: user._id }).populate("pairs.user");
            const lastOnlineAt = new Date();
            if (self) {
                if (onlineState) {
                    await self.updateOne({ onlineState: 1 });
                    socket.emit("partner-message-online", self.pairs?.[0]?.user?.onlineState, self.pairs?.[0]?.user?.lastOnlineAt);
                }
                else if (self.onlineState) {
                    await self.updateOne({ onlineState: 0, lastOnlineAt: lastOnlineAt });
                }
                io.to("user-" + self.pairs?.[0]?.user?.email).emit("partner-message-online", onlineState, lastOnlineAt);
            }
        })
    })
    return io;
}
