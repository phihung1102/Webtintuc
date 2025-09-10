import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import "../../stylesheets/ArticleDetail.css";

type ArticleDetail = {
  id: number;
  title: string;
  content: string;
  image_url: string;
  category: string;
  author: string;
  user_id: number;
};

type Comment = {
  id: number;
  content: string;
  created_at: string;
  author: string;
  user_id: number;
};

type User = {
  id: number;
  name: string;
  role: string;
};

export default function ArticleDetail() {
  const { slug } = useParams();
  const [article, setArticle] = useState<ArticleDetail | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [likes, setLikes] = useState(0);
  const [liked, setLiked] = useState(false);

  const toggleMenu = (id: number) => {
    setOpenMenuId(openMenuId === id ? null : id);
  };

  // Lấy user từ API /users/me
  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem("token");
      if (!token) return;

      try {
        const res = await fetch("http://localhost:3000/users/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const data = await res.json();
        setUser({ id: data.id, name: data.name, role: data.role });
      } catch (err) {
        console.error("Lỗi khi lấy user:", err);
      }
    };
    fetchUser();
  }, []);

  // Lấy bài viết + like + comments
  useEffect(() => {
    const fetchArticle = async () => {
      const res = await fetch(`http://localhost:3000/articles/slug/${slug}`);
      const data = await res.json();
      setArticle(data);

      if (data.id) {
        const token = localStorage.getItem("token");
        fetch(`http://localhost:3000/likes/${data.id}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        })
          .then((res) => res.json())
          .then((d) => {
            setLikes(d.total);
            if (d.liked !== undefined) setLiked(d.liked);
          });

        fetchComments(data.id);
      }
    };
    if (slug) fetchArticle();
  }, [slug]);

  const fetchComments = async (articleId: number) => {
    const res = await fetch(`http://localhost:3000/comments/${articleId}`);
    const data = await res.json();
    setComments(Array.isArray(data) ? data : []);
  };

  const handleSendComment = async () => {
    if (!newComment.trim() || !article || !user) return;
    const token = localStorage.getItem("token");
    if (!token) return alert("Bạn cần đăng nhập để bình luận!");

    const res = await fetch("http://localhost:3000/comments", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ content: newComment, article_id: article.id }),
    });
    const data = await res.json();
    if (data.error) return alert(data.error);

    setNewComment("");
    setComments([data, ...comments]);
  };

  const handleDeleteComment = async (comment: Comment) => {
    if (!user) return;
    const canDelete =
      user.role === "admin" ||
      user.id === article?.user_id ||
      user.id === comment.user_id;

    if (!canDelete) return alert("Bạn không có quyền xóa bình luận này");
    if (!window.confirm("Bạn có chắc muốn xóa bình luận này?")) return;

    const token = localStorage.getItem("token");
    const res = await fetch(`http://localhost:3000/comments/${comment.id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (data.error) return alert(data.error);

    setComments(comments.filter((c) => c.id !== comment.id));
  };

  const handleToggleLike = async () => {
    const token = localStorage.getItem("token");
    if (!token) return alert("Vui lòng đăng nhập để like");

    try {
      const res = await fetch("http://localhost:3000/likes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ articleId: article?.id }),
      });
      const data = await res.json();
      setLikes(data.total);
      if (data.liked !== undefined) setLiked(data.liked);
    } catch (err) {
      console.error("Lỗi toggle like:", err);
    }
  };

  if (!article) return <p className="text-center mt-10">Đang tải...</p>;

  return (
    <div className="article-detail-container">
      <div className="article-detail-card">
        <h1 className="article-title2">{article.title}</h1>
        <p className="article-author">tác giả: {article.author}</p>

        {article.image_url && (
          <img
            src={`http://localhost:3000/${article.image_url}`}
            alt={article.title}
            className="article-image2"
          />
        )}

        <p className="article-category">{article.category}</p>
        <div className="article-content">{article.content}</div>

        {/* Like */}
        <div className="like-section">
          <button onClick={handleToggleLike} className="like-btn">
            {liked ? "❤️" : "🤍"} <span>{likes}</span>
          </button>
        </div>

        {/* Comment box */}
        {user ? (
          <div className="comment-box">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Viết bình luận..."
              rows={3}
            />
            <button onClick={handleSendComment} className="send-btn">
              Gửi bình luận
            </button>
          </div>
        ) : (
          <p className="login-hint">Bạn cần đăng nhập để bình luận</p>
        )}

        {/* Comments list */}
        <div className="comment-list">
          <h2>Bình luận</h2>
          {comments.length === 0 && (
            <p className="no-comment">Chưa có bình luận nào</p>
          )}
          {comments.map((c) => (
            <div key={c.id} className="comment-item">
              <div>
                <p className="comment-author">{c.author}</p>
                <p>{c.content}</p>
              </div>

              {user &&
                (user.role === "admin" ||
                  user.id === article.user_id ||
                  user.id === c.user_id) && (
                  <div className="comment-menu">
                    <button onClick={() => toggleMenu(c.id)}>⋮</button>
                    {openMenuId === c.id && (
                      <div className="comment-dropdown">
                        <button onClick={() => handleDeleteComment(c)}>
                          Xóa
                        </button>
                      </div>
                    )}
                  </div>
                )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
