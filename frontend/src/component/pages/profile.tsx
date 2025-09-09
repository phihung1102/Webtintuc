import { useState, useEffect } from "react";
import type { FormEvent, ChangeEvent } from "react";
import { useNavigate } from "react-router-dom";

type User = {
  id: number;
  name: string;
  fullname: string;
  gender: string;
  phone: string;
  address: string;
  email: string;
  role: string;
  token?: string;
};

type Category = { id: number; name: string; slug: string };

type Article = {
  id: number;
  title: string;
  slug: string;
  content: string;
  user_id: number;
  category_id: number;
  author: string;
  category: string;
  image_url: string;
  status: "pending" | "approved" | "rejected";
};

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [editing, setEditing] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [addingArticle, setAddingArticle] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    name: "",
    fullname: "",
    gender: "",
    phone: "",
    address: "",
    email: "",
  });

  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [articleForm, setArticleForm] = useState({
    title: "",
    content: "",
    category_id: "",
    image: null as File | null,
  });

  // =================== Tự động ẩn message sau 5s ===================
  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => {
      setMessage("");
    }, 5000);

    return () => clearTimeout(timer);
  }, [message]);

  // =================== Lấy thông tin user và bài viết ===================
  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem("token");
      if (!token) return navigate("/login");

      try {
        const res = await fetch("http://localhost:3000/users/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.error) setMessage(data.error);
        else {
          setUser({ ...data, token });
          setForm({
            name: data.name || "",
            fullname: data.fullname || "",
            gender: data.gender || "",
            phone: data.phone || "",
            address: data.address || "",
            email: data.email || "",
          });

          if (data.role === "author") {
            fetchCategories(token);
            fetchArticles(token);
          }
        }
      } catch {
        setMessage("Lỗi kết nối server");
      }
    };
    fetchUser();
  }, [navigate]);

  const fetchCategories = async (token: string) => {
    try {
      const res = await fetch("http://localhost:3000/articles/categories", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setCategories(data);
    } catch {
      setMessage("Lỗi tải categories");
    }
  };

  const fetchArticles = async (token: string) => {
    try {
      const res = await fetch("http://localhost:3000/articles", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setArticles(data);
    } catch {
      setMessage("Lỗi tải bài viết");
    }
  };

  // =================== XỬ LÝ USER ===================
  const handleUpdateInfo = async () => {
    if (!user) return;
    try {
      const payload = {
        name: form.name,
        fullname: form.fullname,
        gender: form.gender || "Khác",
        phone: form.phone,
        address: form.address,
        email: form.email,
      };
      const res = await fetch("http://localhost:3000/users/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${user.token}` },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.error) setMessage(data.error);
      else {
        setMessage("Cập nhật thông tin thành công");
        setEditing(false);
        setUser(prev => ({ ...prev!, ...payload }));
      }
    } catch {
      setMessage("Lỗi kết nối server");
    }
  };

  const handleChangePassword = async () => {
    if (!user) return;
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setMessage("Mật khẩu mới và xác nhận không khớp");
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      setMessage("Mật khẩu mới phải có ít nhất 6 ký tự");
      return;
    }
    try {
      const res = await fetch("http://localhost:3000/users/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${user.token}` },
        body: JSON.stringify({ oldPassword: passwordForm.oldPassword, password: passwordForm.newPassword }),
      });
      const data = await res.json();
      setMessage(data.error || "Đổi mật khẩu thành công");
      if (!data.error) setChangingPassword(false);
    } catch {
      setMessage("Lỗi kết nối server");
    }
  };

  const handleDeleteAccount = async () => {
    if (!user || !window.confirm("Bạn có chắc muốn xóa tài khoản?")) return;
    try {
      const res = await fetch("http://localhost:3000/users/me", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${user.token}` },
      });
      const data = await res.json();
      if (data.error) setMessage(data.error);
      else {
        localStorage.removeItem("token");
        navigate("/login");
      }
    } catch {
      setMessage("Lỗi kết nối server");
    }
  };

  const handleSendRequest = async () => {
    if (!user) return;
    try {
      const res = await fetch("http://localhost:3000/requests/", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${user.token}` },
        body: JSON.stringify({ type: "request_author", message: "Yêu cầu viết báo" }),
      });
      const data = await res.json();
      if (data.error) setMessage(data.error);
      else {
        setMessage("Gửi yêu cầu thành công. Vui lòng chờ admin duyệt.");
      }
    } catch {
      setMessage("Lỗi kết nối server");
    }
  };

  // =================== XỬ LÝ BÀI VIẾT ===================
  const handleArticleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !user.token) return;

    if (!articleForm.title || !articleForm.content || !articleForm.category_id || !articleForm.image) {
      setMessage("Vui lòng điền đầy đủ thông tin và chọn ảnh");
      return;
    }

    const formData = new FormData();
    formData.append("title", articleForm.title);
    formData.append("content", articleForm.content);
    formData.append("category_id", articleForm.category_id);
    formData.append("images", articleForm.image);

    try {
      const res = await fetch("http://localhost:3000/articles", {
        method: "POST",
        headers: { Authorization: `Bearer ${user.token}` },
        body: formData,
      });
      const data = await res.json();
      if (data.error) setMessage(data.error);
      else {
        setMessage("Bài viết tạo thành công!");
        setAddingArticle(false);
        setArticleForm({ title: "", content: "", category_id: "", image: null });
        fetchArticles(user.token);
      }
    } catch {
      setMessage("Lỗi kết nối server");
    }
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setArticleForm(prev => ({ ...prev, image: e.target.files![0] }));
    }
  };

  const handleDeleteArticle = async (slug: string) => {
  if (!user || !window.confirm("Bạn có chắc muốn xóa bài viết này?")) return;
    try {
      const res = await fetch(`http://localhost:3000/articles/slug/${slug}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${user.token}` },
      });
      const data = await res.json();
      if (data.error) setMessage(data.error);
      else {
        setMessage("Xóa bài viết thành công");
        fetchArticles(user.token!);
      }
    } catch {
      setMessage("Lỗi kết nối server");
    }
  };

  const genderMap: Record< string, string > = {
    male: "Nam",
    female: "Nữ",
    other: "Khác"
  };


  if (!user) return <p className="text-center mt-10">Đang tải thông tin...</p>;

  return (
    <div className="min-h-screen bg-blue-100 p-6">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-2xl font-bold text-gray-900 text-center mb-6">Thông tin tài khoản</h2>

        {message && (
          <p
            className={`mt-4 text-center transition-opacity duration-500 ${
              message.includes("thành công") ? "text-green-500" : "text-red-500"
            }`}
          >
            {message}
          </p>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Bên trái: Quản lý thông tin */}
          <div className="bg-white rounded-xl p-6 space-y-6">
            {!editing && !changingPassword && !addingArticle && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <p><strong>ID:</strong> {user.id}</p>
                <p><strong>Họ và tên:</strong> {user.fullname}</p>
                <p><strong>Tên đăng nhập:</strong> {user.name}</p>
                <p><strong>Giới tính:</strong>{" "} {genderMap[user.gender]}</p>
                <p><strong>Số điện thoại:</strong> {user.phone}</p>
                <p><strong>Địa chỉ:</strong> {user.address}</p>
                <p><strong>Email:</strong> {user.email}</p>

                <div className="col-span-full flex flex-wrap gap-3 mt-4">
                  <button onClick={() => setEditing(true)} className="px-4 py-2 bg-blue-500 text-white rounded">Chỉnh sửa</button>
                  <button onClick={() => setChangingPassword(true)} className="px-4 py-2 bg-purple-500 text-white rounded">Đổi mật khẩu</button>
                  {user.role === "author" ? (
                    <button onClick={() => setAddingArticle(true)} className="px-4 py-2 bg-green-500 text-white rounded">Thêm bài viết</button>
                  ) : (
                    <button onClick={handleSendRequest} className="px-4 py-2 bg-green-500 text-white rounded">Yêu cầu viết báo</button>
                  )}
                  <button onClick={handleDeleteAccount} className="px-4 py-2 bg-red-500 text-white rounded">Xóa tài khoản</button>
                </div>
              </div>
            )}

            {editing && (
              <div className="space-y-4">
                <h3 className="text-xl font-semibold">Chỉnh sửa thông tin</h3>
                <input type="text" placeholder="Tên đăng nhập" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full p-3 border rounded" />
                <input type="text" placeholder="Họ và tên" value={form.fullname} onChange={e => setForm({ ...form, fullname: e.target.value })} className="w-full p-3 border rounded" />
                <select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })} className="w-full p-3 border rounded">
                  <option value="">Chọn giới tính</option>
                  <option value="male">Nam</option>
                  <option value="female">Nữ</option>
                  <option value="other">Khác</option>
                </select>
                <input type="text" placeholder="Số điện thoại" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="w-full p-3 border rounded" />
                <input type="text" placeholder="Địa chỉ" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} className="w-full p-3 border rounded" />
                <input type="email" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="w-full p-3 border rounded" />
                <div className="flex gap-3">
                  <button onClick={handleUpdateInfo} className="px-4 py-2 bg-blue-500 text-white rounded">Lưu</button>
                  <button onClick={() => setEditing(false)} className="px-4 py-2 bg-gray-300 rounded">Hủy</button>
                </div>
              </div>
            )}

            {changingPassword && (
              <div className="space-y-4">
                <h3 className="text-xl font-semibold">Đổi mật khẩu</h3>
                <input type="password" placeholder="Mật khẩu cũ" value={passwordForm.oldPassword} onChange={e => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })} className="w-full p-3 border rounded" />
                <input type="password" placeholder="Mật khẩu mới" value={passwordForm.newPassword} onChange={e => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} className="w-full p-3 border rounded" />
                <input type="password" placeholder="Xác nhận mật khẩu" value={passwordForm.confirmPassword} onChange={e => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })} className="w-full p-3 border rounded" />
                <div className="flex gap-3">
                  <button onClick={handleChangePassword} className="px-4 py-2 bg-purple-500 text-white rounded">Lưu</button>
                  <button onClick={() => setChangingPassword(false)} className="px-4 py-2 bg-gray-300 rounded">Hủy</button>
                </div>
              </div>
            )}

            {addingArticle && (
              <form onSubmit={handleArticleSubmit} className="space-y-4">
                <h3 className="text-xl font-semibold">Thêm bài viết mới</h3>
                <input type="text" placeholder="Tiêu đề" value={articleForm.title} onChange={e => setArticleForm({ ...articleForm, title: e.target.value })} className="w-full p-3 border rounded" />
                <textarea placeholder="Nội dung" value={articleForm.content} onChange={e => setArticleForm({ ...articleForm, content: e.target.value })} className="w-full p-3 border rounded" rows={5} />
                <select value={articleForm.category_id} onChange={e => setArticleForm({ ...articleForm, category_id: e.target.value })} className="w-full p-3 border rounded">
                  <option value="">Chọn thể loại</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <input type="file" accept="image/*" name="images" onChange={handleImageChange} className="w-full" />
                <div className="flex gap-3">
                  <button type="submit" className="px-4 py-2 bg-green-500 text-white rounded">Thêm bài viết</button>
                  <button type="button" onClick={() => setAddingArticle(false)} className="px-4 py-2 bg-gray-300 rounded">Hủy</button>
                </div>
              </form>
            )}
          </div>

          {/* Bên phải: Danh sách bài viết */}
          <div className="bg-white rounded-xl p-6">
            <h3 className="text-xl font-semibold mb-4">Bài viết của tôi</h3>
            {user.role !== "author" ? (
              <p className="text-gray-500">Bạn cần có quyền tác giả để xem và quản lý bài viết.</p>
            ) : articles.length === 0 ? (
              <p className="text-gray-500">Bạn chưa có bài viết nào.</p>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {articles.map(article => (
                  <div key={article.id} className="border rounded-lg p-4 flex">
                    {article.image_url && (
                      <img 
                        src={`http://localhost:3000/${article.image_url}`} 
                        alt={article.title} 
                        className="w-24 h-24 object-cover rounded mr-4"
                      />
                    )}
                    <div className="flex-1">
                      <h4 className="font-semibold text-lg">{article.title}</h4>
                      <p className="text-gray-600 text-sm mt-1">{article.category}</p>
                      <p className="text-sm mt-1">
                        <strong>Trạng thái:</strong>{" "}
                        {article.status === "approved" && <span className="text-green-600">Đã duyệt</span>}
                        {article.status === "pending" && <span className="text-yellow-600">Chờ duyệt</span>}
                        {article.status === "rejected" && <span className="text-red-600">Bị từ chối</span>}
                      </p>
                      <div className="mt-3 flex gap-2">
                        <button 
                          onClick={() => navigate(`/articles/${article.slug}`)} // Sử dụng slug thay vì id
                          className="px-3 py-1 bg-blue-500 text-white text-sm rounded"
                        >
                          Xem
                        </button>
                        <button 
                          onClick={() => navigate(`/editarticle/${article.slug}`)}
                          className="px-3 py-1 bg-yellow-500 text-white text-sm rounded"
                        >
                          Sửa
                        </button>
                        <button 
                          onClick={() => handleDeleteArticle(article.slug)}
                          className="px-3 py-1 bg-red-500 text-white text-sm rounded"
                        >
                          Xóa
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}