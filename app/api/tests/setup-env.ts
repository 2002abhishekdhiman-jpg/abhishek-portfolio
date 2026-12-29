process.env.NODE_ENV = "test";
process.env.MONGODB_URI =
  process.env.TEST_MONGODB_URI ??
  "mongodb://127.0.0.1:27017/abhishek_portfolio_test";
process.env.CORS_ORIGIN = "http://localhost:3000";
process.env.LOG_LEVEL = "silent";
process.env.JWT_ACCESS_SECRET ??= "test-access-secret-1234567890";
process.env.JWT_REFRESH_SECRET ??= "test-refresh-secret-1234567890";
process.env.UPLOAD_DIR = "uploads-test";
process.env.API_PUBLIC_URL = "http://localhost:5000";
process.env.CLOUDINARY_CLOUD_NAME = "";
process.env.CLOUDINARY_API_KEY = "";
process.env.CLOUDINARY_API_SECRET = "";
