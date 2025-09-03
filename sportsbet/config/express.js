const cors = require('cors');
const session = require('express-session');
const http = require('http');
const passport = require("passport");
const MongoStore = require('connect-mongo');
const cookieParser = require("cookie-parser");
const morgan = require("morgan");
const { resolveApp } = require("../utils/path")
module.exports = () => {
    const express = require('express');
    const app = express();
    app.use(cors({ origin: /./, credentials: true }));
    app.use(express.json({ limit: "100mb" }));
    app.use(express.urlencoded({ extended: true }));
    const sessionMiddleware = session({
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        store: MongoStore.create({
            mongoUrl: process.env.DATABASE_URL,
            collectionName: 'sessions'
        }),
        cookie: {
            maxAge: 24 * 60 * 60 * 1000,
            // sameSite: 'none',
            // secure: true
        }
    });
    app.use(morgan())
    app.use(cookieParser(process.env.SESSION_SECRET));
    app.use(sessionMiddleware);
    app.use(passport.initialize());
    app.use(passport.session());
    require("./strategies/local")();
    require("./strategies/jwt")();
    require("./strategies/oauth")();
    app.use('/api/auth', require('../routes/auth'));
    app.use('/api/sportsbook', require('../routes/sportsbook'));
    app.use('/api/dashboard', require('../routes/dashboard'));
    app.use('/manage_manage', require('../routes/manage'));
    app.use('/admin_api/user', require('../routes/admin'));

    app.use("/welcome", express.static(resolveApp("dist")));
    app.use("/welcome/*", (req, res) => res.sendFile(resolveApp("dist/index.html")));

    app.use("/portal", express.static(resolveApp("dist_portal")));
    app.use("/portal/*", (req, res) => res.sendFile(resolveApp("dist_portal/index.html")));
    
    const server = http.createServer(app);
    return { app, server };
}