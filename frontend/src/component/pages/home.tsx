import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

type Article = {
  id: number;
  title: string;
  slug: string;
  image_url: string;
  category: string;
};

export default function Home() {
  const [articles, setArticles] = useState<Article[]>([]);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
  const params = new URLSearchParams(location.search);
  const q = params.get("q");
  const category = params.get("category");

  let url = "http://localhost:3000/articles/all";
  if (q) url = `http://localhost:3000/articles/search?q=${q}`;
  else if (category) url = `http://localhost:3000/articles/search?q=${category}`;

  const fetchArticles = async () => {
    try {
      const res = await fetch(url);
      const data = await res.json();
      setArticles(data);
    } catch (err) {
      console.error("Lỗi tải bài viết:", err);
    }
  };
  fetchArticles();
}, [location.search]);

  return (
    <div className="w-full bg-white min-h-screen p-6">

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {articles.length === 0 ? (
          <p>Không tìm thấy bài viết nào.</p>
        ) : (
          articles.map((article) => (
            <div
              key={article.id}
              className="bg-gray-50 rounded-lg shadow overflow-hidden flex flex-col hover:shadow-lg transition"
            >
              {article.image_url && (
                <img
                  src={`http://localhost:3000/${article.image_url}`}
                  alt={article.title}
                  className="w-full h-48 object-cover"
                />
              )}
              <h3 className="text-lg font-semibold p-4">{article.title}</h3>
              <div className="flex justify-between items-center px-4 pb-4">
                <span className="text-sm text-gray-500 italic">
                  {article.category}
                </span>
                <button
                  className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition"
                  onClick={() => navigate(`/articles/${article.slug}`)}
                >
                  Xem chi tiết
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
