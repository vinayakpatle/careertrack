import mongoose from 'mongoose';
import {
  APPLICATION_STATUSES,
  JOB_TYPES,
  EMPLOYMENT_TYPES,
} from '../utils/constants.js';

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      required: true,
    },
    note: {
      type: String,
      trim: true,
      maxlength: [300, 'Status note cannot exceed 300 characters'],
      default: '',
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Application must belong to a user'],
      index: true,
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [120, 'Company name cannot exceed 120 characters'],
    },
    jobTitle: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [120, 'Job title cannot exceed 120 characters'],
    },
    companyWebsite: {
      type: String,
      trim: true,
      default: '',
      maxlength: [300, 'Company website URL cannot exceed 300 characters'],
    },
    jobUrl: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Job application URL cannot exceed 500 characters'],
    },
    location: {
      type: String,
      trim: true,
      default: '',
      maxlength: [120, 'Location cannot exceed 120 characters'],
    },
    jobType: {
      type: String,
      enum: {
        values: JOB_TYPES,
        message: 'Job type must be Remote, Hybrid, or On-site',
      },
      default: 'Remote',
    },
    employmentType: {
      type: String,
      enum: {
        values: EMPLOYMENT_TYPES,
        message: 'Employment type must be Internship, Full-time, Part-time, or Contract',
      },
      default: 'Full-time',
    },
    salary: {
      type: String,
      trim: true,
      default: '',
      maxlength: [80, 'Salary/stipend cannot exceed 80 characters'],
    },
    applicationDate: {
      type: Date,
      required: [true, 'Application date is required'],
      default: Date.now,
    },
    status: {
      type: String,
      enum: {
        values: APPLICATION_STATUSES,
        message: 'Invalid application status',
      },
      default: 'Applied',
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [3000, 'Notes cannot exceed 3000 characters'],
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: function () {
        return [
          {
            status: this.status || 'Applied',
            note: 'Application created',
            changedAt: this.applicationDate || new Date(),
          },
        ];
      },
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Compound indexes for common user-scoped queries and sorting
applicationSchema.index({ user: 1, applicationDate: -1 });
applicationSchema.index({ user: 1, status: 1 });
applicationSchema.index({ user: 1, createdAt: -1 });

export const Application = mongoose.model('Application', applicationSchema);
