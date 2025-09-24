const logger = require("../utils/logger");
let jwt = require("jsonwebtoken");

let validate = (req, res, next) => {
  let autheader = req.headers["authorization"];
  let token = autheader && autheader.split(" ")[1];
  if (!token) {
    return res.status(401).json({
      sucess: false,
      message: "token not found",
    });
  }
  jwt.verify(token, process.env.JWT_secret, (err, user) => {
    if (err) {
      return res.status(401).json({
        succes: false,
        message: "invalid token ",
      });
    }
    console.log("verifytkeon", user);

    req.user = user;
    logger.info(`Authenticated user: ${user.username} (id: ${user.userID})`);
    next();
  });
};

module.exports = { validate };
