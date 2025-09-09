const mysql = require('mysql2');

// Tạo kết nối tới mySQL
const db = mysql.createConnection({
    host: 'localhost', // nếu DB trên máy khác thì thay bằng IP
    user: 'root',
    password: '',
    database: 'news_db'
});

// Kết nối và log trạng thái
db.connect((err) => {
    if(err) {
        console.error('❌ Kết nối MySQL thất bại:', console.error("❌ Kết nối MySQL thất bại:", err.code, err.message));
        return;
    }
    console.log('✅ Đã kết nối MySQL thành công!');
});

module.exports = db;