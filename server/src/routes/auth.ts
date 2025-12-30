import { Router } from 'express';
import {
  studentSignup,
  teacherSignup,
  login,
  refresh,
  logout,
  getProfile
} from '../controllers/authController';
import { authenticateToken } from '../middlewares/auth';

const router = Router();

// Public routes
router.post('/student/signup', studentSignup);
router.post('/teacher/signup', teacherSignup);
router.post('/login', login);
router.post('/refresh', refresh);
router.post('/logout', logout);

// Protected routes
router.get('/profile', authenticateToken, getProfile);

export default router;
