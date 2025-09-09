const requestService = require("./service.js");
const db = require("../../db.js");

exports.createRequest = async (req, res) => {
  try {
    const userId = req.user.id;

    // Lấy thông tin user
    const user = await new Promise((resolve, reject) => {
      db.query(
        "SELECT fullname, gender, phone, address FROM users WHERE id=?",
        [userId],
        (err, results) => {
          if (err) return reject(err);
          resolve(results[0]);
        }
      );
    });

    if (!user) {
      return res.status(404).json({ err: "Không tìm thấy người dùng." });
    }

    const { fullname, gender, phone, address } = user;

    if (!fullname || !gender || !phone || !address) {
      return res.status(400).json({
        err: "Vui lòng cập nhật đầy đủ thông tin cá nhân trước khi gửi yêu cầu."
      });
    }

    // Tạo request
    await requestService.create(userId, req.body.type, req.body.message);

    res.json({ message: "Gửi yêu cầu thành công" });
  } catch (err) {
    console.error("createRequest error:", err);
    res.status(500).json({ error: err.message || "Lỗi server" });
  }
};

exports.getRequests = async (req, res) => {
  try {
    const requests = await requestService.findAll();
    res.json(requests);
  } catch (err) {
    console.error("getRequests error:", err);
    res.status(500).json({ error: err.message });
  }
};

exports.approveRequest = async (req, res) => {
  try {
    await requestService.approve(req.params.id);
    res.json({ message: "Đã duyệt yêu cầu và cập nhật role thành author" });
  } catch (err) {
    console.error("approveRequest error:", err);
    res.status(500).json({ error: err.message });
  }
};

exports.rejectRequest = async (req, res) => {
  try {
    await requestService.reject(req.params.id);
    res.json({ message: "Request đã bị từ chối" });
  } catch (err) {
    console.error("rejectRequest error:", err);
    res.status(500).json({ error: err.message });
  }
};
