const Comment = require("./model.js");
const { sendRealtimeUpdate } = require("../../ws.js");

const CommentService = {
  createComment: (content, userId, articleId, callback) => {
    Comment.create(content, userId, articleId, (err, id) => {
      if (err) return callback(err);

      Comment.findById(id, (err, comment) => {
        if (err) return callback(err);
        callback(null, comment);
      });
    });
  },

  getCommentsByArticle: (articleId, callback) => {
    Comment.findByArticle(articleId, (err, comments) => {
      if (err) return callback(err);
      callback(null, comments);
    });
  },

  deleteComment: (id, userId, userRole, callback) => {
      Comment.findById(id, (err, comment) => {
          if (err) return callback(err);
          if (!comment) return callback(new Error("Bình luận không tồn tại"));

          const isAdmin = userRole === "admin";

          if (!isAdmin && comment.article_author_id !== userId && comment.user_id !== userId) {
          return callback(new Error("Bạn không có quyền xóa bình luận này"));
          }

          Comment.delete(id, (err2) => {
          if (err2) return callback(err2);
          sendRealtimeUpdate({ type: "delete_comment", commentId: id });
          callback(null, id);
          });
      });
  },

  // 🔹 Lấy toàn bộ comment
  getAllComments: (callback) => {
    Comment.findAll((err, comments) => {
      if (err) return callback(err);
      callback(null, comments);
    });
  },

  // 🔹 Tìm kiếm
  searchComments: (keyword, callback) => {
    Comment.search(keyword, (err, comments) => {
      if (err) return callback(err);
      callback(null, comments);
    });
  },

};

module.exports = CommentService;
