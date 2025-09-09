const bcrypt = require("bcrypt");
const User = require("./model.js");

exports.findAll = () => User.findAll();

exports.findById = (id) => User.findById(id);

exports.updateRole = async (id, role) => {
  if (!role) throw { status: 400, message: "Role is required" };
  return User.updateRole(id, role);
};

exports.updateProfile = async (id, body) => {
  return User.updateProfile(id, body);
};

exports.delete = (id) => User.delete(id);
