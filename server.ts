import express from 'express';
import path from 'path';
import { createProfileApiApp } from './server/profileApi';

const PORT = Number(process.env.PORT || 3000);
const app = express();

app.use(createProfileApiApp());

const distDir = path.resolve(process.cwd(), 'dist');
app.use(express.static(distDir));
app.get('/{*path}', (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`UNION HUST server listening on http://localhost:${PORT}`);
});
