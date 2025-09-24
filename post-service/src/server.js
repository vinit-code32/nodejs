require("dotenv").config();
let express = require("express");
let mongoose = require("mongoose");
let helmet = require("helmet");
let cors = require("cors");
let { rateLimit } = require("express-rate-limit");
let { RedisStore } = require("rate-limit-redis");
let { Redis } = require("ioredis");
const logger = require("./utlis/logger");
let router = require("./router/router");
const { errorHandling } = require("./middlewear/error");
const { getAllPost } = require("./contoller/postCearting");
const { connecToMq } = require("./utlis/Rabbitmq");
mongoose
  .connect(process.env.MONGO_URL)
  .then(() => logger.info("mongodb is connect"))
  .catch((e) => logger.error("mongodb not connect", e));
let app = express();
let clinit = new Redis(process.env.REDIS);
app.use(helmet());
app.use(cors());
app.use(express.json());
let port = process.env.port || 3002;

app.use((req, res, next) => {
  logger.info(`resivied ${req.method} on url ${req.url}`);
  logger.info(`path ${req.path}`);
  next();
});
let ratelimits = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logger.warn("recived ip ", req.ip);
    res.status(429).json({
      succes: false,
      message: "to many request",
    });
  },
  store: new RedisStore({
    sendCommand: (...arg) => clinit.call(...arg),
  }),
});
app.use(ratelimits);
app.use(
  "/api/post",
  (req, res, next) => {
    req.redisclint = clinit;
    next();
  },
  router
);


app.use(errorHandling);
let serverConnect = async()=>{
  try {
    await connecToMq()
    logger.info("connect to mqserver")
    app.listen(port, () => {
  console.log("port is listenig to ", port);
});
  } catch (error) {
    logger.error(error)
  }
}
serverConnect()

process.on("unhandledRejection", (reasoan, promiss) => {
  logger.error("unhandledRejection ", promiss, "reason", reasoan);
});
