const RequestModel = require("./model.js");
const db = require("../../db.js");

const RequestService = {
  create: (userId, type, message) => {
    return RequestModel.create(userId, type, message);
  },

  findAll: () => {
    return RequestModel.findAllWithUser();
  },

  approve: async (requestId) => {
    const results = await RequestModel.findById(requestId);
    if (results.length === 0) throw new Error("Request not found");

    const userId = results[0].user_id;

    // update user role
    await new Promise((resolve, reject) => {
      db.query("UPDATE users SET role='author' WHERE id=?", [userId], (err, res) => {
        if (err) return reject(err);
        resolve(res);
      });
    });

    // update request status
    return RequestModel.updateStatus(requestId, "approved");
  },

  reject: (requestId) => {
    return RequestModel.updateStatus(requestId, "rejected");
  }
};

module.exports = RequestService;
