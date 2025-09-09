import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

export default function EditArticle() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const [form, setForm] = useState({
    title: "",
    content: "",
    category_id: "",
    image: null as File | null,
    oldImageUrl: ""
  });
  const [categories, setCategories] = useState<any[]>([]);
  const [message, setMessage] = useState("");

  // Lấy bài viết theo id
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Lấy dữ liệu
        const res = await fetch(`http://localhost:3000/articles/slug/${slug}`, {
        headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.error) setMessage(data.error);
        else setForm({
          title: data.title,
          content: data.content,
          category_id: data.category_id,
          image: null,
          oldImageUrl: data.image_url 
            ? `http://localhost:3000/${data.image_url}` 
            : ""
        });
      } catch {
        setMessage("Lỗi kết nối server");
      }
    };

    const fetchCategories = async () => {
      const res = await fetch("http://localhost:3000/articles/categories", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCategories(await res.json());
    };

    fetchData();
    fetchCategories();
  }, [slug, token]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setForm(prev => ({ ...prev, image: e.target.files![0] }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    const formData = new FormData();
    formData.append("title", form.title);
    formData.append("content", form.content);
    formData.append("category_id", form.category_id);
    if (form.image) formData.append("images", form.image);

    try {
      const res = await fetch(`http://localhost:3000/articles/slug/${slug}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
        });
      const data = await res.json();
      if (data.error) setMessage(data.error);
      else {
        setMessage("Cập nhật thành công");
        navigate("/profile");
      }
    } catch {
      setMessage("Lỗi kết nối server");
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white rounded">
      <h2 className="text-xl font-bold mb-4">Sửa bài viết</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input type="text" value={form.title}
          onChange={e => setForm({ ...form, title: e.target.value })}
          className="w-full p-3 border rounded" />

        <textarea value={form.content}
          onChange={e => setForm({ ...form, content: e.target.value })}
          className="w-full p-3 border rounded" rows={5} />

        <select value={form.category_id}
          onChange={e => setForm({ ...form, category_id: e.target.value })}
          className="w-full p-3 border rounded">
          <option value="">Chọn thể loại</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>

        <div className="space-y-2">
            <input type="file" accept="image/*" onChange={handleImageChange} />
            
            {/* Hiển thị ảnh cũ nếu có và chưa chọn ảnh mới */}
            {form.oldImageUrl && !form.image && (
                <div className="mt-2">
                <p className="text-sm text-gray-600">Ảnh hiện tại:</p>
                <img 
                    src={form.oldImageUrl} 
                    alt="Ảnh hiện tại" 
                    className="w-40 h-40 object-cover rounded border"
                />
                </div>
            )}
            
            {/* Hiển thị preview ảnh mới nếu có */}
            {form.image && (
                <div className="mt-2">
                <p className="text-sm text-gray-600">Ảnh mới (chưa lưu):</p>
                <img 
                    src={URL.createObjectURL(form.image)} 
                    alt="Ảnh mới" 
                    className="w-40 h-40 object-cover rounded border"
                />
                </div>
            )}
        </div>

        <div className="flex gap-3">
          <button type="submit" className="px-4 py-2 bg-blue-500 text-white rounded">Lưu</button>
          <button type="button" onClick={() => navigate("/profile")} className="px-4 py-2 bg-gray-300 rounded">Hủy</button>
        </div>
      </form>
      {message && <p className="mt-3 text-center text-red-500">{message}</p>}
    </div>
  );
}
