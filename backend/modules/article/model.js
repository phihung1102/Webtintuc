const db = require("../../db.js");

const ArticleModel = {
  findAll: (callback) => {
    const sql = `
      SELECT a.id, a.title, a.slug, a.content, a.user_id, a.category_id,
            u.name as author, c.name as category,
            i.url as image_url, a.status
      FROM articles a
      LEFT JOIN users u ON a.user_id = u.id
      LEFT JOIN categories c ON a.category_id = c.id
      LEFT JOIN images i ON a.id = i.article_id
      WHERE a.status = 'approved'
      ORDER BY a.id DESC
    `;
    db.query(sql, callback);
  },

  findByUser: (userId, callback) => {
    const sql = `
      SELECT a.id, a.title, a.slug, a.content, a.user_id, a.category_id,
            u.name as author, c.name as category,
            i.url as image_url, a.status
      FROM articles a
      LEFT JOIN users u ON a.user_id = u.id
      LEFT JOIN categories c ON a.category_id = c.id
      LEFT JOIN images i ON a.id = i.article_id
      WHERE a.user_id = ?
      ORDER BY a.id DESC
    `;
    db.query(sql, [userId], callback);
  },

  findBySlug: (slug, callback) => {
    const sql = `
      SELECT a.id, a.title, a.slug, a.content, a.user_id, a.category_id,
            u.name as author, c.name as category,
            i.url as image_url, a.status
      FROM articles a
      LEFT JOIN users u ON a.user_id = u.id
      LEFT JOIN categories c ON a.category_id = c.id
      LEFT JOIN images i ON a.id = i.article_id
      WHERE a.slug = ? AND a.status = 'approved'
    `;
    db.query(sql, [slug], callback);
  },

  findById: (id, callback) => {
    db.query("SELECT * FROM articles WHERE id = ?", [id], callback);
  },

  findAllAdmin: (callback) => {
    const sql = `
      SELECT a.id, a.title, a.slug, a.content, a.user_id, a.category_id,
            u.name as author, c.name as category,
            i.url as image_url, a.status
      FROM articles a
      LEFT JOIN users u ON a.user_id = u.id
      LEFT JOIN categories c ON a.category_id = c.id
      LEFT JOIN images i ON a.id = i.article_id
      ORDER BY a.id DESC
    `;
    db.query(sql, callback);
  },

  findBySlugAdmin: (slug, callback) => {
    const sql = `
      SELECT a.id, a.title, a.slug, a.content, a.user_id, a.category_id,
            u.name as author, c.name as category,
            i.url as image_url, a.status
      FROM articles a
      LEFT JOIN users u ON a.user_id = u.id
      LEFT JOIN categories c ON a.category_id = c.id
      LEFT JOIN images i ON a.id = i.article_id
      WHERE a.slug = ?   -- ❌ bỏ điều kiện status
    `;
    db.query(sql, [slug], (err, results) => {
      if (err) return callback(err);
      callback(null, results[0]);
    });
  },

  findBySearch: (keyword, callback) => {
    const sql = `
      SELECT a.id, a.title, a.slug, a.content, a.user_id, a.category_id,
            u.name as author, c.name as category,
            i.url as image_url, a.status
      FROM articles a
      LEFT JOIN users u ON a.user_id = u.id
      LEFT JOIN categories c ON a.category_id = c.id
      LEFT JOIN images i ON a.id = i.article_id
      WHERE a.status = 'approved' 
        AND (LOWER(a.title) LIKE LOWER(?) OR LOWER(c.name) LIKE LOWER(?))
      ORDER BY a.id DESC
    `;
    const like = `%${keyword}%`;
    db.query(sql, [like, like], callback);
  },

  // Thêm mới vào ArticleModel
  findBySlugForUser: (slug, userId, callback) => {
    const sql = `
      SELECT a.id, a.title, a.slug, a.content, a.user_id, a.category_id,
            u.name as author, c.name as category,
            i.url as image_url, a.status
      FROM articles a
      LEFT JOIN users u ON a.user_id = u.id
      LEFT JOIN categories c ON a.category_id = c.id
      LEFT JOIN images i ON a.id = i.article_id
      WHERE a.slug = ? AND a.user_id = ?
    `;
    db.query(sql, [slug, userId], callback);
  },

  create: (title, slug, content, userId, categoryId, callback) => {
    db.query(
      "INSERT INTO articles (title, slug, content, user_id, category_id) VALUES (?, ?, ?, ?, ?)",
      [title, slug, content, userId, categoryId],
      callback
    );
  },

  update: (id, title, slug, content, categoryId, userId, callback) => {
    db.query(
      "UPDATE articles SET title=?, slug=?, content=?, category_id=?, user_id=? WHERE id=?",
      [title, slug, content, categoryId, userId, id],
      callback
    );
  },

  delete: (id, callback) => {
    db.query("DELETE FROM articles WHERE id=?", [id], callback);
  },

  insertImage: (articleId, url, caption, callback) => {
    db.query(
      "INSERT INTO images (url, article_id, caption) VALUES (?, ?, ?)",
      [url, articleId, caption],
      callback
    );
  },

  updateImage: (articleId, url, caption, callback) => {
    db.query(
      "UPDATE images SET url=?, caption=? WHERE article_id=?",
      [url, caption, articleId],
      callback
    );
  },

  deleteImages: (articleId, callback) => {
    db.query("DELETE FROM images WHERE article_id=?", [articleId], callback);
  },

  getCategories: (callback) => {
    db.query("SELECT id, name, slug FROM categories", callback);
  },

  
};

module.exports = ArticleModel;
