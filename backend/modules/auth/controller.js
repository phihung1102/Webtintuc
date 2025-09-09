const AuthService = require("./service.js");

const AuthController = {
  register: (req, res) => {
    const { name, email, password } = req.body;
    AuthService.register(name, email, password, (err, result) => {
      if (err) return res.status(err.status || 500).json({ error: err.message || err });
      res.json(result);
    });
  },

  login: (req, res) => {
    const { email, password } = req.body;
    AuthService.login(email, password, (err, result) => {
      if (err) return res.status(err.status || 500).json({ error: err.message || err });
      res.json(result);
    });
  }
};

module.exports = AuthController;
