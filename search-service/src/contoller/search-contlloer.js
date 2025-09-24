const { Search } = require("../moduls/search")
const logger = require("../utlis/logger")


let searchContoller = async(req,res)=>{
    logger.info("search endpoint hit!!")
    try {
        let {query}=req.query
        let chaceKey = `post:${query}`
        let data = await req.redisclint.get(chaceKey)
        if(data){
            res.status(202).json({
seccs:true,
data :JSON.parse(data)

            })
        }

        
        let reslut = await Search.find({$text:{$search:query}},{score:{$meta:"textScore"}}).sort({score:{$meta:"textScore"}}).limit(10)
        await req.redisclint.setex(chaceKey,300,JSON.stringify(reslut))
        
res.status(202).json({
    succes:true,
    reslut
})
        
    } catch (error) {
        logger.error(error)
        res.status(400).json({
            succes:false,
            error
        })
    }

}

module.exports = {searchContoller}