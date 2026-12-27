import jwt from 'jsonwebtoken';

export const signToken = (user) =>
  jwt.sign({ username: user.username }, process.env.JWT_SECRET, { expiresIn: '7d' });

// The feed is public, so a missing or expired token means "guest", not an error.
export function readUser(req, res, next) {
  const token = req.get('authorization')?.replace('Bearer ', '');
  try {
    req.username = jwt.verify(token, process.env.JWT_SECRET).username;
  } catch {
    req.username = null;
  }
  next();
}

export function requireUser(req, res, next) {
  if (!req.username) {
    return res.status(401).json({ message: 'Log in to continue' });
  }
  next();
}
