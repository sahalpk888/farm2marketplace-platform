// middlewares/socketAuth.js

import { parse } from "cookie"
import jwt from "jsonwebtoken"

const socketAuth = (socket, next) => {
  try {

    // Step 1 - get raw cookie string from socket handshake
    const rawCookie = socket.handshake.headers.cookie
    console.log("raw cookie:", rawCookie)
    // "token=eyJhbGciOiJIUzI1NiJ9..."

    // Step 2 - check if cookie exists
    if (!rawCookie) {
      //return next(new Error("No cookie found - please login"))
      return next()
    }

    // Step 3 - parse cookie string into object
    const cookies = parse(rawCookie)
    // cookies = { token: "eyJhbGci..." }

    // Step 4 - get the token
    const token = cookies.token

    if (!token) {
      return next(new Error("No token found - please login"))
    }

    // Step 5 - verify token (same as your authuser.js)
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    // decoded = { id: "user123abc", iat: ..., exp: ... }

    // Step 6 - save userId on socket (same as req.userId in authuser.js)
    socket.data.userId = decoded.id

    console.log("✅ Socket authenticated:", decoded.id)

    next() // allow connection

  } catch (err) {
    console.log("❌ Socket auth failed:", err.message)
    next(new Error("Authentication failed"))
  }
}

export default socketAuth