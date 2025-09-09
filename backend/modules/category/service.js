const slugify = require("slugify");
const Category = require("./model.js");

exports.getAll = () => Category.findAll();

exports.create = async (name) => {
  if (!name) throw { status: 400, message: "Name is required" };
  const slug = slugify(name, { lower: true, strict: true });
  return Category.insert(name, slug);
};

exports.update = async (id, name) => {
  if (!name) throw { status: 400, message: "Name is required" };
  const slug = slugify(name, { lower: true, strict: true });
  return Category.update(id, name, slug);
};

exports.remove = (id) => Category.delete(id);
