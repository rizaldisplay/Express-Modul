import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { sendEmail } from '../utils/mailer';
import { 
  findUserByEmail, 
  createUser, 
  findUserByToken, 
  updateUser 
} from '../services/user.service';

// --- REGISTER ---
export const register = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email dan password diperlukan' });
    }

    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ message: 'Email sudah terdaftar' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const verificationToken = crypto.randomBytes(32).toString('hex');

    const newUser = await createUser({ 
      email, 
      passwordHash,
      verificationToken: verificationToken
    });

    const verificationUrl = `http://localhost:3000/auth/verify-email/${verificationToken}`;
    const emailHtml = `
      <h1>Selamat Datang!</h1>
      <p>Silakan klik link di bawah untuk memverifikasi email Anda:</p>
      <a href="${verificationUrl}">Verifikasi Email Saya</a>
    `;

    await sendEmail(newUser.email, 'Verifikasi Email Anda', emailHtml);

    res.status(201).json({ 
      message: 'Registrasi berhasil. Silakan cek email Anda untuk verifikasi.' 
    });

  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server', error });
  }
};

// --- VERIFY EMAIL ---
export const verifyEmail = async (req: Request, res: Response) => {
  try {
    const { token } = req.params;
    const user = await findUserByToken(token);

    if (!user) {
      return res.status(400).json({ message: 'Token verifikasi tidak valid.' });
    }

    await updateUser(user.id, {
      isVerified: true,
      verificationToken: null,
    });

    res.status(200).send('<h1>Email berhasil diverifikasi!</h1><p>Anda sekarang bisa login.</p>');

  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server', error });
  }
};

// --- LOGIN (Step 1: Send OTP) ---
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email dan password diperlukan' });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ message: 'Email atau password salah' });
    }

    const isPasswordMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordMatch) {
      return res.status(401).json({ message: 'Email atau password salah' });
    }

    if (!user.isVerified) {
      return res.status(403).json({ message: 'Email Anda belum diverifikasi.' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 menit

    await updateUser(user.id, { otp, otpExpires });

    const emailHtml = `
      <h1>Kode OTP Login Anda</h1>
      <p>Gunakan kode ini untuk login. Kode akan kedaluwarsa dalam 10 menit.</p>
      <h2>${otp}</h2>
    `;
    await sendEmail(user.email, 'Kode OTP Login Anda', emailHtml);

    res.status(200).json({ message: 'OTP telah dikirim ke email Anda.' });

  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server', error });
  }
};

// --- VERIFY LOGIN (Step 2: Check OTP & Send JWT) ---
export const verifyLogin = async (req: Request, res: Response) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ message: 'Email dan OTP diperlukan' });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ message: 'Email atau OTP salah' });
    }

    if (!user.otp || user.otp !== otp) {
      return res.status(401).json({ message: 'Email atau OTP salah' });
    }

    if (!user.otpExpires || new Date() > user.otpExpires) {
      return res.status(401).json({ message: 'OTP telah kedaluwarsa.' });
    }

    await updateUser(user.id, { otp: null, otpExpires: null });

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error('JWT_SECRET tidak ditemukan di .env');
    }

    const token = jwt.sign(
      { id: user.id, email: user.email },
      secret,
      { expiresIn: '1h' }
    );

    res.status(200).json({ message: 'Login berhasil', token });

  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server', error });
  }
};