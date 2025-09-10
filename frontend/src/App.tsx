// src/App.tsx
import { useEffect, useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

import AOS from "aos";
import "aos/dist/aos.css";

import Login from "./component/pages/login";
import Register from "./component/pages/register";
import Home from "./component/pages/home";
import Profile from "./component/pages/profile";
import AdminDashboard from "./component/admin/dashboard";
import AdminUsers from "./component/admin/user";
import AdminArticles from "./component/admin/article";
import AdminComments from "./component/admin/comment";
import AdminCategories from "./component/admin/category";
import ArticleDetail from "./component/pages/detail";
import ArticleDetailAd from "./component/admin/detailAd";
import EditArticle from "./component/pages/editArticle";
import Layout from "./component/pages/layout";
import AdminLayout from "./component/admin/layout";

type User = {
  id: number;
  name: string;
  email: string;
  role: string;
  token?: string;
} | null;

function ScrollAOSRefresher() {
  // useLocation hook để theo dõi route thay đổi
  const { pathname } = useLocation();
  useEffect(() => {
    // refresh AOS sau khi route thay đổi (delay nhỏ để DOM kịp render)
    setTimeout(() => {
      AOS.refresh();
    }, 50);
  }, [pathname]);

  return null;
}

function App() {
  const [user, setUser] = useState<User>(null);

  useEffect(() => {
    // Init AOS 1 lần
    AOS.init({
      duration: 800,
      delay: 100,
      once: true,
    });
  }, []);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const storedToken = localStorage.getItem("token");

    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser({ ...parsedUser, token: storedToken ?? undefined });
      } catch (err) {
        console.error("Lỗi parse user:", err);
      }
    }
  }, []);

  return (
    <Router>
      <ScrollAOSRefresher />

      <Routes>
        <Route element={<Layout user={user} setUser={setUser} />}>
          <Route path="/" element={<Home />} />
          <Route path="/profile" element={<Profile />} />
          <Route
            path="/login"
            element={
              user ? <Navigate to="/" replace /> : <Login onLogin={setUser} />
            }
          />
          <Route
            path="/register"
            element={user ? <Navigate to="/" replace /> : <Register />}
          />
          <Route path="/articles/:slug" element={<ArticleDetail />} />
          <Route path="/editarticle/:slug" element={<EditArticle />} />
        </Route>

        <Route
          path="/admin/*"
          element={
            user && user.role === "admin" ? (
              <AdminLayout />
            ) : (
              <Navigate to="/" replace />
            )
          }
        >
          <Route index element={<AdminDashboard user={user} />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="article" element={<AdminArticles />} />
          <Route path="comments" element={<AdminComments />} />
          <Route path="articles/:slug" element={<ArticleDetailAd />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
