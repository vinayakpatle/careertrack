import { Router } from 'express';
import {
  getStats,
  getRecentApplications,
  getUpcomingInterviews,
} from '../controllers/dashboardController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.get('/stats', getStats);
router.get('/recent-applications', getRecentApplications);
router.get('/upcoming-interviews', getUpcomingInterviews);

export default router;
