const express = require("express");
const router = express.Router();
const LikeController = require("./controller");
const { authMiddleware } = require("../../middleware/auth.js"); // check JWT

router.post("/", authMiddleware, LikeController.toggleLike);
router.get("/:articleId", LikeController.getLikeStatus);

module.exports = router;
