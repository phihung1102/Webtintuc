const db = require("../../db.js");

exports.findAll = () => {
  return new Promise((resolve, reject) => {
    db.query("SELECT id, name, slug FROM categories", (err, results) => {
      if (err) return reject(err);
      resolve(results);
    });
  });
};

exports.insert = (name, slug) => {
  return new Promise((resolve, reject) => {
    const sql = "INSERT INTO categories (name, slug) VALUES (?, ?)";
    db.query(sql, [name, slug], (err, result) => {
      if (err) return reject(err);
      resolve({ id: result.insertId, name, slug });
    });
  });
};

exports.update = (id, name, slug) => {
  return new Promise((resolve, reject) => {
    const sql = "UPDATE categories SET name=?, slug=? WHERE id=?";
    db.query(sql, [name, slug, id], (err, result) => {
      if (err) {
        if (err.code === "ER_DUP_ENTRY") {
          return reject({ status: 409, message: "Slug đã tồn tại" });
        }
        return reject(err);
      }
      if (result.affectedRows === 0) {
        return reject({ status: 404, message: "Category không tồn tại" });
      }
      resolve({ id: Number(id), name, slug });
    });
  });
};

exports.delete = (id) => {
  return new Promise((resolve, reject) => {
    db.query("DELETE FROM categories WHERE id=?", [id], (err) => {
      if (err) return reject(err);
      resolve();
    });
  });
};
