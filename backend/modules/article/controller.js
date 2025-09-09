const ArticleService = require("./service.js");
const { sendRealtimeUpdate } = require("../../ws.js");

// Controller: chỉ nhận req/res, gọi xuống service
const ArticleController = {
  // Public
  getAll: (req, res) => {
    ArticleService.getAll((err, results) =>
      err ? res.status(500).json({ error: err.message }) : res.json(results)
    );
  },

  getByUser: (req, res) => {
    ArticleService.getByUser(req.user.id, (err, results) =>
      err ? res.status(500).json({ error: err.message }) : res.json(results)
    );
  },

  getBySlug: (req, res) => {
    ArticleService.getBySlug(req.params.slug, (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      if (results.length === 0) return res.status(404).json({ error: "Not found" });
      res.json(results[0]);
    });
  },

  getCategories: (req, res) => {
    ArticleService.getCategories((err, results) =>
      err ? res.status(500).json({ error: err.message }) : res.json(results)
    );
  },

  getBySearch: (req, res) => {
    const { q } = req.query;
    if (!q) return res.status(400).json({ error: "Thiếu từ khóa tìm kiếm" });

    ArticleService.getBySearch(q, (err, results) =>
      err ? res.status(500).json({ error: err.message }) : res.json(results)
    );
  },


  // Author
  create: (req, res) => {
    const { title, content, category_id } = req.body;
    if (!title || !content || !category_id)
      return res.status(400).json({ error: "Thiếu thông tin" });

    ArticleService.createArticle(title, content, category_id, req.user.id, req.file, (err, data) =>
      err ? res.status(500).json({ error: err.message }) : res.json({ message: "Tạo thành công", ...data })
    );
  },

  update: (req, res) => {
    const { slug } = req.params;
    ArticleService.getBySlugForUser(slug, req.user.id, (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      if (results.length === 0) return res.status(403).json({ error: "Không có quyền sửa" });

      const { title, content, category_id } = req.body;
      ArticleService.updateArticle(
        results[0].id,
        title,
        content,
        category_id,
        req.user.id,
        req.file,
        (err2) =>
          err2
            ? res.status(500).json({ error: err2.message })
            : res.json({ message: "Cập nhật thành công" })
      );
    });
  },

  delete: (req, res) => {
    const { slug } = req.params;
    ArticleService.getBySlugForUser(slug, req.user.id, (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      if (results.length === 0) return res.status(403).json({ error: "Không có quyền xóa" });

      ArticleService.deleteArticle(results[0].id, (err2) =>
        err2
          ? res.status(500).json({ error: err2.message })
          : res.json({ message: "Xóa thành công" })
      );
    });
  },


  // Admin
  adminGetAll: (req, res) => {
    ArticleService.getAllAdmin((err, results) =>
      err ? res.status(500).json({ error: err.message }) : res.json(results)
    );
  },

  adminGetBySlug: (req, res) => {
    const { slug } = req.params;
    ArticleService.getBySlugAdmin(slug, (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!result) return res.status(404).json({ error: "Not found" });
      res.json(result);
    });
  },

  adminCreate: (req, res) => {
    const { title, content, category_id, user_id } = req.body;
    if (!title || !content || !category_id || !user_id)
      return res.status(400).json({ error: "Thiếu thông tin" });

    ArticleService.createArticle(title, content, category_id, user_id, req.file, (err, data) =>
      err ? res.status(500).json({ error: err.message }) : res.json({ message: "Admin đã tạo", ...data })
    );
  },

  adminUpdate: (req, res) => {
    const { id } = req.params;
    const { title, content, category_id, user_id } = req.body;
    ArticleService.updateArticle(id, title, content, category_id, user_id, req.file, (err) =>
      err ? res.status(500).json({ error: err.message }) : res.json({ message: "Admin đã cập nhật" })
    );
  },

  adminDelete: (req, res) => {
    ArticleService.deleteArticle(req.params.id, (err) =>
      err ? res.status(500).json({ error: err.message }) : res.json({ message: "Admin đã xóa" })
    );
  },

  // Admin duyệt bài
  approve: (req, res) => {
    ArticleService.approveArticle(req.params.id, (err) => {
      if (err) return res.status(500).json({ error: err.message });
      sendRealtimeUpdate({ type: "article_update", id: req.params.id, status: "approved" });
      res.json({ message: "Bài viết đã được duyệt" });
    });
  },

  reject: (req, res) => {
    ArticleService.rejectArticle(req.params.id, (err) => {
      if (err) return res.status(500).json({ error: err.message });
      sendRealtimeUpdate({ type: "article_update", id: req.params.id, status: "rejected" });
      res.json({ message: "Bài viết đã bị từ chối" });
    });
  },
};

module.exports = ArticleController;
