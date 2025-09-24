require("dotenv").config()
let express = require("express")
let router = require("./router/router")
let helmet = require("helmet");
let cors = require("cors");
const logger = require("./utlis/logger")
let mongoose = require("mongoose");
const { errorHandling } = require("./middlewear/error");
const { consumeEnent, connecToMq } = require("./utlis/Rabbitmq");
const { handles } = require("./contoller/handdler");

mongoose.connect(process.env.MONGO_URL).then(()=>logger.info("mongodb connect succesfully")).catch((error)=>{
    logger.error("error",error)
})
let app = express()
app.use(helmet());
app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  logger.info(`recived methhod${req.method} url is ${req.url} `);
  logger.info("user info ", req.body);
  next();
});

let port = process.env.port||3003

app.use("/api/media",router)
app.use(errorHandling)
let serverConnect = async()=>{
  try {
    await connecToMq()
    await consumeEnent("post.deleted",handles)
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