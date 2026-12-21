import { Interview } from '../models/Interview.js';
import { Application } from '../models/Application.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getInterviews = asyncHandler(async (req, res) => {
  const { status = 'All', type = 'All', applicationId, scope } = req.query;

  const filter = { user: req.user._id };

  if (status && status !== 'All') {
    filter.status = status;
  }
  if (type && type !== 'All') {
    filter.interviewType = type;
  }
  if (applicationId) {
    filter.application = applicationId;
  }

  if (scope === 'upcoming') {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    filter.interviewDate = { $gte: startOfToday };
    filter.status = { $in: ['Scheduled', 'Rescheduled'] };
  } else if (scope === 'completed') {
    filter.status = 'Completed';
  } else if (scope === 'past') {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    filter.$or = [
      { status: { $in: ['Completed', 'Cancelled'] } },
      { interviewDate: { $lt: startOfToday } },
    ];
  }

  const sortOrder = scope === 'upcoming' ? { interviewDate: 1 } : { interviewDate: -1 };

  const interviews = await Interview.find(filter)
    .populate('application', 'companyName jobTitle status location jobType')
    .sort(sortOrder);

  res.status(200).json({
    success: true,
    data: { interviews },
  });
});

export const createInterview = asyncHandler(async (req, res, next) => {
  const {
    application: applicationId,
    round,
    interviewType,
    interviewDate,
    interviewTime,
    meetingLink,
    notes,
    status = 'Scheduled',
  } = req.body;

  // Verify the linked application exists and belongs to the authenticated user
  const application = await Application.findOne({
    _id: applicationId,
    user: req.user._id,
  });

  if (!application) {
    return next(
      new AppError('Selected application was not found or you do not have access to it.', 404)
    );
  }

  const interview = await Interview.create({
    user: req.user._id,
    application: application._id,
    round,
    interviewType: interviewType || 'Technical',
    interviewDate: new Date(interviewDate),
    interviewTime: interviewTime || '',
    meetingLink: meetingLink || '',
    notes: notes || '',
    status,
  });

  // Automatically advance status to Interview when still in Applied/Assessment
  if (
    status === 'Scheduled' &&
    ['Applied', 'Assessment'].includes(application.status)
  ) {
    const previous = application.status;
    application.status = 'Interview';
    application.statusHistory.push({
      status: 'Interview',
      note: `${round} scheduled (${interviewType || 'Technical'}) — moved from ${previous}`,
      changedAt: new Date(),
    });
    await application.save();
  }

  const populated = await Interview.findById(interview._id).populate(
    'application',
    'companyName jobTitle status location jobType'
  );

  res.status(201).json({
    success: true,
    message: 'Interview scheduled successfully.',
    data: { interview: populated },
  });
});

export const getInterviewById = asyncHandler(async (req, res, next) => {
  const interview = await Interview.findOne({
    _id: req.params.id,
    user: req.user._id,
  }).populate('application', 'companyName jobTitle status location jobType salary');

  if (!interview) {
    return next(new AppError('Interview not found.', 404));
  }

  res.status(200).json({
    success: true,
    data: { interview },
  });
});

export const updateInterview = asyncHandler(async (req, res, next) => {
  const interview = await Interview.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!interview) {
    return next(new AppError('Interview not found.', 404));
  }

  // If reassigning interview to a different application, verify ownership
  if (req.body.application && req.body.application !== String(interview.application)) {
    const targetApp = await Application.findOne({
      _id: req.body.application,
      user: req.user._id,
    });
    if (!targetApp) {
      return next(new AppError('Target application not found or unauthorized.', 404));
    }
    interview.application = targetApp._id;
  }

  const allowedFields = [
    'round',
    'interviewType',
    'interviewDate',
    'interviewTime',
    'meetingLink',
    'notes',
    'status',
  ];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      interview[field] =
        field === 'interviewDate' ? new Date(req.body[field]) : req.body[field];
    }
  }

  await interview.save();

  const populated = await Interview.findById(interview._id).populate(
    'application',
    'companyName jobTitle status location jobType'
  );

  res.status(200).json({
    success: true,
    message: 'Interview updated successfully.',
    data: { interview: populated },
  });
});

export const deleteInterview = asyncHandler(async (req, res, next) => {
  const interview = await Interview.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!interview) {
    return next(new AppError('Interview not found.', 404));
  }

  res.status(200).json({
    success: true,
    message: 'Interview deleted successfully.',
    data: { id: interview._id },
  });
});
