import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema(
  {
    username: { type: String, required: true },
    text: {
      type: String,
      required: [true, 'Write a comment first'],
      trim: true,
      maxlength: [500, 'Comments can be up to 500 characters'],
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

// shortcut: likes and comments live inside the post because the brief allows only two
// collections. A document tops out at 16 MB; move comments out if threads reach the thousands.
const postSchema = new mongoose.Schema(
  {
    username: { type: String, required: true },
    text: { type: String, trim: true, maxlength: [1000, 'Posts can be up to 1000 characters'] },
    // Stored here because Render's free disk is wiped on every restart.
    image: { data: Buffer, contentType: String },
    likes: [String],
    comments: [commentSchema],
  },
  { timestamps: true },
);

export default mongoose.model('Post', postSchema);
