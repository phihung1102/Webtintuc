const db = require("../../db.js");

const RequestModel = {
  create: (userId, type, message) => {
    return new Promise((resolve, reject) => {
      const sql = "INSERT INTO requests (user_id, type, message) VALUES (?, ?, ?)";
      db.query(sql, [userId, type, message], (err, results) => {
        if (err) return reject(err);
        resolve(results);
      });
    });
  },

  findAllWithUser: () => {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT r.id, r.user_id, r.type, r.status, r.message, r.created_at,
               u.name, u.email, u.fullname, u.gender, u.phone, u.address
        FROM requests r
        JOIN users u ON r.user_id = u.id
        ORDER BY r.created_at DESC
      `;
      db.query(sql, (err, results) => {
        if (err) return reject(err);
        resolve(results);
      });
    });
  },

  findById: (id) => {
    return new Promise((resolve, reject) => {
      db.query("SELECT * FROM requests WHERE id = ?", [id], (err, results) => {
        if (err) return reject(err);
        resolve(results);
      });
    });
  },

  updateStatus: (id, status) => {
    return new Promise((resolve, reject) => {
      db.query(
        "UPDATE requests SET status=?, updated_at=NOW() WHERE id=?",
        [status, id],
        (err, results) => {
          if (err) return reject(err);
          resolve(results);
        }
      );
    });
  }
};

module.exports = RequestModel;
