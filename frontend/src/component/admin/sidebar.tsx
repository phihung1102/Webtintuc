import { Link, useNavigate } from "react-router-dom";

export default function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="w-64 bg-slate-800 text-white p-5 flex flex-col">
      <h2 className="mb-5 text-xl font-semibold">Admin</h2>

      {/* Nhóm quản lý */}
      <nav className="flex flex-col gap-2.5">
        <Link to="/admin" className="text-white no-underline hover:bg-slate-700 p-2 rounded">
          Dashboard
        </Link>
        <Link to="/admin/users" className="text-white no-underline hover:bg-slate-700 p-2 rounded">
          Quản lý User
        </Link>
        <Link to="/admin/categories" className="text-white no-underline hover:bg-slate-700 p-2 rounded">
          Quản lý Danh mục
        </Link>
        <Link to="/admin/article" className="text-white no-underline hover:bg-slate-700 p-2 rounded">
          Quản lý Bài viết
        </Link>
        <Link to="/admin/comments" className="text-white no-underline hover:bg-slate-700 p-2 rounded">
          Quản lý Comment
        </Link>
      </nav>

      {/* Gạch ngang */}
      <hr className="border-slate-600 my-4" />

      {/* Nút Trang chủ + Đăng xuất */}
      <div className="flex flex-col gap-2.5">
        <Link to="/" className="text-white no-underline hover:bg-slate-700 p-2 rounded">
          Trang chủ
        </Link>
        <button
          onClick={handleLogout}
          className="text-white text-left hover:bg-red-600 p-2 rounded transition w-full bg-transparent"
        >
          Đăng xuất
        </button>
      </div>
    </div>
  );
}
