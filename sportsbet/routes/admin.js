const express = require('express');
const router = express.Router();
const adminCtr = require("../controllers/admin");

router.get('/users', adminCtr.users);
router.get('/statistic', adminCtr.statistic);
router.get('/logs', adminCtr.logs);
module.exports = router;