import { Router } from 'express';
import mongoose from 'mongoose';
import multer from 'multer';
import { requireUser } from '../middleware/auth.js';
import Post from '../models/Post.js';

const PAGE_SIZE = 10;
const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
});

router.param('id', (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) {
    return res.status(404).json({ message: 'Post not found' });
  }
  next();
});

// Counts are worked out in MongoDB so a page never carries image bytes or whole threads.
const summaryFor = (username) => ({
  username: 1,
  text: 1,
  createdAt: 1,
  hasImage: { $gt: ['$image.contentType', null] },
  likeCount: { $size: '$likes' },
  commentCount: { $size: '$comments' },
  liked: { $in: [username, '$likes'] },
  likedBy: { $slice: ['$likes', -3] },
});

router.get('/', async (req, res) => {
  const { before } = req.query;
  if (before && !mongoose.isValidObjectId(before)) {
    return res.status(400).json({ message: 'Invalid page cursor' });
  }

  // Paging by _id instead of skip() stays fast on deep pages and never repeats
  // a post when new ones arrive mid-scroll. The extra row tells us if more exist.
  const posts = await Post.find(before ? { _id: { $lt: before } } : {}, summaryFor(req.username))
    .sort({ _id: -1 })
    .limit(PAGE_SIZE + 1)
    .lean();
  const hasMore = posts.length > PAGE_SIZE;
  const page = posts.slice(0, PAGE_SIZE);

  res.json({ posts: page, nextCursor: hasMore ? page.at(-1)._id : null });
});

router.post('/', requireUser, upload.single('image'), async (req, res) => {
  const text = req.body?.text?.trim();
  if (!text && !req.file) {
    return res.status(400).json({ message: 'Add some text or a photo' });
  }
  if (req.file && !IMAGE_TYPES.has(req.file.mimetype)) {
    return res.status(400).json({ message: 'Photos must be JPEG, PNG or WebP' });
  }

  const image = req.file && { data: req.file.buffer, contentType: req.file.mimetype };
  const { _id } = await Post.create({ username: req.username, text, image });
  res.status(201).json(await Post.findById(_id, summaryFor(req.username)).lean());
});

router.get('/:id/image', async (req, res) => {
  const post = await Post.findById(req.params.id, 'image');
  if (!post?.image?.data) {
    return res.status(404).json({ message: 'Image not found' });
  }
  res
    .type(post.image.contentType)
    .set('Cache-Control', 'public, max-age=31536000, immutable')
    .set('X-Content-Type-Options', 'nosniff')
    .send(post.image.data);
});

// $addToSet and $pull are atomic, so double taps and simultaneous likes can't miscount.
const setLike = (operator) => async (req, res) => {
  const post = await Post.findByIdAndUpdate(
    req.params.id,
    { [operator]: { likes: req.username } },
    { returnDocument: 'after', projection: summaryFor(req.username) },
  ).lean();
  if (!post) {
    return res.status(404).json({ message: 'Post not found' });
  }
  res.json(post);
};

router.put('/:id/like', requireUser, setLike('$addToSet'));
router.delete('/:id/like', requireUser, setLike('$pull'));

router.get('/:id/comments', async (req, res) => {
  const post = await Post.findById(req.params.id, 'comments').lean();
  if (!post) {
    return res.status(404).json({ message: 'Post not found' });
  }
  res.json(post.comments);
});

router.post('/:id/comments', requireUser, async (req, res) => {
  const post = await Post.findByIdAndUpdate(
    req.params.id,
    { $push: { comments: { username: req.username, text: req.body?.text } } },
    {
      returnDocument: 'after',
      runValidators: true,
      projection: { comments: { $slice: ['$comments', -1] } },
    },
  ).lean();
  if (!post) {
    return res.status(404).json({ message: 'Post not found' });
  }
  res.status(201).json(post.comments[0]);
});

export default router;
