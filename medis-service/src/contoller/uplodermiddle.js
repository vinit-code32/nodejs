const { uploadFile } = require("../moduls/media");
const { uploadfile } = require("../utlis/cloudinary");
const logger = require("../utlis/logger");



let uploadpost = async(req,res)=>{
    try {
    logger.info("post logger hit!!")
    if(!req.file){
        logger.error("file not upolosd ples try agin")
        return res.status(400).json({
            succes:false,
            message:"something errror"
        })
    }

    let {originalname,mimetype,buffer}= req.file
   
    let {userID}= req.user
    logger.info(`name${originalname} type=${mimetype}`)
    logger.info("uploading to clodinery")
    let result = await uploadfile(req.file)
   console.log(`result`, result);
    
    logger.info("post upload successfully piblice_id is ",result.public_id)
    let newcreatepost = await uploadFile.create({
        publicId:result.public_id,
        originalName:originalname,
        mimeType:mimetype,
        url:result.secure_url,
        userID
    })
    res.status(200).json({
        succes:true,
        mediaid:newcreatepost._id,
        url:newcreatepost.url,
        message:"upload succesfully"
    })
    } catch (error) {
        res.status(400).json({
            succes:false,
            message:error.message
        })
    }

}

let getAlluploder = async(req,res)=>{
    try {
        let allUpload = await uploadFile.find({})
        res.status(201).json(allUpload)
    } catch (error) {
        res.status(400).json({
            succes:false,
            error
        })
    }

}

module.exports = {uploadpost,getAlluploder}