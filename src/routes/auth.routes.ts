import { Router, Request, Response } from 'express';
import { 
  register, 
  login, 
  verifyEmail, 
  verifyLogin 
} from '../controllers/auth.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

// Rute Publik
router.post('/register', register);
router.get('/verify-email/:token', verifyEmail);
router.post('/login', login);
router.post('/verify-login', verifyLogin);

// Rute Terlindungi
router.get('/profile', authenticateToken, (req: Request, res: Response) => {
  res.status(200).json({ 
    message: 'Ini adalah rute terproteksi',
    user: req.user 
  });
});

export default router;