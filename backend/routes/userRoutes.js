import { Router } from 'express';
import {
  getProfile,
  updateProfile,
  changePassword,
} from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { updateProfileRules, changePasswordRules } from '../utils/validators.js';

const router = Router();

router.use(protect);

router.get('/profile', getProfile);
router.put('/profile', updateProfileRules, validate, updateProfile);
router.put('/change-password', changePasswordRules, validate, changePassword);

export default router;
