import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve static frontend build
app.use(express.static(path.join(__dirname, 'dist')));

// Catch-all route for SPA (Vue, React, etc)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

const PORT = process.env.PORT || 4003;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
