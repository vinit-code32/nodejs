const logger = require("./logger");

let cloudinary = require(
    "cloudinary"
).v2;

cloudinary.config({
    cloud_name:process.env.colud_name,
    api_key:process.env.api_key,
    api_secret:process.env.secret_key
})


let uploadfile =(file)=>{
    return new Promise((resolve,reject)=>{
    ;let uploadstrem= cloudinary.uploader.upload_stream({
        resource_type:"auto"
    },(err,reslut)=>{
        if(err){
            logger.error("file not upload in cloudinary",err);
            reject(err)
        }
        resolve(reslut)
    })
    return uploadstrem.end(file.buffer)

    })
    

}

let deletecloudinary = async(publicId)=>{
    try {
    let reslut = await cloudinary.uploader.destroy(publicId) 
    logger.info("delete in coludinary")
    return reslut
    } catch (error) {
        logger.error(error)
    }
}
module.exports = {uploadfile ,deletecloudinary}

