const express = require("express");
const { authMiddleware, permit } = require("../../middleware/auth.js");
const requestController = require("./controller.js");

const router = express.Router();

// User
router.post("/", authMiddleware, requestController.createRequest);

// Admin
router.get("/", authMiddleware, permit("admin"), requestController.getRequests);
router.put("/:id/approve", authMiddleware, permit("admin"), requestController.approveRequest);
router.put("/:id/reject", authMiddleware, permit("admin"), requestController.rejectRequest);

module.exports = router;
