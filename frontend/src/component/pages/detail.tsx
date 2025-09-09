import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

type ArticleDetail = {
  id: number;
  title: string;
  content: string;
  image_url: string;
  category: string;
  author: string;
  user_id: number; // ID tác giả bài viết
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

  // Lấy user từ API /auth/me dựa trên token
  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem("token");
      if (!token) return;

      try {
        const res = await fetch("http://localhost:3000/users/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return; // Token không hợp lệ
        const data = await res.json();
        setUser({ id: data.id, name: data.name, role: data.role });
      } catch (err) {
        console.error("Lỗi khi lấy thông tin user:", err);
      }
    };
    fetchUser();
  }, []);

  // Lấy bài viết và bình luận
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
            if (d.liked !== undefined) {
              setLiked(d.liked);
            }
          });
      }

      fetchComments(data.id);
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
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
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
      user.role === "admin" || // ✅ cho admin quyền xoá
      user.id === article?.user_id ||
      user.id === comment.user_id;

    if (!canDelete) return alert("Bạn không có quyền xóa bình luận này");

    if (!window.confirm("Bạn có chắc muốn xóa bình luận này?")) return;

    const token = localStorage.getItem("token");
    if (!token) return;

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
    if (!token) {
      alert("Vui lòng đăng nhập để like");
      return;
    }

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
      if (data.liked !== undefined) setLiked(data.liked); // ✅ sync với server
    } catch (err) {
      console.error("Lỗi toggle like:", err);
    }
  };




  if (!article) return <p className="text-center mt-10">Đang tải...</p>;

  return (
    <div className="min-h-screen bg-blue-100 p-6 flex justify-center">
      <div className="bg-white p-6 rounded-xl max-w-3xl space-y-4 w-full">
        <h1 className="text-3xl font-bold text-center">{article.title}</h1>
        <p className="text-gray-700 font-medium">{article.author}</p>

        {article.image_url && (
          <img
            src={`http://localhost:3000/${article.image_url}`}
            alt={article.title}
            className="w-full h-64 object-cover rounded mt-2"
          />
        )}

        <p className="text-gray-500 italic">{article.category}</p>
        <div className="mt-4 whitespace-pre-line">{article.content}</div>

        {/* Nút Thích */}
        <div className="flex items-center mt-6 gap-2">
          <button
            onClick={handleToggleLike}
            className="flex items-center gap-2 px-4 py-2 border border-pink-500 rounded hover:bg-pink-50 transition"
          >
            {liked ? (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-pink-500 fill-pink-500" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 016.364 0L12 7.636l1.318-1.318a4.5 4.5 0 116.364 6.364L12 21.682l-7.682-7.682a4.5 4.5 0 010-6.364z" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-pink-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 016.364 0L12 7.636l1.318-1.318a4.5 4.5 0 116.364 6.364L12 21.682l-7.682-7.682a4.5 4.5 0 010-6.364z" />
              </svg>
            )}
            <span className="font-medium text-pink-500">{likes}</span>
          </button>
        </div>


        {/* Khung bình luận */}
        {user ? (
          <div className="mt-4">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Viết bình luận..."
              className="w-full p-3 border rounded resize-none"
              rows={3}
            />
            <button
              onClick={handleSendComment}
              className="mt-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition"
            >
              Gửi bình luận
            </button>
          </div>
        ) : (
          <p className="text-gray-500 mt-4">Bạn cần đăng nhập để bình luận</p>
        )}

        {/* Danh sách bình luận */}
        <div className="mt-6 space-y-3">
          <h2 className="font-bold text-lg">Bình luận</h2>
          {comments.length === 0 && <p className="text-gray-500">Chưa có bình luận nào</p>}
          {comments.map((c) => {

            return (
              <div key={c.id} className="p-3 border rounded flex justify-between relative">
                <div>
                  <p className="font-medium">{c.author}</p>
                  <p>{c.content}</p>
                </div>

                {user && (user.role === "admin" || user.id === article.user_id || user.id === c.user_id) && (
                  <div className="relative">
                    <button
                      onClick={() => toggleMenu(c.id)}
                      className="px-2 py-1 text-gray-500"
                    >
                      ⋮
                    </button>

                    {openMenuId === c.id && (
                      <div className="absolute right-0 bg-white border rounded shadow">
                        <button
                          onClick={() => handleDeleteComment(c)}
                          className="px-3 py-1 text-red-500 hover:bg-gray-100"
                        >
                          Xóa
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
