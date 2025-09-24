let notfound = async (req, res) => {
  return res.status(404).json({
    succes: false,
    messgae: "page not found invilid url",
  });
};

module.exports = notfound;
