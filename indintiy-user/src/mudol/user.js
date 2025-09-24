let mongoose = require("mongoose");
let argon2 = require("argon2");

let user = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    CreateAt: {
      type: Date,
      default: Date.now(),
    },
  },
  { timestamps: true }
);

user.pre("save", async function (next) {
  try {
    if (this.isModified("password")) {
      return (this.password = await argon2.hash(this.password));
    }
  } catch (error) {
    return next(error);
  }
});

user.methods.comparePassword = async function (comeperPassword) {
  try {
    return await argon2.verify(this.password, comeperPassword);
  } catch (error) {
    throw error;
  }
};

user.index({ username: "text" });

module.exports = mongoose.model("user", user);
