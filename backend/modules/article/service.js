const slugify = require("slugify");
const ArticleModel = require("./model.js");
const db = require("../../db.js");

const ArticleService = {
  getAll: (callback) => ArticleModel.findAll(callback),

  getAllAdmin: (callback) => ArticleModel.findAllAdmin(callback),

  getByUser: (userId, callback) => ArticleModel.findByUser(userId, callback),

  getBySlug: (slug, callback) => ArticleModel.findBySlug(slug, callback),

  getBySlugAdmin: (slug, callback) => ArticleModel.findBySlugAdmin(slug, callback),

  getById: (id, callback) => ArticleModel.findById(id, callback),

  getCategories: (callback) => ArticleModel.getCategories(callback),

  getBySearch: (keyword, callback) => ArticleModel.findBySearch(keyword, callback),

  getBySlugForUser: (slug, userId, callback) => {
    ArticleModel.findBySlugForUser(slug, userId, callback);
  },

  createArticle: (title, content, categoryId, userId, file, callback) => {
    const slug = slugify(title, { lower: true, strict: true });
    ArticleModel.create(title, slug, content, userId, categoryId, (err, result) => {
      if (err) return callback(err);

      const articleId = result.insertId;
      if (file) {
        const imageUrl = file.path.replace(/\\/g, "/");
        ArticleModel.insertImage(articleId, imageUrl, file.originalname, (err2) => {
          if (err2) return callback(err2);
          callback(null, { id: articleId, image_url: imageUrl });
        });
      } else {
        callback(null, { id: articleId });
      }
    });
  },

  updateArticle: (id, title, content, categoryId, userId, file, callback) => {
    const slug = slugify(title, { lower: true, strict: true });
    ArticleModel.update(id, title, slug, content, categoryId, userId, (err) => {
      if (err) return callback(err);

      if (file) {
        const imageUrl = file.path.replace(/\\/g, "/");
        ArticleModel.updateImage(id, imageUrl, file.originalname, (err2) => {
          if (err2) return callback(err2);
          callback(null, { image_url: imageUrl });
        });
      } else {
        callback(null, {});
      }
    });
  },

  deleteArticle: (id, callback) => {
    ArticleModel.deleteImages(id, (err) => {
      if (err) return callback(err);
      ArticleModel.delete(id, callback);
    });
  },

  approveArticle: (id, callback) => {
    db.query("UPDATE articles SET status='approved' WHERE id=?", [id], callback);
  },

  rejectArticle: (id, callback) => {
    db.query("UPDATE articles SET status='rejected' WHERE id=?", [id], callback);
  },

};

module.exports = ArticleService;
