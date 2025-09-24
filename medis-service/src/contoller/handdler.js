const { uploadFile } = require("../moduls/media");
const { deletecloudinary } = require("../utlis/cloudinary");
const logger = require("../utlis/logger");

let handles = async(event)=>{
    logger.info("hanldes hi!!")
    let {postID,mediaUrl} = event
   try{
    let mediaToDelete = await uploadFile.find({_id:{$in:mediaUrl}})

  await Promise.all(mediaToDelete.map(async (media) => {
  await deletecloudinary(media.publicId)
  await uploadFile.findByIdAndDelete(media.id)
  logger.info("deleted succesfully post id", postID)
}))
    
   }
   catch(e){
    logger.error(e)
   }
}

module.exports ={handles}