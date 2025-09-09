const db = require("../../db.js");

exports.findAll = () => {
  return new Promise((resolve, reject) => {
    db.query(
      "SELECT id, name, fullname, gender, phone, address, email, role, created_at FROM users WHERE role != 'admin'",
      (err, results) => err ? reject(err) : resolve(results)
    );
  });
};

exports.findById = (id) => {
  return new Promise((resolve, reject) => {
    db.query(
      "SELECT id, name, fullname, gender, phone, address, email, role, created_at FROM users WHERE id=?",
      [id],
      (err, results) => err ? reject(err) : resolve(results[0])
    );
  });
};

exports.updateRole = (id, role) => {
  return new Promise((resolve, reject) => {
    db.query("UPDATE users SET role=? WHERE id=?", [role, id], (err) =>
      err ? reject(err) : resolve()
    );
  });
};

exports.updateProfile = (id, data) => {
  return new Promise((resolve, reject) => {
    // Lấy danh sách cột cần update
    const fields = Object.keys(data);
    if (fields.length === 0) return resolve();

    // Xây query động: SET col1=?, col2=?, ...
    const setClause = fields.map((field) => `${field}=?`).join(", ");
    const values = fields.map((field) => data[field]);

    const sql = `UPDATE users SET ${setClause} WHERE id=?`;

    db.query(sql, [...values, id], (err, result) => {
      if (err) return reject(err);
      resolve(result);
    });
  });
};


exports.delete = (id) => {
  return new Promise((resolve, reject) => {
    db.query("DELETE FROM users WHERE id=?", [id], (err) =>
      err ? reject(err) : resolve()
    );
  });
};
