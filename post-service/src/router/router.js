let express = require("express");
const { useridmiddlewaer } = require("../middlewear/useridMiddlewaer");
const { postcreate, getAllPost, getPost, delPost } = require("../contoller/postCearting");
const user = require("../../../indintiy-user/src/mudol/user");
const logger = require("../utlis/logger");
let router = express.Router();

router.use(useridmiddlewaer);

router.post("/create-post", postcreate);
router.get("/all-post", getAllPost);
router.get("/:id", getPost);
router.delete("/:id",delPost)

module.exports = router;
