let amqplib = require("amqplib")
const logger = require("./logger")

let connection = null
let channel = null
let exchangename = "facebook_events"

let connecToMq = async()=> {
    try {
        connection = await amqplib.connect(process.env.RABBIT_MQ)
        channel = await connection.createChannel()

        await channel.assertExchange(exchangename,"topic",{durable:false})
        logger.info("connecting to rabbitmq")
    } catch (error) {
        logger.error(error)
    }
}

let publics = async(key,measage)=>{
    try {
        if(!channel){
await connecToMq()

        }
 channel.publish(exchangename,key,Buffer.from(JSON.stringify(measage)))
 logger.info("public  ",key)

    } catch (error) {
        logger.error(error)
    }

}
let consumeEnent = async(key,cb)=>{
    logger.info("consum hii11")
    try {
        if(!channel){
            await connecToMq()
        }
     let q=channel.assertQueue("",{exculsive:false})
     await channel.bindQueue(q.queue,exchangename,key)
     channel.consume(q.queue,async(mes)=>{
        if(mes!==null){
            let concent = JSON.parse(mes.content.toString())
            console.log(concent);
            
          await cb(concent)
            channel.ack(mes)
        }
     })
    } catch (error) {
        logger.error(error)
    }
}
module.exports={connecToMq ,publics ,consumeEnent}