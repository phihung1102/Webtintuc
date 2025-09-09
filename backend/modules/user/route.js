const express = require("express");
const { authMiddleware, permit } = require("../../middleware/auth.js");
const userController = require("./controller.js");

const router = express.Router();

// Admin
router.get("/fetchUsers", authMiddleware, permit("admin"), userController.getUsers);
router.put("/:id/role", authMiddleware, permit("admin"), userController.updateRole);
router.delete("/:id", authMiddleware, permit("admin"), userController.deleteUser);

// User tự thao tác
router.get("/me", authMiddleware, userController.getProfile);
router.put("/me", authMiddleware, userController.updateProfile);
router.delete("/me", authMiddleware, userController.deleteMe);

module.exports = router;