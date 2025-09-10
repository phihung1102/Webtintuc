import { Link, useNavigate } from "react-router-dom";
import "../../stylesheets/sidbar.css";
export default function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="sidebar">
      <h2 className="sidebar-title">Admin</h2>

      {/* Nhóm quản lý */}
      <nav className="sidebar-nav">
        <Link to="/admin" className="sidebar-link">
          Dashboard
        </Link>
        <Link to="/admin/users" className="sidebar-link">
          Quản lý User
        </Link>
        <Link to="/admin/categories" className="sidebar-link">
          Quản lý Danh mục
        </Link>
        <Link to="/admin/article" className="sidebar-link">
          Quản lý Bài viết
        </Link>
        <Link to="/admin/comments" className="sidebar-link">
          Quản lý Comment
        </Link>
      </nav>

      {/* Gạch ngang */}
      <hr className="sidebar-divider" />

      {/* Trang chủ + Đăng xuất */}
      <div className="sidebar-actions">
        <Link to="/" className="sidebar-link">
          Trang chủ
        </Link>
        <button onClick={handleLogout} className="sidebar-logout">
          Đăng xuất
        </button>
      </div>
    </div>
  );
}
