// modules/like/service.js
const LikeModel = require("./model");

// userId: number, articleId: number|string, callback: (err, {total, liked}) => void
function toggleLike(userId, articleId, callback) {
  if (!userId) return callback(new Error("User required"));
  if (!articleId) return callback(new Error("ArticleId required"));

  LikeModel.findLike(userId, articleId, (err, found) => {
    if (err) return callback(err);

    if (found) {
      // đã like -> xóa like
      LikeModel.removeLike(userId, articleId, (err/*, result*/) => {
        if (err) return callback(err);
        LikeModel.countLikes(articleId, (err, total) => {
          if (err) return callback(err);
          callback(null, { total, liked: false });
        });
      });
    } else {
      // chưa like -> thêm like
      LikeModel.addLike(userId, articleId, (err/*, insertId*/) => {
        if (err) return callback(err);
        LikeModel.countLikes(articleId, (err, total) => {
          if (err) return callback(err);
          callback(null, { total, liked: true });
        });
      });
    }
  });
}

// userId can be null -> return { liked: false, total }
function getLikeStatus(userId, articleId, callback) {
  if (!articleId) return callback(new Error("ArticleId required"));

  if (!userId) {
    LikeModel.countLikes(articleId, (err, total) => {
      if (err) return callback(err);
      callback(null, { liked: false, total });
    });
  } else {
    LikeModel.findLike(userId, articleId, (err, found) => {
      if (err) return callback(err);
      LikeModel.countLikes(articleId, (err, total) => {
        if (err) return callback(err);
        callback(null, { liked: !!found, total });
      });
    });
  }
}

function countLikes(articleId, callback) {
  LikeModel.countLikes(articleId, callback);
}

module.exports = { toggleLike, getLikeStatus, countLikes };
