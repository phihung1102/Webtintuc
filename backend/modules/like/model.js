const db = require("../../db.js");

// Kiểm tra đã like chưa
function findLike(userId, articleId, callback) {
  db.query(
    "SELECT * FROM likes WHERE user_id = ? AND article_id = ?",
    [userId, articleId],
    (err, results) => {
      if (err) return callback(err);
      callback(null, results[0]);
    }
  );
}

// Thêm like
function addLike(userId, articleId, callback) {
  db.query(
    "INSERT INTO likes (user_id, article_id) VALUES (?, ?)",
    [userId, articleId],
    (err, results) => {
      if (err) return callback(err);
      callback(null, results.insertId);
    }
  );
}

// Xóa like
function removeLike(userId, articleId, callback) {
  db.query(
    "DELETE FROM likes WHERE user_id = ? AND article_id = ?",
    [userId, articleId],
    (err, results) => {
      if (err) return callback(err);
      callback(null, results.affectedRows);
    }
  );
}

// Đếm số like
function countLikes(articleId, callback) {
  db.query(
    "SELECT COUNT(*) as total FROM likes WHERE article_id = ?",
    [articleId],
    (err, results) => {
      if (err) return callback(err);
      callback(null, results[0].total);
    }
  );
}

module.exports = { findLike, addLike, removeLike, countLikes };
