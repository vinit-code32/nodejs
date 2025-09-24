const logger = require("../utlis/logger");

let useridmiddlewaer = (req, res, next) => {
  let userID = req.headers["x-user-id"];
  console.log("usr", userID);

  if (!userID) {
    logger.warn("user id not found");
    return res.status(401).json({
      sucess: false,
      message: "userid not found",
    });
  }
  req.user = { userID };
  next();
};

module.exports = { useridmiddlewaer };
