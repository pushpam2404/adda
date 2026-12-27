import cors from 'cors';
import express from 'express';
import { handleError } from './middleware/errors.js';
import { readUser } from './middleware/auth.js';
import authRoutes from './routes/auth.js';
import postRoutes from './routes/posts.js';

const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN }));
app.use(express.json());
app.use(readUser);

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use((req, res) => res.status(404).json({ message: 'Not found' }));
app.use(handleError);

export default app;
