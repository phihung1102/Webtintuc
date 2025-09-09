import { useState, useEffect } from "react";

type Request = {
  id: number;
  user_id: number;
  type: string;
  status: string;
  message: string;
  created_at: string;
  name: string;
  email: string;
  fullname: string;
  gender: string;
  phone: string;
  address: string;
};

type Article = {
  id: number;
  title: string;
  slug: string;
  content: string;
  image_url?: string;
  status: string;
  author: string;
};

export default function AdminDashboard({ user }: { user: any }) {
  const [requests, setRequests] = useState<Request[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
  const [articles, setArticles] = useState<Article[]>([]);
  const [expandedArticleId, setExpandedArticleId] = useState<number | null>(null);

  // 🔹 Lấy danh sách request pending ban đầu
  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const res = await fetch("http://localhost:3000/requests", {
          headers: { Authorization: `Bearer ${user.token}` },
        });
        if (!res.ok) {
          console.error("Fetch failed:", await res.text());
          return;
        }
        const data = await res.json();
        setRequests(data.filter((r: Request) => r.status === "pending"));
      } catch (err) {
        console.error("fetchRequests error:", err);
      }
    };
    fetchRequests();
  }, [user.token]);

  // 🔹 Lấy danh sách bài viết pending ban đầu
  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const res = await fetch("http://localhost:3000/articles/admin/articles", {
          headers: { Authorization: `Bearer ${user.token}` },
        });
        if (!res.ok) {
          console.error("Fetch failed:", await res.text());
          return;
        }
        const data = await res.json();
        setArticles(data.filter((a: Article) => a.status === "pending"));
      } catch (err) {
        console.error("fetchArticles error:", err);
      }
    };
    fetchArticles();
  }, [user.token]);

  // 🔹 Kết nối WebSocket để nhận realtime update
  useEffect(() => {
    const ws = new WebSocket("ws://localhost:3000/ws");

    ws.onopen = () => {
      console.log("✅ WebSocket connected");
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log("📩 Realtime update:", data);
        // Nếu có request mới
        if (data.type === "request:new") {
          setRequests((prev) => [...prev, data.payload]);
        }

        // Nếu có request cập nhật (đã duyệt/từ chối)
        if (data.type === "request:update") {
          setRequests((prev) => prev.filter((r) => r.id !== data.payload.id));
        }

        // Nếu có article mới
        if (data.type === "article:new") {
          setArticles((prev) => [...prev, data.payload]);
        }

        // Nếu có article cập nhật (đã duyệt/từ chối)
        if (data.type === "article:update") {
          setArticles((prev) => prev.filter((a) => a.id !== data.payload.id));
        }
      } catch (err) {
        console.error("WS message error:", err);
      }
    };

    ws.onclose = () => {
      console.log("❌ WebSocket disconnected");
    };

    return () => ws.close();
  }, []);

  // Xử lý duyệt/từ chối Request
  const handleApproveRequest = async (req: Request) => {
    await fetch(`http://localhost:3000/requests/${req.id}/approve`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${user.token}` },
    });
    setRequests((prev) => prev.filter((r) => r.id !== req.id));
    setSelectedRequest(null);
  };

  const handleRejectRequest = async (req: Request) => {
    await fetch(`http://localhost:3000/requests/${req.id}/reject`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${user.token}` },
    });
    setRequests((prev) => prev.filter((r) => r.id !== req.id));
    setSelectedRequest(null);
  };

  // Xử lý duyệt/từ chối Article
  const handleApproveArticle = async (article: Article) => {
    await fetch(`http://localhost:3000/articles/admin/articles/${article.id}/approve`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${user.token}` },
    });
    setArticles((prev) => prev.filter((a) => a.id !== article.id));
    setExpandedArticleId(null);
  };

  const handleRejectArticle = async (article: Article) => {
    await fetch(`http://localhost:3000/articles/admin/articles/${article.id}/reject`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${user.token}` },
    });
    setArticles((prev) => prev.filter((a) => a.id !== article.id));
    setExpandedArticleId(null);
  };

  const genderMap: Record<string, string> = {
    male: "Nam",
    female: "Nữ",
    other: "Khác",
  };

  return (
    <div className="bg-white p-5 rounded-lg shadow-md w-full mx-auto space-y-10">
      <h1 className="text-2xl font-bold mb-4">Trang Quản lý Admin</h1>
      <p className="text-gray-500">Xin chào, {user.name}</p>

      {/* ================= YÊU CẦU VIẾT BÁO ================= */}
      <div>
        <h2 className="text-lg font-semibold mt-5">✍️ Yêu cầu viết báo mới</h2>
        <div className="space-y-3">
          {requests.length === 0 && (
            <p className="text-gray-400">Không có yêu cầu mới</p>
          )}
          {requests.map((req) => (
            <div
              key={req.id}
              onClick={() => setSelectedRequest(req)}
              className="p-4 border-2 border-green-800 bg-green-100 rounded cursor-pointer hover:bg-green-200 transition"
            >
              <p className="font-medium text-green-900">{req.name}</p>
              <p className="text-green-800 truncate">{req.message}</p>
            </div>
          ))}
        </div>

        {selectedRequest && (
          <div className="mt-5 p-5 border rounded bg-gray-50 space-y-3 shadow max-w-xl">
            <h3 className="text-xl font-semibold">Chi tiết yêu cầu</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <p><strong>Tên đăng nhập:</strong> {selectedRequest.name}</p>
              <p><strong>Họ và tên:</strong> {selectedRequest.fullname}</p>
              <p><strong>Giới tính:</strong> {genderMap[selectedRequest.gender]}</p>
              <p><strong>Số điện thoại:</strong> {selectedRequest.phone}</p>
              <p><strong>Địa chỉ:</strong> {selectedRequest.address}</p>
              <p><strong>Email:</strong> {selectedRequest.email}</p>
              <p className="col-span-full">
                <strong>Nội dung yêu cầu:</strong> {selectedRequest.message}
              </p>
            </div>

            <div className="flex space-x-3 mt-3">
              <button
                onClick={() => handleApproveRequest(selectedRequest)}
                className="px-4 py-2 rounded bg-green-500 text-white hover:opacity-90"
              >
                Đồng ý
              </button>
              <button
                onClick={() => handleRejectRequest(selectedRequest)}
                className="px-4 py-2 rounded bg-red-500 text-white hover:opacity-90"
              >
                Từ chối
              </button>
              <button
                onClick={() => setSelectedRequest(null)}
                className="px-4 py-2 rounded bg-gray-300"
              >
                Đóng
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ================= BÀI VIẾT CHỜ DUYỆT ================= */}
      <div>
        <h2 className="text-lg font-semibold mt-5">📌 Bài viết đợi duyệt</h2>
        <div className="space-y-3">
          {articles.length === 0 && (
            <p className="text-gray-400">Không có bài viết nào chờ duyệt</p>
          )}
          {articles.map((article, index) => (
            <div key={article.id} className="space-y-2">
              <div
                onClick={() =>
                  setExpandedArticleId(
                    expandedArticleId === article.id ? null : article.id
                  )
                }
                className="p-4 border-2 border-blue-800 bg-blue-100 rounded cursor-pointer hover:bg-blue-200 transition"
              >
                <p className="font-medium text-blue-900">
                  Bài viết chờ duyệt #{index + 1}
                </p>
              </div>

              {expandedArticleId === article.id && (
                <div className="ml-5 mt-2 p-4 border rounded bg-gray-50 shadow max-w-2xl">
                  <h3 className="text-lg font-semibold">Chi tiết bài viết</h3>
                  <p><strong>Tiêu đề:</strong> {article.title}</p>
                  <p><strong>Trạng thái:</strong> {article.status}</p>
                  <p><strong>Người đăng:</strong> {article.author}</p>
                  {article.image_url && (
                    <img
                      src={`http://localhost:3000/${article.image_url}`}
                      alt="Ảnh bài viết"
                      className="w-full max-h-64 object-cover rounded"
                    />
                  )}
                  <p className="whitespace-pre-line mt-2">
                    <strong>Nội dung:</strong> {article.content}
                  </p>

                  <div className="flex space-x-3 mt-3">
                    <button
                      onClick={() => handleApproveArticle(article)}
                      className="px-4 py-2 rounded bg-green-500 text-white hover:opacity-90"
                    >
                      Duyệt
                    </button>
                    <button
                      onClick={() => handleRejectArticle(article)}
                      className="px-4 py-2 rounded bg-red-500 text-white hover:opacity-90"
                    >
                      Từ chối
                    </button>
                    <button
                      onClick={() => setExpandedArticleId(null)}
                      className="px-4 py-2 rounded bg-gray-300"
                    >
                      Đóng
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
