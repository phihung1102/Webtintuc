import { useNavigate } from "react-router-dom";

export default function Footer() {
  const navigate = useNavigate();

  return (
    <footer className="w-full bg-white border-t border-gray-200 text-gray-700 text-sm">
      {/* Logo và danh mục */}
      <div className="flex flex-col items-center py-6 px-4">
        <h1
          onClick={() => navigate("/")}
          className="text-blue-600 text-2xl font-bold cursor-pointer mb-4"
        >
          MyNews
        </h1>

        <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-gray-600 text-sm">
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
              className="hover:underline"
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Liên hệ + Khác */}
      <div className="w-full border-t border-gray-200 py-6 px-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-gray-600">
        <div>
          <h3 className="font-semibold mb-2">LIÊN HỆ</h3>
          <ul className="space-y-1">
            <li>Giới thiệu</li>
            <li>Điều khoản sử dụng</li>
          </ul>
        </div>

        <div>
          <h3 className="font-semibold mb-2">KHÁC</h3>
          <ul className="space-y-1">
            <li>Tổng hợp</li>
          </ul>
        </div>

        <div className="col-span-2 text-sm text-gray-500">
          Giấy phép thiết lập trang thông tin điện tử tổng hợp số
          1818/GP-TTĐT do Sở Thông tin và Truyền thông Hà Nội cấp ngày
          05/05/2017.  
          Đơn vị thiết lập: Công ty cổ phần công nghệ EPI * Chịu trách
          nhiệm quản lý nội dung: Vũ Trọng Cường  
          Địa chỉ: Tầng 16, Tòa nhà ROX Tower, số 54A Nguyễn Chí Thanh,
          Phường Láng, Thành phố Hà Nội  
          Điện thoại: (024) 3-542-3555  
          Email: contact@mynews.vn
        </div>
      </div>

      {/* Cookie bar */}
      <div className="w-full bg-gray-50 border-t border-gray-200 text-center py-3 text-xs text-gray-600">
        Chúng tôi sử dụng cookie để cải thiện trải nghiệm của bạn.{" "}
        <span className="text-blue-600 cursor-pointer hover:underline">
          Tìm hiểu về Chính sách Cookie
        </span>
      </div>
    </footer>
  );
}
