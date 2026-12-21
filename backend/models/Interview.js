import mongoose from 'mongoose';
import { INTERVIEW_TYPES, INTERVIEW_STATUSES } from '../utils/constants.js';

const interviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Interview must belong to a user'],
      index: true,
    },
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: [true, 'Interview must be linked to an application'],
      index: true,
    },
    round: {
      type: String,
      required: [true, 'Interview round is required'],
      trim: true,
      maxlength: [100, 'Interview round cannot exceed 100 characters'],
    },
    interviewType: {
      type: String,
      enum: {
        values: INTERVIEW_TYPES,
        message: 'Interview type must be Technical, HR, Managerial, or Online Assessment',
      },
      default: 'Technical',
    },
    interviewDate: {
      type: Date,
      required: [true, 'Interview date is required'],
    },
    interviewTime: {
      type: String,
      trim: true,
      default: '',
      maxlength: [30, 'Interview time cannot exceed 30 characters'],
    },
    meetingLink: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Meeting link cannot exceed 500 characters'],
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Notes cannot exceed 2000 characters'],
    },
    status: {
      type: String,
      enum: {
        values: INTERVIEW_STATUSES,
        message: 'Invalid interview status',
      },
      default: 'Scheduled',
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

interviewSchema.index({ user: 1, interviewDate: 1 });
interviewSchema.index({ user: 1, status: 1, interviewDate: 1 });

export const Interview = mongoose.model('Interview', interviewSchema);
