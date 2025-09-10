import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, User, LogOut, Menu, X } from "lucide-react";
import "../../../stylesheets/header.css";

type User = {
  id: number;
  name: string;
  email: string;
  role: string;
  token?: string;
};

type HeaderProps = {
  user: User | null;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
};

export default function Header({ user, setUser }: HeaderProps) {
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false); // <-- toggle menu
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/?q=${encodeURIComponent(search.trim())}`);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearch(value);
    if (value.trim()) {
      navigate(`/?q=${encodeURIComponent(value.trim())}`);
    } else {
      navigate("/");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    navigate("/");
  };

  const handleAccountClick = () => {
    if (user?.role === "admin") {
      navigate("/admin");
    } else {
      navigate("/profile");
    }
  };

  return (
    <header className="header">
      {/* Top bar */}
      <div className="header-top">
        <h1 onClick={() => navigate("/")} className="header-logo">
          MyNews
        </h1>

        {/* Search */}
        <form onSubmit={handleSearch} className="header-search">
          <input
            type="text"
            placeholder="Tìm kiếm..."
            value={search}
            onChange={handleInputChange}
            className="header-input"
          />
          <button type="submit" className="header-search-btn">
            <Search size={18} />
          </button>
        </form>

        {/* User section + Mobile Menu Toggle */}
        <div className="header-user">
          {!user ? (
            <>
              <button
                onClick={() => navigate("/login")}
                className="header-auth-btn"
              >
                Đăng nhập
              </button>
              <button
                onClick={() => navigate("/register")}
                className="header-auth-btn"
              >
                Đăng ký
              </button>
            </>
          ) : (
            <>
              <button
                onClick={handleAccountClick}
                className="header-account-btn"
              >
                <User size={28} />
              </button>
              <button onClick={handleLogout} className="header-logout-btn">
                <LogOut size={28} />
              </button>
            </>
          )}

          {/* Hamburger nút mobile */}
          <button
            className="header-menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </div>

      {/* Menu chuyên mục */}
      <nav className={`header-menu ${menuOpen ? "open" : ""}`}>
        {[
          "Trang chủ",
          "Kinh tế",
          "Văn hoá",
          "Chính trị",
          "Xã hội",
          "Giáo dục",
          "Thể thao",
          "Đời sống",
          "Giải trí",
        ].map((item) => (
          <button
            key={item}
            className="header-menu-item"
            onClick={() =>
              navigate(item === "Trang chủ" ? "/" : `/?category=${item}`)
            }
          >
            {item}
          </button>
        ))}
      </nav>
    </header>
  );
}
