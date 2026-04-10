const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const aes256 = require("aes256");
const redis = require("../config/redis");
require("dotenv").config();

const SESSION_TTL_SEC = 60 * 60 * 24 * 7;

/** One Redis entry per login so multiple devices can stay signed in at once. */
const adminSessionRedisKey = (userIdStr, sessionId) =>
  `admin:sess:${userIdStr}:${sessionId}`;

const generateToken = async (userId) => {
  const userIdStr = userId.toString();
  const encryptedId = aes256.encrypt(
    process.env.AES_SECRET_KEY,
    userIdStr
  );

  const sessionId = crypto.randomBytes(16).toString("hex");

  const token = jwt.sign(
    { id: encryptedId, sid: sessionId },
    process.env.JWT_SECRET_ADMIN,
    { expiresIn: "7d" }
  );

  await redis.set(adminSessionRedisKey(userIdStr, sessionId), token, {
    EX: SESSION_TTL_SEC,
  });

  return token;
};

generateToken.adminSessionRedisKey = adminSessionRedisKey;
module.exports = generateToken;
