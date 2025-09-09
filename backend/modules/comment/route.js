const express = require("express");
const router = express.Router();
const CommentController = require("./controller.js");
const { authMiddleware } = require("../../middleware/auth.js");

// Admin
router.get("/", authMiddleware, CommentController.getAll);
router.get("/search", authMiddleware, CommentController.search);

router.post("/", authMiddleware, CommentController.create);
router.get("/:articleId", CommentController.getByArticle);
router.delete("/:id", authMiddleware, CommentController.delete);

module.exports = router;
