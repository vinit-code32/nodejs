let jwt = require("jsonwebtoken");
let crypto = require("crypto");
const { token } = require("../mudol/token");

let generateToken = async (user) => {
  let accessToken = jwt.sign(
    {
      userID: user._id,
      username: user.username,
    },
    process.env.JWT_secret,
    { expiresIn: "60m" }
  );

  let refreshToken = crypto.randomBytes(40).toString("hex");
  let expireAt = new Date();
  expireAt.setDate(expireAt.getDate() + 7);

  await token.create({
    token: refreshToken,
    user: user._id,
    expireAt,
  });

  return { accessToken, refreshToken };
};

module.exports = generateToken;
