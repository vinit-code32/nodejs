let logger = require("../utiles/logger");

let errorHandling = (erro, req, res, next) => {
  logger.error(erro.stack);

  res.status(erro.status || 500).json({
    message: erro.message || "something went wrong",
  });
};

module.exports = { errorHandling };
