const catchAsync = require("../utils/catchAsync");
const SharpSports = require("../Service/SharpSports");
const User = require("mongoose").model("user");
exports.extensionToken = catchAsync(async (req, res) => {
  const sharpSports = new SharpSports(req.user.email);
  await sharpSports.initSharpSports();
  res.json({ extensionAuthToken: sharpSports.token });
})
exports.getContextId = catchAsync(async (req, res) => {
  const sharpSports = new SharpSports(req.user.email);
  await sharpSports.initSharpSports();
  res.send(await sharpSports.getContextId())
})
exports.getBettorAccountsByBettor = catchAsync(async (req, res) => {
  const sharpSports = new SharpSports(req.user.email);
  try {
    await sharpSports.initSharpSports();
    const data = await sharpSports.getBettorAccountsByBettor();
    res.send(data.filter(v => v.access).map(v => v.bookRegion.id));
    try {
      const bettor = await sharpSports.getBettorDetail();
      
      if (bettor.id) {
        const user = await User.findById(req.user._id);
        
        user.bettorId = bettor.id;
        user.bettorAccountId = data.filter(v => v.access)[0]?.id;
        
        await user.save();
      }
    } catch (error) {
      console.log(error);
    }
  } catch (error) {
    res.send([])
  }
})
exports.accountLink = catchAsync(async (req, res) => {
  const sharpSports = new SharpSports("wegweg");
  await sharpSports.initSharpSports();
  // res.json({ extensionAuthToken: sharpSports.token });
  res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>SharpSports Link</title>
  <script src='https://d1vhnbpkpweicq.cloudfront.net/extension-cdn.js'
internalId = "${sharpSports.internalId}"
extensionAuthToken = "${sharpSports.token}"></script>
</head>
<body>
  <button id="linkBtn">Link Your Sportsbook Account</button>
  <div id="SSLink" style="margin-left:25px;"></div>
  <script>
    document.getElementById('linkBtn').addEventListener('click', async () => {
      const token = extensionAuthToken;

      // Inject SharpSports extension script with your keys & token
      const script = document.createElement('script');
      script.src = 'https://d388bvybj12fcd.cloudfront.net/button.js';
      script.setAttribute('internalId', '${sharpSports.internalId}');
      script.setAttribute('extensionAuthToken', token);
      script.setAttribute('token', '${sharpSports.pubKey}');
      script.setAttribute('buttonText', 'Link Sportsbook');
      script.setAttribute('padding', '15px 32px');
      script.setAttribute('background-color', '#4CAF50');
      script.setAttribute('border', 'none');
      script.setAttribute('color', 'white');
      script.setAttribute('text-align', 'center');
      script.setAttribute('text-decoration', 'none');
      script.setAttribute('display', 'inline-block');
      script.setAttribute('font-size', '20px');
      script.setAttribute('border-radius', '8px');
      script.setAttribute('font-family', 'Verdana, Geneva, sans-serif');
      document.head.appendChild(script);
    });
  </script>
</body>
</html>
    `)
})
exports.extension = catchAsync(async (req, res) => {
  res.send(`

        `)
})

exports.getFadeConfidence = catchAsync(async (req, res) => {
  const accountId = req.params.accountId;
  const sports = req.body.sports;
  const times = req.body.times;
  const propositions = req.body.propositions;
  const positions = req.body.positions;
  const marketTypeByBetSize = req.body.marketTypeByBetSize;
  const sharpSports = new SharpSports(req.user.email);
  await sharpSports.initSharpSports();
  const fadeConfidence = await sharpSports.calculateFadeConfidenceOne(accountId, sports, times, propositions, positions, marketTypeByBetSize);
  res.send({
    fadeConfidenceV1_1: Math.round(fadeConfidence.v1_1 * 100),
    fadeConfidenceV1_2: Math.round(fadeConfidence.v1_2 * 100),
    fadeConfidenceV2_1: Math.round(fadeConfidence.v2_1 * 100),
    fadeConfidenceV2_2: Math.round(fadeConfidence.v2_2 * 100),
  })
})

exports.requireRefresh = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);
  const bettorAccountId = user.requireRefresh();
  if (bettorAccountId === false) throw "Not require";
  else if (!bettorAccountId) throw "Please connect sportsbook.";
  console.log(req.user.email);

  const sharpSports = new SharpSports(req.user.email);
  await sharpSports.initSharpSports();
  const cid = await sharpSports.refreshByBettorAccountId(bettorAccountId);
  user.lastRefreshedAt = Date.now();
  await user.save();
  res.send({
    cid: cid
  });
})