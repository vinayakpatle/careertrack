import { Router } from 'express';
import {
  getInterviews,
  createInterview,
  getInterviewById,
  updateInterview,
  deleteInterview,
} from '../controllers/interviewController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createInterviewRules,
  updateInterviewRules,
  mongoIdParam,
} from '../utils/validators.js';

const router = Router();

router.use(protect);

router
  .route('/')
  .get(getInterviews)
  .post(createInterviewRules, validate, createInterview);

router
  .route('/:id')
  .get(mongoIdParam('id'), validate, getInterviewById)
  .put(updateInterviewRules, validate, updateInterview)
  .delete(mongoIdParam('id'), validate, deleteInterview);

export default router;
