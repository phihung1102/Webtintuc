const db = require("../../db.js");

const Comment = {
  create: (content, userId, articleId, callback) => {
    db.execute(
      "INSERT INTO comments (content, user_id, article_id) VALUES (?, ?, ?)",
      [content, userId, articleId],
      (err, result) => {
        if (err) return callback(err);
        callback(null, result.insertId);
      }
    );
  },

  findById: (id, callback) => {
    db.execute(
      "SELECT c.id, c.content, c.created_at, c.user_id, u.name AS author, a.user_id AS article_author_id " +
        "FROM comments c " +
        "JOIN users u ON c.user_id = u.id " +
        "JOIN articles a ON c.article_id = a.id " +
        "WHERE c.id = ?",
      [id],
      (err, rows) => {
        if (err) return callback(err);
        callback(null, rows[0] || null);
      }
    );
  },

  findByArticle: (articleId, callback) => {
    db.execute(
      "SELECT c.id, c.content, c.created_at, u.name AS author, c.user_id " +
        "FROM comments c JOIN users u ON c.user_id = u.id " +
        "WHERE c.article_id = ? ORDER BY c.created_at DESC",
      [articleId],
      (err, rows) => {
        if (err) return callback(err);
        callback(null, rows);
      }
    );
  },

  delete: (id, callback) => {
    db.execute("DELETE FROM comments WHERE id = ?", [id], (err) => {
      if (err) return callback(err);
      callback(null);
    });
  },

  // 🔹 Lấy toàn bộ comment (cho admin)
  findAll: (callback) => {
    db.execute(
      "SELECT c.id, c.content, c.created_at, u.name AS author, u.email, a.title AS article_title " +
        "FROM comments c " +
        "JOIN users u ON c.user_id = u.id " +
        "JOIN articles a ON c.article_id = a.id " +
        "ORDER BY c.created_at DESC",
      [],
      (err, rows) => {
        if (err) return callback(err);
        callback(null, rows);
      }
    );
  },

  // 🔹 Tìm kiếm theo tên user, email hoặc tên bài viết
  search: (keyword, callback) => {
    const like = `%${keyword}%`;
    db.execute(
      "SELECT c.id, c.content, c.created_at, u.name AS author, u.email, a.title AS article_title, cat.name AS category_name " +
        "FROM comments c " +
        "JOIN users u ON c.user_id = u.id " +
        "JOIN articles a ON c.article_id = a.id " +
        "JOIN categories cat ON a.category_id = cat.id " +
        "WHERE u.name LIKE ? OR u.email LIKE ? OR a.title LIKE ? OR cat.name LIKE ? " +
        "ORDER BY c.created_at DESC",
      [like, like, like, like],
      (err, rows) => {
        if (err) return callback(err);
        callback(null, rows);
      }
    );
  },

};

module.exports = Comment;
