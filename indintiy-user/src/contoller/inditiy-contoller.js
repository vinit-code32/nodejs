const { token } = require("../mudol/token");
const user = require("../mudol/user");
const generateToken = require("../utiles/ganrateToken");

let logger = require("../utiles/logger");
const { validates, login } = require("../utiles/validate");
let ragestation = async (req, res) => {
  logger.info("regasitation hit!!");
  try {
    let { error } = validates(req.body);
    if (error) {
      logger.warn("erro occured", error.details[0].message);
      return res.status(404).json({
        succes: false,
        message: error.details[0].message,
      });
    }
    let { username, email, password } = req.body;
    let userdata = await user.findOne({ $or: [{ email }, { username }] });
    if (userdata) {
      logger.warn("user already exixt");
      return res.status(404).json({
        succes: false,
        message: "user already exist",
      });
    }
    userdata = await user.create({ username, email, password });
    logger.warn("user save");
    let { accessToken, refreshToken } = await generateToken(userdata);
    res.status(202).json({
      succes: true,
      message: "user create succesfully",
      accessToken,
      refreshToken,
    });
  } catch (error) {
    logger.error("somting went wrong", error);
    return res.status(404).json({
      sucess: false,
      message: "server error",
    });
  }
};

let userLogin = async (req, res) => {
  logger.warn("loginig hit!!!");
  try {
    let { error } = login(req.body);
    if (error) {
      logger.error(`error ${error.details[0].message}`);
      return res.status(404).json({
        succes: false,
        message: error.details[0].message,
      });
    }
    let {
      body: { email, password },
    } = req;
    let userdatas = await user.findOne({ email });
    if (!userdatas) {
      logger.error("user not found");
      return res.status(404).json({
        success: false,
        message: "not user found",
      });
    }
    let verifyPassword = await userdatas.comparePassword(password);
    if (!verifyPassword) {
      return res.status(404).json({
        success: false,
        message: "invalid password",
      });
    }
    let { accessToken, refreshToken } = await generateToken(userdatas);
    res.status(202).json({
      accessToken,
      refreshToken,
      UserId: userdatas._id,
    });
  } catch (error) {
    return res.status(404).json({
      succes: false,
      message: error.message,
    });
  }
};

let refreshToken = async (req, res) => {
  logger.warn("refresghtoken hit!!");
  try {
    let { refreshToken } = req.body;

    if (!refreshToken) {
      logger.error("refresghtoken is mising");
      return res.status(400).json({
        succes: false,
        message: "refresh token missing",
      });
    }
    let tokens = await token.findOne({ token: refreshToken });
    if (!tokens || tokens.expireAt < Date.now()) {
      logger.warn("expire or invalid tokrn");
      return res.status(400).json({
        succes: false,
        message: "expire or invalid tokrn",
      });
    }
    let users = await user.findById(tokens.user);
    if (!users) {
      logger.warn("user not found");
      return res.status(400).json({
        succes: false,
        message: "user not found",
      });
    }
    let { accessToken: newaccestoken, refreshToken: newrefreshToken } = await generateToken(users);
    await token.deleteOne({ id: tokens._id });
    logger.warn("new token are in use");
    res.status(202).json({
      newaccestoken,
      newrefreshToken,
    });
  } catch (error) {
    logger.error(error.message);
    return res.status(400).json({
      succes: false,
      message: error.message,
    });
  }
};

let logout = async (req, res) => {
  logger.info("logout hit!!");
  try {
    let { refreshToken } = req.body;

    if (!refreshToken) {
      logger.error("refresghtoken is mising");
      return res.status(400).json({
        succes: false,
        message: "refresh token missing",
      });
    }
    await token.deleteOne({ token: refreshToken });
    logger.info("logout succesfully");
    res.status(200).json({
      succs: true,
      message: "logout succesfully",
    });
  } catch (error) {
    logger.error(error.message);
    res.status(400).json({
      succes: false,
      message: error.message,
    });
  }
};
module.exports = { ragestation, userLogin, refreshToken, logout };
