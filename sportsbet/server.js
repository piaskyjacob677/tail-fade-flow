require('dotenv').config();
const mongoose = require("./config/mongoose");

// Middleware

mongoose().then(()=>{
  const express = require("./config/express");
  const { server } = express();
  server.listen(process.env.PORT, (err) => {
    if (err)
      console.log(err);
    else
      console.log(`Server running on port ${process.env.PORT}`);
  });
});
// Database sync and server start