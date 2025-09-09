import { useState, useEffect } from "react";

interface User {
  id: number;
  name: string;
  fullname: string;
  gender: string;
  phone: string;
  address: string;
  email: string;
  role: string;
  created_at: string;
}

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  useEffect(() => {
    fetch("http://localhost:3000/users/fetchUsers", {
      headers: {
        Authorization: "Bearer " + localStorage.getItem("token"),
      },
    })
      .then((res) => res.json())
      .then((data) => setUsers(data))
      .catch((err) => console.error("Lỗi khi fetch users:", err));
  }, []);

  // xóa user
  const handleDelete = (id: number) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa user này?")) return;

    fetch(`http://localhost:3000/users/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: "Bearer " + localStorage.getItem("token"),
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Xóa thất bại");
        setUsers(users.filter((u) => u.id !== id));
      })
      .catch((err) => console.error("Lỗi khi xóa:", err));
  };

  // lưu user sau khi sửa
  const handleSave = () => {
    if (!editingUser) return;

    fetch(`http://localhost:3000/users/${editingUser.id}/role`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + localStorage.getItem("token"),
      },
      body: JSON.stringify({ role: editingUser.role }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Sửa thất bại");
        setUsers(users.map((u) => (u.id === editingUser.id ? editingUser : u)));
        setEditingUser(null);
      })
      .catch((err) => console.error("Lỗi khi sửa:", err));
  };

  return (
    <div className="bg-white p-5 rounded-lg shadow-md w-full mx-auto">
      <h1 className="text-2xl font-bold mb-4">
        Quản lý User
      </h1>
      <p className="text-gray-500 mb-4">
        Đây là trang quản lý user. Bạn có thể sửa vai trò, xóa hoặc xem danh sách user ở đây.
      </p>

      {/* Bảng danh sách user */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse mt-5">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-2.5 border border-gray-300 text-left font-bold">ID</th>
              <th className="p-2.5 border border-gray-300 text-left font-bold">Tên đăng nhập</th>
              <th className="p-2.5 border border-gray-300 text-left font-bold">Họ tên</th>
              <th className="p-2.5 border border-gray-300 text-left font-bold">Giới tính</th>
              <th className="p-2.5 border border-gray-300 text-left font-bold">SĐT</th>
              <th className="p-2.5 border border-gray-300 text-left font-bold">Địa chỉ</th>
              <th className="p-2.5 border border-gray-300 text-left font-bold">Email</th>
              <th className="p-2.5 border border-gray-300 text-left font-bold">Role</th>
              <th className="p-2.5 border border-gray-300 text-left font-bold">Ngày tạo</th>
              <th className="p-2.5 border border-gray-300 text-left font-bold">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {users.length > 0 ? (
              users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="p-2.5 border border-gray-300">{user.id}</td>
                  <td className="p-2.5 border border-gray-300">{user.name}</td>
                  <td className="p-2.5 border border-gray-300">{user.fullname}</td>
                  <td className="p-2.5 border border-gray-300">{user.gender}</td>
                  <td className="p-2.5 border border-gray-300">{user.phone}</td>
                  <td className="p-2.5 border border-gray-300">{user.address}</td>
                  <td className="p-2.5 border border-gray-300">{user.email}</td>
                  <td className="p-2.5 border border-gray-300">{user.role}</td>
                  <td className="p-2.5 border border-gray-300">
                    {new Date(user.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-2.5 border border-gray-300">
                    <button 
                      onClick={() => setEditingUser(user)}
                      className="bg-blue-500 text-white px-2 py-1 rounded mr-2 hover:bg-blue-600"
                    >
                      Sửa
                    </button>
                    <button 
                      onClick={() => handleDelete(user.id)}
                      className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600"
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="p-2.5 border border-gray-300 text-center" colSpan={10}>
                  Không có dữ liệu user
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {editingUser && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white p-5 rounded-lg w-full max-w-md shadow-lg">
            <h2 className="text-xl font-semibold mb-4">Sửa User</h2>
            <div className="mb-4">
              <label className="block mb-2 font-medium">Vai trò:</label>
              <select
                value={editingUser.role}
                onChange={(e) =>
                  setEditingUser({ ...editingUser, role: e.target.value })
                }
                className="w-full p-2 border border-gray-300 rounded"
              >
                <option value="reader">Reader</option>
                <option value="author">Author</option>
              </select>
            </div>
            <div className="flex justify-end space-x-2">
              <button 
                onClick={handleSave}
                className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
              >
                Lưu
              </button>
              <button 
                onClick={() => setEditingUser(null)}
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