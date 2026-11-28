
import { createRemoteJWKSet, jwtVerify } from "jose";

const JWKS_URL = `${process.env.BETTER_AUTH_URL}/api/auth/jwks`;

const JWKS = createRemoteJWKSet(new URL(JWKS_URL), {
  timeoutDuration: 10000,
  cooldownDuration: 5000,
  cacheMaxAge: 600000,
});

const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Unauthorized access",
      });
    }

    const token = authHeader.split(" ")[1];

    const { payload } = await jwtVerify(token, JWKS);

    req.user = payload;

    next();
  } catch (error) {
    console.error("JWT Verification Error:", {
      message: error.message,
      code: error.code,
      url: JWKS_URL,
    });

    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};

export default verifyToken;
