let Joi = require("joi");

let validates = (data) => {
  let sechma = Joi.object({
    username: Joi.string().min(3).max(40).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
  });
  return sechma.validate(data);
};
let login = (data) => {
  let sechma = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
  });
  return sechma.validate(data);
};

module.exports = { validates, login };
