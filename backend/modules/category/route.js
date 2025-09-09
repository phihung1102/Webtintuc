const express = require("express");
const { authMiddleware, permit } = require("../../middleware/auth.js");
const categoryController = require("./controller.js");

const router = express.Router();

router.get("/fetchCate", categoryController.getCategories);
router.post("/", authMiddleware, permit("admin"), categoryController.createCategory);
router.put("/:id", authMiddleware, permit("admin"), categoryController.updateCategory);
router.delete("/:id", authMiddleware, permit("admin"), categoryController.deleteCategory);

module.exports = router;
