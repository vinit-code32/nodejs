require("dotenv").config();
let express = require("express");
const router = require("./router/router");
let helmet = require("helmet");
let cors = require("cors");
const logger = require("./utiles/logger");
let mongoose = require("mongoose");
let { RateLimiterRedis } = require("rate-limiter-flexible");
let { rateLimit } = require("express-rate-limit");
let { RedisStore } = require("rate-limit-redis");
let { Redis } = require("ioredis");
const { errorHandling } = require("./middlewaer/error");
const notfound = require("./middlewaer/404");
let postrouter = require("../../post-service/src/router/router");
mongoose
  .connect(process.env.MONGO_URL)
  .then(() => logger.info("mongodb is connect"))
  .catch((e) => logger.error("mongodb not connect", e));
let app = express();
let clinit = new Redis(process.env.REDIS);
app.use(helmet());
app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  logger.info(`recived methhod${req.method} url is ${req.url} `);
  logger.info("user info ", req.body);
  next();
});

let redisstore = new RateLimiterRedis({
  storeClient: clinit,
  keyPrefix: "middlewaer",
  points: 10,
  duration: 1,
});
app.use((req, res, next) => {
  redisstore
    .consume(req.ip)
    .then(() => next())
    .catch(() => {
      logger.warn("rate limit is over", req.ip);
      res.status(429).json({
        succees: false,
        message: "to many request",
      });
    });
});
let ratelimits = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logger.warn("sensetivi endpoint ratelimit", req.ip);
    res.status(429).json({
      succes: false,
      message: "to many request",
    });
  },
  store: new RedisStore({
    sendCommand: (...arg) => clinit.call(...arg),
  }),
});

app.use("/api/auth/register", ratelimits);
app.use("/api/auth", router);
app.use(notfound);
app.use(errorHandling);
let port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log("port is listenig to ", port);
});

process.on("unhandledRejection", (reasoan, promiss) => {
  logger.error("unhandledRejection ", promiss, "reason", reasoan);
});


