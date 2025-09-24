let mongoose = require("mongoose")


let upload = new mongoose.Schema({

    publicId:{
        type:String,
        required:true,
    },
    originalName:{
        type:String,
        required:true, 
    },
    mimeType:{
         type:String,
        required:true,
    },
    url:{
         type:String,
        required:true,
    },
    userID:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true,
    }

},{timestamps:true})

let uploadFile = mongoose.model("uploadFile",upload)

module.exports = {uploadFile}