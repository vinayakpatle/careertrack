import { Router } from 'express';
import {
  getApplications,
  createApplication,
  getApplicationById,
  updateApplication,
  updateApplicationStatus,
  deleteApplication,
} from '../controllers/applicationController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createApplicationRules,
  updateApplicationRules,
  updateStatusRules,
  listApplicationsRules,
  mongoIdParam,
} from '../utils/validators.js';

const router = Router();

router.use(protect);

router
  .route('/')
  .get(listApplicationsRules, validate, getApplications)
  .post(createApplicationRules, validate, createApplication);

router
  .route('/:id')
  .get(mongoIdParam('id'), validate, getApplicationById)
  .put(updateApplicationRules, validate, updateApplication)
  .delete(mongoIdParam('id'), validate, deleteApplication);

router.patch('/:id/status', updateStatusRules, validate, updateApplicationStatus);

export default router;
