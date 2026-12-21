import { Application } from '../models/Application.js';
import { Interview } from '../models/Interview.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const SORT_MAP = {
  newest: { applicationDate: -1, createdAt: -1 },
  oldest: { applicationDate: 1, createdAt: 1 },
  company_asc: { companyName: 1, applicationDate: -1 },
  company_desc: { companyName: -1, applicationDate: -1 },
  updated: { updatedAt: -1 },
};

export const getApplications = asyncHandler(async (req, res) => {
  const {
    search = '',
    status = 'All',
    jobType = 'All',
    employmentType = 'All',
    sort = 'newest',
    page = 1,
    limit = 10,
  } = req.query;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 10));

  const filter = { user: req.user._id };

  if (status && status !== 'All') {
    filter.status = status;
  }
  if (jobType && jobType !== 'All') {
    filter.jobType = jobType;
  }
  if (employmentType && employmentType !== 'All') {
    filter.employmentType = employmentType;
  }
  if (search.trim()) {
    const safeSearch = escapeRegex(search.trim());
    filter.$or = [
      { companyName: { $regex: safeSearch, $options: 'i' } },
      { jobTitle: { $regex: safeSearch, $options: 'i' } },
      { location: { $regex: safeSearch, $options: 'i' } },
    ];
  }

  const sortOrder = SORT_MAP[sort] || SORT_MAP.newest;
  const skip = (pageNum - 1) * limitNum;

  const [applications, total] = await Promise.all([
    Application.find(filter)
      .sort(sortOrder)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Application.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      applications,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    },
  });
});

export const createApplication = asyncHandler(async (req, res) => {
  const {
    companyName,
    jobTitle,
    companyWebsite,
    jobUrl,
    location,
    jobType,
    employmentType,
    salary,
    applicationDate,
    status = 'Applied',
    description,
    notes,
  } = req.body;

  const appDate = applicationDate ? new Date(applicationDate) : new Date();

  const application = await Application.create({
    user: req.user._id,
    companyName,
    jobTitle,
    companyWebsite: companyWebsite || '',
    jobUrl: jobUrl || '',
    location: location || '',
    jobType: jobType || 'Remote',
    employmentType: employmentType || 'Full-time',
    salary: salary || '',
    applicationDate: appDate,
    status,
    description: description || '',
    notes: notes || '',
    statusHistory: [
      {
        status,
        note: 'Application added to CareerTrack',
        changedAt: appDate,
      },
    ],
  });

  res.status(201).json({
    success: true,
    message: 'Application created successfully.',
    data: { application },
  });
});

export const getApplicationById = asyncHandler(async (req, res, next) => {
  const application = await Application.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!application) {
    return next(new AppError('Application not found.', 404));
  }

  const interviews = await Interview.find({
    application: application._id,
    user: req.user._id,
  }).sort({ interviewDate: 1 });

  res.status(200).json({
    success: true,
    data: {
      application,
      interviews,
    },
  });
});

export const updateApplication = asyncHandler(async (req, res, next) => {
  const application = await Application.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!application) {
    return next(new AppError('Application not found.', 404));
  }

  const allowedFields = [
    'companyName',
    'jobTitle',
    'companyWebsite',
    'jobUrl',
    'location',
    'jobType',
    'employmentType',
    'salary',
    'applicationDate',
    'description',
    'notes',
  ];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      application[field] =
        field === 'applicationDate' && req.body[field]
          ? new Date(req.body[field])
          : req.body[field];
    }
  }

  // Record status change in statusHistory when status is modified via edit form
  if (req.body.status && req.body.status !== application.status) {
    application.status = req.body.status;
    application.statusHistory.push({
      status: req.body.status,
      note: req.body.statusNote || `Status updated to ${req.body.status}`,
      changedAt: new Date(),
    });
  }

  await application.save();

  res.status(200).json({
    success: true,
    message: 'Application updated successfully.',
    data: { application },
  });
});

export const updateApplicationStatus = asyncHandler(async (req, res, next) => {
  const { status, note } = req.body;

  const application = await Application.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!application) {
    return next(new AppError('Application not found.', 404));
  }

  const previousStatus = application.status;
  application.status = status;
  application.statusHistory.push({
    status,
    note: note || (previousStatus === status ? `Updated note on ${status}` : `Moved from ${previousStatus} to ${status}`),
    changedAt: new Date(),
  });

  await application.save();

  res.status(200).json({
    success: true,
    message: `Status updated to ${status}.`,
    data: { application },
  });
});

export const deleteApplication = asyncHandler(async (req, res, next) => {
  const application = await Application.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!application) {
    return next(new AppError('Application not found.', 404));
  }

  // Remove interviews linked to the deleted application to avoid orphaned records
  await Interview.deleteMany({
    application: application._id,
    user: req.user._id,
  });

  res.status(200).json({
    success: true,
    message: 'Application and associated interviews deleted successfully.',
    data: { id: application._id },
  });
});
