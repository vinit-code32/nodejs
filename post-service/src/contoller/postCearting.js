const { json } = require("express");
const post = require("../moduls/post");
const logger = require("../utlis/logger");
const { validatespost } = require("../utlis/validate");
const { publics } = require("../utlis/Rabbitmq");

let invalidRedisclinjt = async (req, input) => {

  let key = await req.redisclint.keys("post:*");
  console.log("key", key); 
  
  if (key.length > 0) {
    await req.redisclint.del(key);
  }
};
let postcreate = async (req, res) => {
  logger.info("creating post");
  try {
    let { error } = validatespost(req.body);
    if (error) {
      logger.warn("erro occured", error.details[0].message);
      return res.status(404).json({
        succes: false,
        message: error.details[0].message,
      });
    }

    let {
      body: { content, mediaUrl },
    } = req;
    let Post = await post.create({
      user: req.user.userID,
      content,
      mediaUrl: mediaUrl || [],
    });
    await publics("post.created",{
      postId:Post._id.toString(),
      userId:Post.user.toString(),
      content:Post.content,
      createdAt:Post.createdAt
    })
    await invalidRedisclinjt(req, Post);
    logger.warn("post created succesfully");
    res.status(201).json({
      succs: true,
      Post,
    });
  } catch (error) {
    logger.error("post not created ", error);
    res.status(404).json({
      succes: false,
      message: "post not crated ",
      error,
    });
  }
};

let getAllPost = async (req, res) => {
  logger.info("get all post hit!1");
  try {
    let page = parseInt(req.query.page) || 1;
    let limit = parseInt(req.query.limit) || 10;
    let skip = (page - 1) * limit;

    let cahcekey = `post:${page}:${limit}`;
    let data = await req.redisclint.get(cahcekey);
    console.log(data);
    
    if (data) {
      return res.status(201).json(JSON.parse(data));
    }
    let finddata = await post.find({}).sort({ createdAt: -1 }).skip(skip).limit(limit);
    let count = await post.countDocuments();

    let result = {
      finddata,
      currentpage: page,
      totalpage: Math.ceil(count / limit),
      post: count,
    };
    await req.redisclint.setex(cahcekey, 300, JSON.stringify(result));
    res.json(result);
  } catch (error) {
    logger.error("post not get ", error);
    res.status(404).json({
      succes: false,
      message: "post not get ",
      error,
    });
  }
};

let getPost = async (req, res) => {
  logger.info("get singel post hit !!");
  try {
    let {
      params: { id },
    } = req;
    let chechkey = `post:${id}`;
    let chechdata = await req.redisclint.get(chechkey);
    if (chechdata) {
      return res.status(201).json(JSON.parse(chechdata));
    }
    let data = await post.findById(id);
    if (!data) {
      return res.status(404).json({
        succes: false,
        message: "data not found plz try agin",
      });
    }

    await req.redisclint.setex(chechkey, 3600, JSON.stringify(data));
    res.json(data);
  } catch (error) {
    logger.error("post not found ", error);
    res.status(404).json({
      succes: false,
      message: "post not found ",
      error,
     });
  }
};

let delPost = async (req, res) => {
  logger.info("delete post !!");
  try {
    let {
      params: { id },
    } = req;
    let data = await post.findOneAndDelete({_id:id,user:req.user.userID});
    if (!data) {
      return res.status(404).json({
        succes: false,
        message: "data not found id",
      });
    }
  await  publics("post.deleted",{
      postID:data._id.toString(),
      userid : req.user.userID,
      mediaUrl :data.mediaUrl
    })
    await invalidRedisclinjt(req,req.user.userID)
    res.status(202).json({
      succs: true,
      data,
    });
    
    
  } catch (error) {
    logger.error("post not deleted ", error);
    res.status(404).json({
      succes: false,
      message: "post not deleted ",
      error,
    });
  }
}

module.exports = { postcreate, getAllPost, getPost, delPost };
