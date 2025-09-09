const userService = require("./service.js");

// Admin
exports.getUsers = async (req, res) => {
    try {
        const users = await userService.findAll();
        res.json(users);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.updateRole = async (req, res) => {
  try {
    await userService.updateRole(req.params.id, req.body.role);
    res.json({ message: "User role updated" });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    await userService.delete(req.params.id);
    res.json({ message: "User deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// User tự thao tác
exports.getProfile = async (req, res) => {
  try {
    const user = await userService.findById(req.user.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    await userService.updateProfile(req.user.id, req.body);
    res.json({ message: "Cập nhật thành công" });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};

exports.deleteMe = async (req, res) => {
  try {
    await userService.delete(req.user.id);
    res.json({ message: "User account deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};