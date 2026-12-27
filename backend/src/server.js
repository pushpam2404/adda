import mongoose from 'mongoose';
import app from './app.js';

await mongoose.connect(process.env.MONGODB_URI);

const port = process.env.PORT ?? 4000;
app.listen(port, () => console.log(`API listening on ${port}`));
