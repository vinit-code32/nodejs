let mongoose = require("mongoose");
const user = require("./user");

let ReferaceTokn = new mongoose.Schema(
  {
    token: {
      type: String,
      required: true,
      unique: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    expireAt: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

ReferaceTokn.index({ expireAt: 1, expireAfterSeconds: 0 });

let token = mongoose.model("referceToken", ReferaceTokn);
module.exports = { token };
