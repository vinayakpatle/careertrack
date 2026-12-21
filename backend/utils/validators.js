import { body, param, query } from 'express-validator';
import {
  APPLICATION_STATUSES,
  JOB_TYPES,
  EMPLOYMENT_TYPES,
  INTERVIEW_TYPES,
  INTERVIEW_STATUSES,
} from './constants.js';

const optionalHttpUrl = (field, label) =>
  body(field)
    .optional({ values: 'falsy' })
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage(`${label} must be a valid URL starting with http:// or https://`);

export const mongoIdParam = (name = 'id') => [
  param(name).isMongoId().withMessage(`Invalid ${name} format`),
];

export const registerRules = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ min: 2, max: 80 })
    .withMessage('Full name must be between 2 and 80 characters'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter')
    .matches(/[a-z]/)
    .withMessage('Password must contain at least one lowercase letter')
    .matches(/\d/)
    .withMessage('Password must contain at least one number'),
  body('confirmPassword')
    .optional()
    .custom((value, { req }) => {
      if (value !== undefined && value !== req.body.password) {
        throw new Error('Passwords do not match');
      }
      return true;
    }),
];

export const loginRules = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

export const createApplicationRules = [
  body('companyName')
    .trim()
    .notEmpty()
    .withMessage('Company name is required')
    .isLength({ max: 120 })
    .withMessage('Company name cannot exceed 120 characters'),
  body('jobTitle')
    .trim()
    .notEmpty()
    .withMessage('Job title is required')
    .isLength({ max: 120 })
    .withMessage('Job title cannot exceed 120 characters'),
  optionalHttpUrl('companyWebsite', 'Company website'),
  optionalHttpUrl('jobUrl', 'Job application URL'),
  body('location')
    .optional()
    .trim()
    .isLength({ max: 120 })
    .withMessage('Location cannot exceed 120 characters'),
  body('jobType')
    .optional()
    .isIn(JOB_TYPES)
    .withMessage(`Job type must be one of: ${JOB_TYPES.join(', ')}`),
  body('employmentType')
    .optional()
    .isIn(EMPLOYMENT_TYPES)
    .withMessage(`Employment type must be one of: ${EMPLOYMENT_TYPES.join(', ')}`),
  body('salary')
    .optional()
    .trim()
    .isLength({ max: 80 })
    .withMessage('Salary/stipend cannot exceed 80 characters'),
  body('applicationDate')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('Application date must be a valid date'),
  body('status')
    .optional()
    .isIn(APPLICATION_STATUSES)
    .withMessage(`Status must be one of: ${APPLICATION_STATUSES.join(', ')}`),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 5000 })
    .withMessage('Description cannot exceed 5000 characters'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 3000 })
    .withMessage('Notes cannot exceed 3000 characters'),
];

export const updateApplicationRules = [
  ...mongoIdParam('id'),
  body('companyName')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Company name cannot be empty')
    .isLength({ max: 120 })
    .withMessage('Company name cannot exceed 120 characters'),
  body('jobTitle')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Job title cannot be empty')
    .isLength({ max: 120 })
    .withMessage('Job title cannot exceed 120 characters'),
  optionalHttpUrl('companyWebsite', 'Company website'),
  optionalHttpUrl('jobUrl', 'Job application URL'),
  body('location').optional().trim().isLength({ max: 120 }),
  body('jobType').optional().isIn(JOB_TYPES).withMessage('Invalid job type'),
  body('employmentType').optional().isIn(EMPLOYMENT_TYPES).withMessage('Invalid employment type'),
  body('salary').optional().trim().isLength({ max: 80 }),
  body('applicationDate').optional({ values: 'falsy' }).isISO8601().withMessage('Invalid application date'),
  body('status').optional().isIn(APPLICATION_STATUSES).withMessage('Invalid application status'),
  body('description').optional().trim().isLength({ max: 5000 }),
  body('notes').optional().trim().isLength({ max: 3000 }),
  body('statusNote').optional().trim().isLength({ max: 300 }),
];

export const updateStatusRules = [
  ...mongoIdParam('id'),
  body('status')
    .notEmpty()
    .withMessage('Status is required')
    .isIn(APPLICATION_STATUSES)
    .withMessage(`Status must be one of: ${APPLICATION_STATUSES.join(', ')}`),
  body('note')
    .optional()
    .trim()
    .isLength({ max: 300 })
    .withMessage('Status note cannot exceed 300 characters'),
];

export const listApplicationsRules = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('status').optional().isIn(['All', ...APPLICATION_STATUSES]),
  query('jobType').optional().isIn(['All', ...JOB_TYPES]),
  query('employmentType').optional().isIn(['All', ...EMPLOYMENT_TYPES]),
  query('sort').optional().isIn(['newest', 'oldest', 'company_asc', 'company_desc', 'updated']),
];

export const createInterviewRules = [
  body('application')
    .notEmpty()
    .withMessage('Application ID is required')
    .isMongoId()
    .withMessage('Invalid application ID'),
  body('round')
    .trim()
    .notEmpty()
    .withMessage('Interview round is required')
    .isLength({ max: 100 })
    .withMessage('Interview round cannot exceed 100 characters'),
  body('interviewType')
    .optional()
    .isIn(INTERVIEW_TYPES)
    .withMessage(`Interview type must be one of: ${INTERVIEW_TYPES.join(', ')}`),
  body('interviewDate')
    .notEmpty()
    .withMessage('Interview date is required')
    .isISO8601()
    .withMessage('Interview date must be a valid date'),
  body('interviewTime')
    .optional()
    .trim()
    .isLength({ max: 30 })
    .withMessage('Interview time cannot exceed 30 characters'),
  optionalHttpUrl('meetingLink', 'Meeting link'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Notes cannot exceed 2000 characters'),
  body('status')
    .optional()
    .isIn(INTERVIEW_STATUSES)
    .withMessage(`Status must be one of: ${INTERVIEW_STATUSES.join(', ')}`),
];

export const updateInterviewRules = [
  ...mongoIdParam('id'),
  body('application').optional().isMongoId().withMessage('Invalid application ID'),
  body('round').optional().trim().notEmpty().withMessage('Interview round cannot be empty').isLength({ max: 100 }),
  body('interviewType').optional().isIn(INTERVIEW_TYPES).withMessage('Invalid interview type'),
  body('interviewDate').optional().isISO8601().withMessage('Interview date must be a valid date'),
  body('interviewTime').optional().trim().isLength({ max: 30 }),
  optionalHttpUrl('meetingLink', 'Meeting link'),
  body('notes').optional().trim().isLength({ max: 2000 }),
  body('status').optional().isIn(INTERVIEW_STATUSES).withMessage('Invalid interview status'),
];

export const updateProfileRules = [
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Name cannot be empty')
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters'),
  body('email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
];

export const changePasswordRules = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .notEmpty()
    .withMessage('New password is required')
    .isLength({ min: 8 })
    .withMessage('New password must be at least 8 characters long')
    .matches(/[A-Z]/)
    .withMessage('New password must contain at least one uppercase letter')
    .matches(/[a-z]/)
    .withMessage('New password must contain at least one lowercase letter')
    .matches(/\d/)
    .withMessage('New password must contain at least one number'),
  body('confirmPassword')
    .optional()
    .custom((value, { req }) => {
      if (value !== undefined && value !== req.body.newPassword) {
        throw new Error('New passwords do not match');
      }
      return true;
    }),
];
