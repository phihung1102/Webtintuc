import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

interface Article {
  id: number;
  title: string;
  slug: string;
  content: string;
  author: string;
  category: string;
  category_id: number;
  image_url?: string;
  user_id: number;
  status: "pending" | "approved" | "rejected";
}

export default function AdminArticles() {
  const token = localStorage.getItem("token");
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    content: "",
    category_id: "",
    user_id: "",
    image: null as File | null,
  });

  // Load dữ liệu
  useEffect(() => {
    fetchArticles();
    fetchCategories();
    fetchUsers();
  }, []);

  const fetchArticles = async () => {
    setLoading(true);
    const res = await fetch("http://localhost:3000/articles/admin/articles", {
      headers: { Authorization: `Bearer ${token}` },
    });
    setArticles(await res.json());
    setLoading(false);
  };

  const fetchCategories = async () => {
    const res = await fetch("http://localhost:3000/articles/categories", {
      headers: { Authorization: `Bearer ${token}` },
    });
    setCategories(await res.json());
  };

  const fetchUsers = async () => {
    const res = await fetch("http://localhost:3000/users/fetchUsers", {
      headers: { Authorization: `Bearer ${token}` },
    });
    setUsers(await res.json());
  };

  // Khi submit form (chỉ thêm mới)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("title", form.title);
    formData.append("content", form.content);
    formData.append("category_id", form.category_id);
    formData.append("user_id", form.user_id);
    if (form.image) formData.append("images", form.image);

    const res = await fetch("http://localhost:3000/articles/admin/articles", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    const data = await res.json();
    setMessage(data.error || data.message);
    setForm({ title: "", content: "", category_id: "", user_id: "", image: null });
    fetchArticles();
  };

  // Xóa bài viết
  const handleDelete = async (id: number) => {
    if (!window.confirm("Bạn có chắc muốn xóa?")) return;
    const res = await fetch(`http://localhost:3000/articles/admin/articles/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    setMessage(data.error || data.message);
    fetchArticles();
  };

  // Xử lý chọn ảnh
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setForm((prev) => ({ ...prev, image: e.target.files![0] }));
    }
  };

  const handleView = (slug: string) => {
    navigate(`/admin/articles/${slug}`);
  };

  const handleApprove = async (id: number) => {
    const res = await fetch(`http://localhost:3000/articles/admin/articles/${id}/approve`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    setMessage(data.error || data.message);
    fetchArticles();
  };

  const handleReject = async (id: number) => {
    const res = await fetch(`http://localhost:3000/articles/admin/articles/${id}/reject`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    setMessage(data.error || data.message);
    fetchArticles();
  };


  return (
    <div className="bg-white p-5 rounded-lg shadow-md w-full mx-auto">
      <h1 className="text-2xl font-bold mb-4">Quản lý Bài viết (Admin)</h1>
      <p className="text-gray-500 mb-4">
        Bạn có thể thêm, xóa hoặc xem danh sách bài viết ở đây.
      </p>

      {/* Form thêm mới */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="space-y-3">
          <input
            type="text"
            placeholder="Tiêu đề"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full border p-2 rounded"
          />
          <select
            value={form.category_id}
            onChange={(e) => setForm({ ...form, category_id: e.target.value })}
            className="w-full border p-2 rounded"
          >
            <option value="">-- Chọn thể loại --</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <div>
            <input type="file" accept="image/*" onChange={handleImageChange} />
          </div>
        </div>

        <div className="flex flex-col">
          <textarea
            placeholder="Nội dung"
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            className="flex-1 border p-2 rounded h-64"
          />
        </div>

        <div className="col-span-2">
          <button className="px-4 py-2 bg-blue-600 text-white rounded">Thêm mới</button>
        </div>
      </form>

      {/* Bảng danh sách */}
      {loading ? (
        <p>Đang tải...</p>
      ) : (
        <table className="w-full border">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2">ID</th>
              <th className="border p-2">Tiêu đề</th>
              <th className="border p-2">Tác giả</th>
              <th className="border p-2">Thể loại</th>
              <th className="border p-2">Ảnh</th>
              <th className="border p-2">Trạng thái</th>
              <th className="border p-2">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {articles.map((a) => (
              <tr key={a.id}>
                <td className="border p-2">{a.id}</td>
                <td className="border p-2">{a.title}</td>
                <td className="border p-2">{a.author}</td>
                <td className="border p-2">{a.category}</td>
                <td className="border p-2">
                  {a.image_url && (
                    <img
                      src={`http://localhost:3000/${a.image_url}`}
                      alt={a.title}
                      className="w-20 h-20 object-cover"
                    />
                  )}
                </td>
                <td className="border p-2">
                  {a.status === "approved" && <span className="text-green-600">Đã duyệt</span>}
                  {a.status === "pending" && <span className="text-yellow-600">Chờ duyệt</span>}
                  {a.status === "rejected" && <span className="text-red-600">Từ chối</span>}
                </td>
                <td className="border p-2">
                  <div className="flex flex-wrap gap-2">
                    {a.status === "pending" && (
                      <>
                        <button
                          onClick={() => handleApprove(a.id)}
                          className="px-2 py-1 text-sm bg-green-600 text-white rounded"
                        >
                          Duyệt
                        </button>
                        <button
                          onClick={() => handleReject(a.id)}
                          className="px-2 py-1 text-sm bg-yellow-600 text-white rounded"
                        >
                          Từ chối
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => handleDelete(a.id)}
                      className="px-2 py-1 text-sm bg-red-600 text-white rounded"
                    >
                      Xóa
                    </button>
                    <button
                      onClick={() => handleView(a.slug)}
                      className="px-2 py-1 text-sm bg-blue-500 text-white rounded"
                    >
                      Xem
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {message && <p className="mt-4 text-center text-green-600">{message}</p>}
    </div>
  );
}
