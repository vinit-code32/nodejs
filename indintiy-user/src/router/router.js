let express = require("express");
const { ragestation, userLogin, refreshToken, logout } = require("../contoller/inditiy-contoller");
const user = require("../mudol/user");
let router = express.Router();

router.post("/register", ragestation);
router.post("/login", userLogin);
router.post("/newtoken", refreshToken);
router.post("/logout", logout);

router.delete("/del", async (req, res) => {
  let del = await user.deleteMany();
  res.status(202).json({ succes: true, message: del });
});
router.get("/get", async (req, res) => {
  let data = await user.find({});
  res.status(202).json({ data });
});

module.exports = router;
