const { Search } = require("./moduls/search")
const logger = require("./utlis/logger")

let handdler = async (event)=>{
try {
    console.log(`evnet`, event);
    logger.info("handller function hit!!")

    let data = await Search.create({
        postId:event.postId,
        userId:event.userId,
        content:event.content,
        createdAt:event.createdAt
    })
    logger.info("data creadted",data.content)
    

} catch (error) {
    logger.error(error)
}
}
let handelPostDelete =async(event)=>{
    console.log(`event`, event);
    try {
        let del = await Search.findOneAndDelete({postId:event.postID})
        logger.info("post delletd succesfully",del)
    } catch (error) {
        logger.error(error)
    }
}
module.exports = {handdler,handelPostDelete}