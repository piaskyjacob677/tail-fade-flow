const express = require('express');
const passport = require('passport');
const router = express.Router();
const sportsbookCtr = require("../controllers/sportsbook");
const authCtr = require("../controllers/auth");
const ActionLog = require("mongoose").model("actionLog");
router.post('/extensionToken', sportsbookCtr.extensionToken);
router.get('/accountLink', sportsbookCtr.accountLink);

// Fetch bettor accounts linked for a specific userId
router.post('/fadeConfidence/:accountId', sportsbookCtr.getFadeConfidence);

// Fetch bet slips for a bettor
router.get('/betSlips/:bettorId', async (req, res) => {
  try {
    const bettorId = req.params.bettorId;
    const betSlipsRes = await axios.get(
      `${SHARPSPORTS_API_BASE}/bettors/${bettorId}/betSlips`,
      { headers: { Authorization: `Bearer ${SERVER_API_KEY}` } }
    );
    res.json(betSlipsRes.data);
  } catch (error) {
    console.error('Error fetching bet slips:', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to fetch bet slips' });
  }
});
router.get("/context-id", authCtr.requireAuth, sportsbookCtr.getContextId)
router.get("/accounts", authCtr.requireAuth, sportsbookCtr.getBettorAccountsByBettor)
router.get("/requireRefresh", authCtr.requireAuth, sportsbookCtr.requireRefresh)

router.all('/webhook/bettor_created', async (req, res) => {
  const data = req.body;
  await ActionLog.create({
    tag: "bettor_created",
    description: JSON.stringify(data)
  })
  res.sendStatus(200);
})
router.all('/webhook/bettoraccount_verified', async (req, res) => {
  const data = req.body;
  await ActionLog.create({
    tag: "bettoraccount_verified",
    description: JSON.stringify(data)
  })
  res.sendStatus(200);
})
router.all('/webhook/bettoraccount_unverified', async (req, res) => {
  const data = req.body;
  await ActionLog.create({
    tag: "bettoraccount_unverified",
    description: JSON.stringify(data)
  })
  res.sendStatus(200);
})
router.all('/webhook/refreshresponse_created', async (req, res) => {
  const data = req.body;
  await ActionLog.create({
    tag: "refreshresponse_created",
    description: JSON.stringify(data)
  })
  res.sendStatus(200);
})

module.exports = router;