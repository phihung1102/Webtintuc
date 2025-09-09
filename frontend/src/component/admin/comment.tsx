import { useEffect, useState } from "react";
import axios from "axios";

interface Comment {
  id: number;
  content: string;
  author: string;
  email: string;
  article_title: string;
  created_at: string;
  category_name?: string; // nếu muốn hiển thị category
}

export default function AdminComments() {
  const [comments, setComments] = useState<Comment[]>([]);
  const [search, setSearch] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const token = localStorage.getItem("token");

  // Lấy toàn bộ comment
  const fetchComments = async (): Promise<void> => {
    setLoading(true);
    try {
      const res = await axios.get<Comment[]>("http://localhost:3000/comments/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setComments(res.data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  // Tìm kiếm comment
  const searchComments = async (keyword: string): Promise<void> => {
    if (!keyword.trim()) return fetchComments();

    try {
      setLoading(true);
      const res = await axios.get<Comment[]>(
        `http://localhost:3000/comments/search?q=${encodeURIComponent(keyword)}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setComments(res.data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  // Khi search thay đổi -> gọi API (debounce 300ms)
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      searchComments(search);
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [search]);

  // Load lần đầu
  useEffect(() => {
    fetchComments();
  }, []);

  // Xoá comment
  const handleDelete = async (id: number): Promise<void> => {
    if (!window.confirm("Bạn có chắc muốn xoá comment này?")) return;
    try {
      await axios.delete(`http://localhost:3000/comments/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setComments((prev) => prev.filter((c) => c.id !== id));
    } catch (err: any) {
      alert(err.response?.data?.error || "Lỗi khi xoá");
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md w-[1100px] mx-auto">
      <h1 className="text-2xl font-semibold text-gray-800 mb-2">
        Quản lý Comment
      </h1>
      <p className="text-gray-500 mb-4">Xem, tìm kiếm và xoá comment tại đây.</p>

      {/* Ô tìm kiếm */}
      <div className="flex items-center gap-3 mb-5">
        <input
          type="text"
          placeholder="Tìm theo tên user, email, bài viết hoặc category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 px-4 py-2 border rounded-md focus:ring focus:ring-blue-200 focus:outline-none"
        />
      </div>

      {/* Bảng comment */}
      {loading ? (
        <p className="text-gray-500">Đang tải...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full border border-gray-200 text-sm">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="border p-2 text-left">ID</th>
                <th className="border p-2 text-left">Nội dung</th>
                <th className="border p-2 text-left">Người viết</th>
                <th className="border p-2 text-left">Email</th>
                <th className="border p-2 text-left">Bài viết</th>
                <th className="border p-2 text-left">Thời gian</th>
                <th className="border p-2 text-left">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {comments.length > 0 ? (
                comments.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50">
                    <td className="border p-2">{c.id}</td>
                    <td className="border p-2">{c.content}</td>
                    <td className="border p-2">{c.author}</td>
                    <td className="border p-2">{c.email}</td>
                    <td className="border p-2">{c.article_title}</td>
                    <td className="border p-2">
                      {new Date(c.created_at).toLocaleString()}
                    </td>
                    <td className="border p-2">
                      <button
                        onClick={() => handleDelete(c.id)}
                        className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition"
                      >
                        Xoá
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={8}
                    className="text-center text-gray-500 py-3 border"
                  >
                    Không có comment nào
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
