require("dotenv").config()
let express = require("express");

let helmet = require("helmet");
let cors = require("cors");
const logger = require("./utlis/logger");
let mongoose = require("mongoose");
const { errorHandling } = require("./middlewear/error");
let { Redis } = require("ioredis");
const { router } = require("./router/router");
const { connecToMq, consumeEnent } = require("./utlis/Rabbitmq");
const { handdler, handelPostDelete } = require("./handller");
mongoose.connect(process.env.MONGO_URL).then(()=>logger.info("mongodb connect succesfully")).catch((error)=>{
    logger.error("error",error)
})
let app = express()
app.use(helmet());
app.use(cors());
app.use(express.json());
let client = new Redis(process.env.REDIS);

app.use((req, res, next) => {
  logger.info(`recived methhod${req.method} url is ${req.url} `);
  logger.info("user info ", req.body);
  next();
});

app.use("/api/search",(req,rex,next)=>{
req.redisclint = client
next()
},router)
app.use(errorHandling)

let port = process.env.port||3004

let startServer = async()=>{
    try {
        await connecToMq()
        await consumeEnent("post.created",handdler)
        await consumeEnent("post.deleted",handelPostDelete)

        app.listen(port,()=>{
            logger.info("port is lissten ",port)
        })
    } catch (error) {
        logger.error(error)
        process.exit(1)
    }
}
startServer()