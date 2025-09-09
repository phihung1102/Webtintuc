import { useState, useEffect } from "react";

interface Category {
  id: number;
  name: string;
  slug: string;
}

export default function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [newCategory, setNewCategory] = useState({ name: "" });

  // Fetch danh mục khi load
  useEffect(() => {
    fetch("http://localhost:3000/categories/fetchCate", {
      headers: {
        Authorization: "Bearer " + localStorage.getItem("token"),
      },
    })
      .then((res) => res.json())
      .then((data) => setCategories(data))
      .catch((err) => console.error("Lỗi khi fetch categories:", err));
  }, []);

  // Xóa category
  const handleDelete = (id: number) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa danh mục này?")) return;

    fetch(`http://localhost:3000/categories/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: "Bearer " + localStorage.getItem("token"),
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Xóa thất bại");
        setCategories(categories.filter((c) => c.id !== id));
      })
      .catch((err) => console.error("Lỗi khi xóa:", err));
  };

  // Lưu category sau khi sửa
  const handleSave = () => {
    if (!editingCategory) return;

    fetch(`http://localhost:3000/categories/${editingCategory.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + localStorage.getItem("token"),
      },
      body: JSON.stringify({ name: editingCategory.name }),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Sửa thất bại");
        return data;
      })
      .then((updated) => {
        setCategories((prev) =>
          prev.map((c) => (c.id === updated.id ? updated : c))
        );
        setEditingCategory(null);
      })
      .catch((err) => console.error("Lỗi khi sửa:", err));
  };

  // Thêm category mới
  const handleAdd = () => {
    fetch(`http://localhost:3000/categories`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + localStorage.getItem("token"),
      },
      body: JSON.stringify(newCategory),
    })
      .then((res) => res.json())
      .then((created) => {
        setCategories([...categories, created]);
        setNewCategory({ name: "" });
      })
      .catch((err) => console.error("Lỗi khi thêm:", err));
  };

  return (
    <div className="bg-white p-5 rounded-lg shadow-md w-full mx-auto">

      <h1 className="text-2xl font-bold mb-4">
        Quản lý Danh mục
      </h1>
      <p className="text-gray-500 mb-4">
        Bạn có thể thêm, sửa, xóa hoặc xem danh sách danh mục ở đây.
      </p>

      {/* Form thêm danh mục */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleAdd();
        }}
        className="flex flex-col gap-2 max-w-xs"
      >
        <input
          type="text"
          placeholder="Tên category"
          value={newCategory.name}
          onChange={(e) =>
            setNewCategory({ ...newCategory, name: e.target.value })
          }
          className="p-2 border border-gray-300 rounded"
        />
        <button
          type="submit"
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Thêm
        </button>
      </form>

      {/* Bảng danh mục */}
      <div className="overflow-x-auto mt-5">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-2.5 border border-gray-300 text-left font-bold">
                ID
              </th>
              <th className="p-2.5 border border-gray-300 text-left font-bold">
                Tên danh mục
              </th>
              <th className="p-2.5 border border-gray-300 text-left font-bold">
                Slug
              </th>
              <th className="p-2.5 border border-gray-300 text-left font-bold">
                Hành động
              </th>
            </tr>
          </thead>
          <tbody>
            {categories.length > 0 ? (
              categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-gray-50">
                  <td className="p-2.5 border border-gray-300">{cat.id}</td>
                  <td className="p-2.5 border border-gray-300">{cat.name}</td>
                  <td className="p-2.5 border border-gray-300">{cat.slug}</td>
                  <td className="p-2.5 border border-gray-300">
                    <button
                      onClick={() => setEditingCategory(cat)}
                      className="bg-blue-500 text-white px-2 py-1 rounded mr-2 hover:bg-blue-600"
                    >
                      Sửa
                    </button>
                    <button
                      onClick={() => handleDelete(cat.id)}
                      className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600"
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  className="p-2.5 border border-gray-300 text-center"
                  colSpan={4}
                >
                  Không có dữ liệu danh mục
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Popup sửa danh mục */}
      {editingCategory && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-5 rounded-lg w-full max-w-md shadow-lg">
            <h2 className="text-xl font-semibold mb-4">Sửa Danh mục</h2>
            <input
              type="text"
              value={editingCategory.name}
              onChange={(e) =>
                setEditingCategory({
                  ...editingCategory,
                  name: e.target.value,
                })
              }
              className="w-full p-2 border border-gray-300 rounded mb-4"
            />
            <div className="flex justify-end space-x-2">
              <button
                onClick={handleSave}
                className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
              >
                Lưu
              </button>
              <button
                onClick={() => setEditingCategory(null)}
                className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
              >
                Hủy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
