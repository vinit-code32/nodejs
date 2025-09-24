let mongoose = require("mongoose")

let searchSchma = new mongoose.Schema({
    postId :{
        type:String,
        required:true,
        unique:true
    },
    userId:{
        type:String,
        required:true,
        index:true
    },
    content:{
        type:String,
        required:true
    }
    ,createdAt:{
        type:Date,
        required:true
    }
},{timestamps:true})
searchSchma.index({content:"text"})
searchSchma.index({createdAt:-1})

let Search = mongoose.model("search",searchSchma)
module.exports ={ Search}