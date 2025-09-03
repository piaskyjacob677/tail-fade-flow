const webpack = require("webpack");
const config = require("../webpack.config");

webpack(config, (err, stats) => {
    if (err || stats.hasErrors()) {
        console.error(err);
        console.error(stats.toJson().errors);
    }
    console.log("Build completed");
});
