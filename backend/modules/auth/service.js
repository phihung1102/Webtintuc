const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const AuthModel = require("./model.js");
const { secretKey } = require("../../middleware/auth.js");

const saltRounds = 10;

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const AuthService = {
  register: async (name, email, password, callback) => {
    if (!name || !email || !password) {
      return callback({ status: 400, message: "Vui lòng điền đầy đủ thông tin" });
    }
    if (!isValidEmail(email)) {
      return callback({ status: 400, message: "Email không hợp lệ" });
    }
    if (password.length < 8) {
      return callback({ status: 400, message: "Mật khẩu phải ít nhất 8 ký tự" });
    }

    AuthModel.findByEmail(email, async (err, results) => {
      if (err) return callback(err);
      if (results.length > 0) return callback({ status: 400, message: "Email đã được đăng ký" });

      const hashedPassword = await bcrypt.hash(password, saltRounds);
      AuthModel.createUser(name, email, hashedPassword, "reader", (err2, result) => {
        if (err2) return callback(err2);
        callback(null, { id: result.insertId, name, email, role: "reader" });
      });
    });
  },

  login: (email, password, callback) => {
    if (!email || !password) return callback({ status: 400, message: "Vui lòng điền đầy đủ thông tin" });
    if (!isValidEmail(email)) return callback({ status: 400, message: "Email không hợp lệ" });

    AuthModel.findByEmail(email, async (err, results) => {
      if (err) return callback(err);
      if (results.length === 0) return callback({ status: 400, message: "Email chưa đăng ký" });

      const user = results[0];
      const match = await bcrypt.compare(password, user.password);
      if (!match) return callback({ status: 400, message: "Sai mật khẩu" });

      const token = jwt.sign({ id: user.id, role: user.role }, secretKey, { expiresIn: "7d" });

      callback(null, { token, id: user.id, name: user.name, email: user.email, role: user.role });
    });
  }
};

module.exports = AuthService;
