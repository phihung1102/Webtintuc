const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const http = require("http");
const { initWebSocket } = require("./ws");

const authRoutes = require("./modules/auth/route.js");
const userRoutes = require("./modules/user/route.js");
const cateRoutes = require("./modules/category/route.js");
const articleRoutes = require("./modules/article/route.js");
const requestRoutes = require("./modules/request/route.js");
const commentRoutes = require("./modules/comment/route.js");
const likeRoutes = require("./modules/like/route.js");

const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const app = express();
const server = http.createServer(app);
app.use("/uploads", express.static("uploads"));
const PORT = 3000;

app.use(cors());
app.use(express.json());

app.use("/auth", authRoutes);
app.use("/users", userRoutes);
app.use("/categories", cateRoutes);
app.use("/articles", articleRoutes);
app.use("/requests", requestRoutes);
app.use("/comments", commentRoutes);
app.use("/likes", likeRoutes);

initWebSocket(server);

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
