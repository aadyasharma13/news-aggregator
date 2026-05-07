const User = require('../models/User');
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require('../utils/tokens');
const { sha256 } = require('../utils/hash');

// Cookie options for refresh token
const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

exports.register = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(409).json({ message: 'Email already registered' });

    const passwordHash = await User.hashPassword(password);
    const user = await User.create({ email, passwordHash });

    const accessToken = signAccessToken(user._id);
    const refreshToken = signRefreshToken(user._id);

    // Store hashed refresh token for token rotation security
    user.refreshTokenHashes.push(sha256(refreshToken));
    await user.save();

    res.cookie('refreshToken', refreshToken, COOKIE_OPTIONS);
    res.status(201).json({ accessToken, user: { id: user._id, email: user.email, subscriptions: user.subscriptions } });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const accessToken = signAccessToken(user._id);
    const refreshToken = signRefreshToken(user._id);

    // Token rotation: replace all old refresh tokens with new one
    user.refreshTokenHashes = [sha256(refreshToken)];
    await user.save();

    res.cookie('refreshToken', refreshToken, COOKIE_OPTIONS);
    res.json({ accessToken, user: { id: user._id, email: user.email, subscriptions: user.subscriptions } });
  } catch (err) {
    next(err);
  }
};

exports.refresh = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) return res.status(401).json({ message: 'Refresh token required' });

    const decoded = verifyRefreshToken(token);
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ message: 'User not found' });

    // Verify the refresh token hash exists (prevents reuse of old tokens)
    const tokenHash = sha256(token);
    if (!user.refreshTokenHashes.includes(tokenHash)) {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }

    // Rotate: remove old hash, issue new token
    const newRefreshToken = signRefreshToken(user._id);
    user.refreshTokenHashes = user.refreshTokenHashes.filter((h) => h !== tokenHash);
    user.refreshTokenHashes.push(sha256(newRefreshToken));
    await user.save();

    const accessToken = signAccessToken(user._id);
    res.cookie('refreshToken', newRefreshToken, COOKIE_OPTIONS);
    res.json({ accessToken });
  } catch (err) {
    next(err);
  }
};

exports.logout = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    if (token) {
      let decoded = null;
      try { decoded = verifyRefreshToken(token); } catch (e) { decoded = null; }
      if (decoded) {
        const user = await User.findById(decoded.id);
        if (user) {
          user.refreshTokenHashes = user.refreshTokenHashes.filter((h) => h !== sha256(token));
          await user.save();
        }
      }
    }
    res.clearCookie('refreshToken', COOKIE_OPTIONS);
    res.json({ message: 'Logged out' });
  } catch (err) {
    // Always clear cookie even if token verification fails
    res.clearCookie('refreshToken', COOKIE_OPTIONS);
    res.json({ message: 'Logged out' });
  }
};

exports.getMe = async (req, res) => {
  res.json({ user: req.user });
};
