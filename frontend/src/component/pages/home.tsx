import { useEffect, useState, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import AOS from "aos";

type Article = {
  id: number;
  title: string;
  slug: string;
  image_url: string | null;
  category: string;
};

export default function Home() {
  const [articles, setArticles] = useState<Article[]>([]);
  const navigate = useNavigate();
  const location = useLocation();

  // để đếm ảnh đã load (để refresh AOS sau khi ảnh xong)
  const totalImagesRef = useRef(0);
  const [imagesLoaded, setImagesLoaded] = useState(0);

  useEffect(() => {
    // init AOS 1 lần
    AOS.init({
      duration: 700,
      once: false, // tuỳ bạn muốn animate mỗi lần scroll hay chỉ 1 lần
      mirror: false,
    });
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get("q");
    const category = params.get("category");

    let url = "http://localhost:3000/articles/all";
    if (q)
      url = `http://localhost:3000/articles/search?q=${encodeURIComponent(q)}`;
    else if (category)
      url = `http://localhost:3000/articles/search?q=${encodeURIComponent(
        category
      )}`;

    const fetchArticles = async () => {
      try {
        const res = await fetch(url);
        const data: Article[] = await res.json();
        setArticles(data);

        // reset counters ảnh
        const imgsCount = data.filter((a) => a.image_url).length;
        totalImagesRef.current = imgsCount;
        setImagesLoaded(0);

        // nếu ko có ảnh thì refresh AOS luôn
        if (imgsCount === 0) {
          // fallback nhỏ để DOM render xong
          setTimeout(() => AOS.refresh(), 20);
        }
      } catch (err) {
        console.error("Lỗi tải bài viết:", err);
      }
    };
    fetchArticles();
  }, [location.search]);

  // khi mỗi ảnh load/error -> tăng counter
  const handleImageLoaded = () => {
    setImagesLoaded((prev) => prev + 1);
  };

  // khi tất cả ảnh đã load -> refresh AOS
  useEffect(() => {
    if (totalImagesRef.current > 0 && imagesLoaded >= totalImagesRef.current) {
      // refreshHard nếu cần chắc chắn, or AOS.refresh()
      AOS.refresh();
      // nếu vẫn lỗi, thử: AOS.refreshHard();
    }
  }, [imagesLoaded]);

  return (
    <div className="home-container">
      <div className="articles-grid">
        {articles.length === 0 ? (
          <p className="no-articles" data-aos="fade-up">
            Không tìm thấy bài viết nào.
          </p>
        ) : (
          articles.map((article, idx) => (
            <div key={article.id} className="article-card" data-aos="fade-up">
              {article.image_url && (
                <img
                  src={`http://localhost:3000/${article.image_url}`}
                  alt={article.title}
                  className="article-image"
                  onLoad={handleImageLoaded}
                  onError={handleImageLoaded} // vẫn tăng nếu load bị lỗi
                />
              )}
              <h3 className="article-title">{article.title}</h3>
              <div className="article-footer">
                <span className="article-category">{article.category}</span>
                <button
                  className="article-button"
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
