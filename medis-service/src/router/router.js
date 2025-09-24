let express = require("express")
let logger = require("../utlis/logger")

let multer = require("multer")
const { uploadpost, getAlluploder } = require("../contoller/uplodermiddle")
const { useridmiddlewaer } = require("../middlewear/useridMiddlewaer")
let router = express.Router()


let upload = multer({
    storage:multer.memoryStorage(),
    limits:{
        fileSize:5*1024*1024
    }
}).single("file")
router.post("/upload",useridmiddlewaer,(req,res,next)=>{
upload(req,res,function(err){
    if(err){
        logger.error("error occued ",err);
        return res.status(400).json({
            succes:false,
            message:err.message,
            stack:err.stack
        })
    }
    else if(err){
logger.error("somethig error while upoldinf file ",err);
        return res.status(400).json({
            succes:false,
            message:err.message,
            stack:err.stack
        })
    }
    if(!req.file){
        return res.status(400).json({
            success:false,
            message:"file nor presnt please try again"
        })
    }
    next()
})
},uploadpost)

router.get("/get",useridmiddlewaer,getAlluploder)

module.exports = router