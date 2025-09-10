import { useNavigate } from "react-router-dom";
import "../../../stylesheets/footer.css";

export default function Footer() {
  const navigate = useNavigate();

  return (
    <footer className="footer">
      {/* Logo và danh mục */}
      <div className="footer-top">
        <h1 onClick={() => navigate("/")} className="footer-logo">
          MyNews
        </h1>

        <div className="footer-tags">
          {[
            "Chelsea",
            "Quảng Trị",
            "Xổ Số Hôm Nay",
            "Ukraine",
            "Bóng Đá",
            "Barcelona",
            "Liên Bang Nga",
            "Kinh Tế",
            "Văn Hóa",
            "Xã Hội",
            "Chính Trị",
            "Giá Vàng",
            "Liverpool",
            "Real Madrid",
            "Tin Tức",
            "Pháp Luật",
          ].map((item, idx) => (
            <button
              key={idx}
              onClick={() => navigate("/")}
              className="footer-tag"
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Liên hệ + Khác */}
      <div className="footer-links">
        <div style={{ display: "flex", justifyContent: "space-around" }}>
          <div>
            <h3 className="footer-heading">LIÊN HỆ</h3>
            <ul className="footer-list">
              <li>Giới thiệu</li>
              <li>Điều khoản sử dụng</li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">KHÁC</h3>
            <ul className="footer-list">
              <li>Tổng hợp</li>
            </ul>
          </div>
        </div>

        <div className="footer-info">
          Giấy phép thiết lập trang thông tin điện tử tổng hợp số 1818/GP-TTĐT
          do Sở Thông tin và Truyền thông Hà Nội cấp ngày 05/05/2017. Đơn vị
          thiết lập: Công ty cổ phần công nghệ EPI * Chịu trách nhiệm quản lý
          nội dung: Vũ Trọng Cường Địa chỉ: Tầng 16, Tòa nhà ROX Tower, số 54A
          Nguyễn Chí Thanh, Phường Láng, Thành phố Hà Nội Điện thoại: (024)
          3-542-3555 Email: contact@mynews.vn
        </div>
      </div>

      {/* Cookie bar */}
      <div className="footer-cookie">
        Chúng tôi sử dụng cookie để cải thiện trải nghiệm của bạn.{" "}
        <span className="footer-cookie-link">
          Tìm hiểu về Chính sách Cookie
        </span>
      </div>
    </footer>
  );
}
