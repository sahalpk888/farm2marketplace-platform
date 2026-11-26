
import jwt from "jsonwebtoken";
import { parse } from "cookie";

const socketAuth = (socket, next) => {
  try {
    // Driver mobile app authentication
    const authToken = socket.handshake.auth?.token;

    if (authToken) {
      const decoded = jwt.verify(
        authToken,
        process.env.JWT_SECRET_API
      );

      socket.data.userId = decoded.id;
      socket.data.role = "driver";

      console.log("✅ Driver socket authenticated:", decoded.id);
      return next();
    }

    // Read browser cookies
    const cookies = parse(
      socket.handshake.headers.cookie || ""
    );

    // Seller authentication
    const sellerToken = cookies.token_seller;

    if (sellerToken) {
      const decoded = jwt.verify(
        sellerToken,
        process.env.JWT_SECRET
      );

      socket.data.sellerId = decoded.sellerid;
      socket.data.role = "seller";

      console.log("✅ Seller socket authenticated:", decoded.sellerid);
      return next();
    }

    // Buyer/User authentication
    const userToken = cookies.token;

    if (userToken) {
      const decoded = jwt.verify(
        userToken,
        process.env.JWT_SECRET
      );

      socket.data.userId = decoded.id;
      socket.data.role = "user";

      console.log("✅ User socket authenticated:", decoded.id);

      
      return next();
    }

    return next(new Error("No valid socket token provided"));

  } catch (error) {
    console.log("❌ Socket authentication failed:", error.message);
    return next(new Error("Authentication failed"));
  }
};

export default socketAuth;
