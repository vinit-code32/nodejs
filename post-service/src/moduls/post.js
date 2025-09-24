let mongoose = require("mongoose");

let postSchma = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      requried: true,
    },
    content: {
      type: String,
      requried: true,
    },
    mediaUrl: [
      {
        type: String,
      },
    ],
    createdAt: {
      type: Date,
      default: Date.now(),
    },
  },
  { timestamps: true }
);

postSchma.index({ content: "text" });
let post = mongoose.model("post", postSchma);
module.exports = post;
