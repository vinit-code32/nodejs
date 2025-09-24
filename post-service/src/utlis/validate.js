let Joi = require("joi");

let validatespost = (data) => {
  let sechma = Joi.object({
    content: Joi.string().min(3).max(5000).required(),
    mediaUrl:Joi.array(),
  });
  return sechma.validate(data);
};
module.exports = { validatespost };
