const express = require("express");
const multer = require("multer");
const { authMiddleware, permit } = require("../../middleware/auth.js");
const ArticleController = require("./controller.js");

const router = express.Router();

// multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

// ===== Public routes =====
router.get("/search", ArticleController.getBySearch);

router.get("/all", ArticleController.getAll);
router.get("/slug/:slug", ArticleController.getBySlug);

// ===== Author routes =====
router.get("/", authMiddleware, ArticleController.getByUser);
router.get("/categories", authMiddleware, ArticleController.getCategories);
router.post("/", authMiddleware, permit("author"), upload.single("images"), ArticleController.create);
router.put("/slug/:slug", authMiddleware, permit("author"), upload.single("images"), ArticleController.update);
router.delete("/slug/:slug", authMiddleware, permit("author"), ArticleController.delete);

// ===== Admin routes =====
router.get("/admin/articles", authMiddleware, permit("admin"), ArticleController.adminGetAll);
router.get(
  "/admin/slug/:slug",
  authMiddleware, // bắt buộc login
  (req, res, next) => {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Forbidden" });
    }
    next();
  },
  ArticleController.adminGetBySlug
);
router.post("/admin/articles", authMiddleware, permit("admin"), upload.single("images"), ArticleController.adminCreate);
router.put("/admin/articles/:id", authMiddleware, permit("admin"), upload.single("images"), ArticleController.adminUpdate);
router.delete("/admin/articles/:id", authMiddleware, permit("admin"), ArticleController.adminDelete);

// Admin duyệt bài
router.put("/admin/articles/:id/approve", authMiddleware, permit("admin"), ArticleController.approve);
router.put("/admin/articles/:id/reject", authMiddleware, permit("admin"), ArticleController.reject);


module.exports = router;
