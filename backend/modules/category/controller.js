const categoryService = require("./service.js");

exports.getCategories = async (req, res) => {
  try {
    const categories = await categoryService.getAll();
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createCategory = async (req, res) => {
  try {
    const category = await categoryService.create(req.body.name);
    res.status(201).json(category);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};

exports.updateCategory = async (req, res) => {
  try {
    const updated = await categoryService.update(req.params.id, req.body.name);
    res.json(updated);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    await categoryService.remove(req.params.id);
    res.json({ message: "Category deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
