const CommentService = require("./service.js");

const CommentController = {
    create: (req, res) => {
        const { content, article_id } = req.body;
        const userId = req.user.id;

        if (!content) {
        return res.status(400).json({ error: "Nội dung trống" });
        }

        CommentService.createComment(content, userId, article_id, (err, comment) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(comment);
        });
    },

    getByArticle: (req, res) => {
        const { articleId } = req.params;

        CommentService.getCommentsByArticle(articleId, (err, comments) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(Array.isArray(comments) ? comments : []);
        });
    },

    delete: (req, res) => {
        const { id } = req.params;
        const userId = req.user.id;
        const userRole = req.user.role;

        CommentService.deleteComment(id, userId, userRole, (err) => {
            if (err) {
            return res
                .status(err.message.includes("quyền") ? 403 : 500)
                .json({ error: err.message });
            }
            res.json({ success: true });
        });
    },

    // 🔹 Lấy tất cả comment
    getAll: (req, res) => {
        CommentService.getAllComments((err, comments) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(comments);
        });
    },

    // 🔹 Tìm kiếm
    search: (req, res) => {
        const { q } = req.query;
        if (!q) return res.status(400).json({ error: "Thiếu từ khóa tìm kiếm" });

        CommentService.searchComments(q, (err, comments) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(comments);
        });
    },
};

module.exports = CommentController;
