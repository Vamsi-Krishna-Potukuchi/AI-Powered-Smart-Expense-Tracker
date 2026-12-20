const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  try {
    let token;

    // 1. Check if Authorization header exists and starts with "Bearer "
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      // Extract just the token part after "Bearer "
      token = req.headers.authorization.split(' ')[1];
    }

    // 2. If no token found, block access
    if (!token) {
      return res.status(401).json({ message: 'Not authorized, no token provided' });
    }

    // 3. Verify token signature & expiration using JWT_SECRET
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 4. Find user by decoded ID and exclude password field
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'Not authorized, user not found' });
    }

    // 5. Attach verified user to req so the controller can use req.user
    req.user = user;

    // 6. Pass control to the next middleware/controller
    next();
  } catch (error) {
    console.error('Auth Middleware Error:', error.message);
    return res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

module.exports = { protect };