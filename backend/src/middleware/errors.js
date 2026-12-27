const DUPLICATE_KEY = 11_000;

// Express 5 forwards rejected promises here, so routes don't need try/catch.
// The unused fourth argument is how Express recognises an error handler.
export function handleError(err, req, res, _next) {
  if (err.code === DUPLICATE_KEY) {
    const [field] = Object.keys(err.keyPattern);
    return res.status(409).json({ message: `That ${field} is already taken` });
  }
  if (err.name === 'ValidationError') {
    const [first] = Object.values(err.errors);
    return res.status(400).json({ message: first.message });
  }
  if (err.name === 'MulterError') {
    return res.status(400).json({ message: 'Attach one image, up to 2 MB' });
  }
  if (err.status < 500) {
    return res.status(err.status).json({ message: err.message });
  }

  console.error(err);
  res.status(500).json({ message: 'Something went wrong on our side' });
}
