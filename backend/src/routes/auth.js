import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { signToken } from '../middleware/auth.js';
import User from '../models/User.js';

const router = Router();

// Rejecting non-strings keeps query operators like { "$gt": "" } out of MongoDB.
router.use((req, res, next) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'Email and password are required' });
  }
  next();
});

const session = (user) => ({ username: user.username, token: signToken(user) });

router.post('/signup', async (req, res) => {
  const { username, email, password } = req.body;
  // bcrypt ignores everything past 72 bytes.
  if (password.length < 8 || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ message: 'Password must be 8-72 characters' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ username, email, passwordHash });
  res.status(201).json(session(user));
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: 'Wrong email or password' });
  }
  res.json(session(user));
});

export default router;
