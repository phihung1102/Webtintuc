const LikeService = require("./service");
const jwt = require("jsonwebtoken");
const { secretKey } = require("../../middleware/auth");

// Toggle like
function toggleLike(req, res) {
  const userId = req.user.id;
  const { articleId } = req.body;

  LikeService.toggleLike(userId, articleId, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result); // { total, liked }
  });
}

// Lấy trạng thái like
function getLikeStatus(req, res) {
  let userId = null;
  const authHeader = req.header("Authorization");

  if (authHeader) {
    const token = authHeader.split(" ")[1];
    try {
      const payload = jwt.verify(token, secretKey);
      userId = payload.id;
    } catch (err) {
      // token sai hoặc hết hạn -> coi như chưa đăng nhập
    }
  }

  const { articleId } = req.params;

  if (!userId) {
    LikeService.countLikes(articleId, (err, total) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ liked: false, total });
    });
  } else {
    LikeService.getLikeStatus(userId, articleId, (err, data) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(data); // { liked, total }
    });
  }
}


module.exports = { toggleLike, getLikeStatus };
