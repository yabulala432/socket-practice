// import  and export all routes from the routes directory
const messageRoutes = require("./message.routes");
const userRoutes = require("./user.routes");

const express = require("express");
const router = express.Router();

router.use("/messages", messageRoutes);
router.use("/users", userRoutes);

module.exports = router;
