import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, User, LogOut } from "lucide-react";

type User = { id: number; name: string; email: string; role: string; token?: string };

type HeaderProps = {
  user: User | null;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
};

// Header.tsx
export default function Header({ user, setUser }: HeaderProps) {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  // Search
const handleSearch = (e: React.FormEvent) => {
  e.preventDefault();
  if (search.trim()) {
    navigate(`/?q=${encodeURIComponent(search.trim())}`);
  }
};

// Header.tsx
const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const value = e.target.value;
  setSearch(value);

  if (value.trim()) {
    navigate(`/?q=${encodeURIComponent(value.trim())}`);
  } else {
    navigate("/"); // khi xoá hết chữ -> về trang chủ
  }
};

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    navigate("/"); // quay về home sau khi logout
  };

  const handleAccountClick = () => {
    if (user?.role === "admin") {
      navigate("/admin");
    } else {
      navigate("/profile");
    }
  };

  return (
    <header className="w-full bg-white shadow-md">
      {/* Top bar */}
      <div className="w-full flex items-center justify-between px-8 py-3">
        {/* Logo */}
        <h1
          onClick={() => navigate("/")}
          className="text-blue-600 text-2xl font-bold cursor-pointer"
        >
          MyNews
        </h1>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex items-center w-1/2">
          <input
            type="text"
            placeholder="Tìm kiếm..."
            value={search}
            onChange={handleInputChange}
            className="flex-1 border border-blue-400 rounded-l px-3 py-2 focus:outline-none"
          />
          <button
            type="submit"
            className="bg-blue-500 text-white px-3 py-2 rounded-r hover:bg-blue-600"
          >
            <Search size={18} />
          </button>
        </form>

        {/* User section */}
        <div className="flex items-center gap-4">
          {!user ? (
            <>
              <button
                onClick={() => navigate("/login")}
                className="text-blue-600 hover:text-blue-800 font-medium"
              >
                Đăng nhập
              </button>
              <button
                onClick={() => navigate("/register")}
                className="text-blue-600 hover:text-blue-800 font-medium"
              >
                Đăng ký
              </button>
            </>
          ) : (
            <>
              <button
                onClick={handleAccountClick}
                className="text-blue-600 hover:text-blue-800"
              >
                <User size={28} />
              </button>
              <button
                onClick={handleLogout}
                className="text-red-500 hover:text-red-700"
              >
                <LogOut size={28} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Menu chuyên mục */}
      <nav className="w-full bg-blue-500 text-white flex justify-center gap-10 py-2 font-medium">
        <button className="hover:underline" onClick={() => navigate("/")}>
          Trang chủ
        </button>
        <button className="hover:underline" onClick={() => navigate("/?category=Kinh tế")}>
          Kinh tế
        </button>
        <button className="hover:underline" onClick={() => navigate("/?category=Văn hoá")}>
          Văn hóa
        </button>
        <button className="hover:underline" onClick={() => navigate("/?category=Chính trị")}>
          Chính trị
        </button>
        <button className="hover:underline" onClick={() => navigate("/?category=Xã hội")}>
          Xã hội
        </button>
        <button className="hover:underline" onClick={() => navigate("/?category=Giáo dục")}>
          Giáo dục
        </button>
        <button className="hover:underline" onClick={() => navigate("/?category=Thể thao")}>
          Thể thao
        </button>
        <button className="hover:underline" onClick={() => navigate("/?category=Đời sống")}>
          Đời sống
        </button>
        <button className="hover:underline" onClick={() => navigate("/?category=Giải trí")}>
          Giải trí
        </button>
      </nav>
    </header>
  );
}
