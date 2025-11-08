import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes';

// Muat environment variables dari .env
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware untuk membaca JSON dari body request
app.use(express.json());

// Rute utama
app.get('/', (req: Request, res: Response) => {
  res.send('Selamat datang di API Otentikasi Lengkap');
});

// Gunakan rute otentikasi
app.use('/auth', authRoutes);

// Jalankan server
app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});