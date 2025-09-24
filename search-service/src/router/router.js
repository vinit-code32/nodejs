let express= require("express");
const { searchContoller } = require("../contoller/search-contlloer");
const { useridmiddlewaer } = require("../middlewear/useridMiddlewaer");


let router = express.Router()
router.use(useridmiddlewaer);

router.get("/get",searchContoller)

module.exports ={router}
