require("dotenv").config();
let express = require("express");
let helmet = require("helmet");
let cors = require("cors");
let { rateLimit } = require("express-rate-limit");
let { RedisStore } = require("rate-limit-redis");
let { Redis } = require("ioredis");
const logger = require("./utils/logger");
let proxy = require("express-http-proxy");
const { errorHandling } = require("./mi000000ddelwear/error");
const { validate } = require("./middelwear/validate");

let app = express();
let clinit = new Redis(process.env.REDIS);

app.use(helmet());
app.use(cors());
app.use(express.json());
let ratelimits = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logger.warn("recived ip ", req.ip);
    res.status(429).json({
      succes: false,
      message: "to many 0request",
    });
  },
  store: new RedisStore({
    
    sendCommand: (...arg) => clinit.call(...arg),
  }),
});
app.use(ratelimits);

app.use((req, res, next) => {
  logger.info(`recived methhod${req.method} url is ${req.url} `);
  logger.info("user info ", req.body);.4
  next();
});

let proxyoption = {
  proxyReqPathResolver: (req) => {
    return req.originalUrl.replace(/^\/v1/, "/api");
  },
  proxyErrorHandler: (err, req, res, next) => {
    if (res && res.status) {
      res.status(502).json({
        success: false,
        message: err.message,
      });
    }
  },
};

app.use(
  "/v1/auth",
  proxy(process.env.INDINITY_URL, {
    ...proxyoption,
    proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
      proxyReqOpts.headers = proxyReqOpts.headers || {};
      proxyReqOpts.headers["Content-Type"] = "application/json";
      return proxyReqOpts;
    },
    userResDecorator: (proxyRes, proxyResData, userReq, userRes) => {
      logger.info("Recived data at", proxyRes.statusCode);
      return proxyResData;
    },
  })
);
app.use(
  "/v1/post",
  validate,
  proxy(process.env.post_url, {
    ...proxyoption,
    proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
      proxyReqOpts.headers = proxyReqOpts.headers || {};
      proxyReqOpts.headers["Content-Type"] = "application/json";
      proxyReqOpts.headers["x-user-id"] = srcReq.user.userID;
      console.log(proxyReqOpts);

      return proxyReqOpts;
    },
    userResDecorator: (proxyRes, proxyResData, userReq, userRes) => {
      logger.info("Recived data at", proxyRes.statusCode);
      return proxyResData;
    },
  })
);
app.use(
  "/v1/media",
  validate,proxy(process.env.media_url,{
    ...proxyoption,
    proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
       proxyReqOpts.headers["x-user-id"] = srcReq.user.userID;
       if(!proxyReqOpts.headers["content-type"].startsWith("multipart/form-data")){
       proxyReqOpts.headers["Content-Type"] = "application/json";
       }
       return proxyReqOpts
    } ,userResDecorator: (proxyRes, proxyResData, userReq, userRes) => {
      logger.info("Recived data at", proxyRes.statusCode);
      return proxyResData;
    },
parseReqBody:false
    }))

    app.use(
  "/v1/search",
  validate,
  proxy(process.env.search_url, {
    ...proxyoption,
    proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
      proxyReqOpts.headers = proxyReqOpts.headers || {};
      proxyReqOpts.headers["Content-Type"] = "application/json";
      proxyReqOpts.headers["x-user-id"] = srcReq.user.userID;
      console.log(proxyReqOpts);

      return proxyReqOpts;
    },
    userResDecorator: (proxyRes, proxyResData, userReq, userRes) => {
      logger.info("Recived data at", proxyRes.statusCode);
      return proxyResData;
    },
  })
);
app.use(errorHandling);
let port = process.env.port || 3000;
app.listen(port, () => {
  logger.info(`port on runngi on port ${port}`);
  logger.info(`INDINITY_URL ${process.env.INDINITY_URL}`);
  logger.info(`mediaURL ${process.env.media_url}`);
  logger.info(`INDINITY_URL ${process.env.post_url}`);
  logger.info(`INDINITY_URL ${process.env.search_url}`);

  logger.info(`REDIS_URL ${process.env.REDIS}`);
});

console.log(process.env.INDINITY_URL);
