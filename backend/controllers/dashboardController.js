import { Application } from '../models/Application.js';
import { Interview } from '../models/Interview.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { APPLICATION_STATUSES, ACTIVE_STATUSES } from '../utils/constants.js';

const getMonthLabels = (monthsBack = 6) => {
  const labels = [];
  const now = new Date();
  for (let i = monthsBack - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleString('en-US', { month: 'short', year: '2-digit' });
    labels.push({ key, label, count: 0, interviews: 0, offers: 0 });
  }
  return labels;
};

export const getStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const sixMonthsAgo = new Date();
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);

  const [
    statusCountsRaw,
    monthlyRaw,
    upcomingInterviewsCount,
    totalInterviewsCount,
    recentAppsForActivity,
    recentInterviewsForActivity,
  ] = await Promise.all([
    Application.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Application.aggregate([
      { $match: { user: userId, applicationDate: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$applicationDate' },
            month: { $month: '$applicationDate' },
          },
          count: { $sum: 1 },
          interviews: {
            $sum: {
              $cond: [{ $in: ['$status', ['Interview', 'Offer']] }, 1, 0],
            },
          },
          offers: {
            $sum: {
              $cond: [{ $eq: ['$status', 'Offer'] }, 1, 0],
            },
          },
        },
      },
    ]),
    Interview.countDocuments({
      user: userId,
      interviewDate: { $gte: startOfToday },
      status: { $in: ['Scheduled', 'Rescheduled'] },
    }),
    Interview.countDocuments({ user: userId }),
    Application.find({ user: userId })
      .sort({ updatedAt: -1 })
      .limit(8)
      .select('companyName jobTitle status statusHistory updatedAt')
      .lean(),
    Interview.find({ user: userId })
      .sort({ updatedAt: -1 })
      .limit(5)
      .populate('application', 'companyName jobTitle')
      .select('round interviewType status interviewDate application updatedAt')
      .lean(),
  ]);

  const statusCountMap = Object.fromEntries(
    APPLICATION_STATUSES.map((status) => [status, 0])
  );
  let totalApplications = 0;

  for (const row of statusCountsRaw) {
    if (row._id in statusCountMap) {
      statusCountMap[row._id] = row.count;
      totalApplications += row.count;
    }
  }

  const inProgress = ACTIVE_STATUSES.reduce(
    (sum, st) => sum + (statusCountMap[st] || 0),
    0
  );
  const offersReceived = statusCountMap.Offer || 0;
  const rejectedApplications = statusCountMap.Rejected || 0;
  const withdrawnApplications = statusCountMap.Withdrawn || 0;

  const byStatus = APPLICATION_STATUSES.map((status) => ({
    status,
    count: statusCountMap[status] || 0,
  }));

  const monthlyActivity = getMonthLabels(6);
  const monthIndex = new Map(monthlyActivity.map((item) => [item.key, item]));

  for (const row of monthlyRaw) {
    const key = `${row._id.year}-${String(row._id.month).padStart(2, '0')}`;
    const entry = monthIndex.get(key);
    if (entry) {
      entry.count = row.count;
      entry.interviews = row.interviews;
      entry.offers = row.offers;
    }
  }

  // Response rate: applications that progressed beyond Applied (excluding Withdrawn)
  const respondedCount =
    (statusCountMap.Assessment || 0) +
    (statusCountMap.Interview || 0) +
    (statusCountMap.Offer || 0) +
    (statusCountMap.Rejected || 0);
  const responseRate =
    totalApplications > 0 ? Math.round((respondedCount / totalApplications) * 100) : 0;

  // Build unified recent activity feed from real MongoDB history
  const activities = [];
  for (const app of recentAppsForActivity) {
    const lastHistory =
      Array.isArray(app.statusHistory) && app.statusHistory.length > 0
        ? app.statusHistory[app.statusHistory.length - 1]
        : null;
    activities.push({
      id: `app-${app._id}`,
      type: 'application',
      title: `${app.companyName} — ${app.jobTitle}`,
      description: lastHistory?.note || `Status: ${app.status}`,
      status: app.status,
      timestamp: lastHistory?.changedAt || app.updatedAt,
      applicationId: app._id,
    });
  }

  for (const interview of recentInterviewsForActivity) {
    if (!interview.application) continue;
    activities.push({
      id: `int-${interview._id}`,
      type: 'interview',
      title: `${interview.round} at ${interview.application.companyName}`,
      description: `${interview.interviewType} · ${interview.status}`,
      status: interview.status,
      timestamp: interview.updatedAt,
      applicationId: interview.application._id,
    });
  }

  activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  res.status(200).json({
    success: true,
    data: {
      summary: {
        totalApplications,
        inProgress,
        interviewsScheduled: upcomingInterviewsCount,
        totalInterviews: totalInterviewsCount,
        offersReceived,
        rejectedApplications,
        withdrawnApplications,
        responseRate,
      },
      byStatus,
      monthlyActivity,
      recentActivity: activities.slice(0, 8),
    },
  });
});

export const getRecentApplications = asyncHandler(async (req, res) => {
  const limit = Math.min(20, Math.max(1, Number(req.query.limit) || 5));

  const applications = await Application.find({ user: req.user._id })
    .sort({ applicationDate: -1, createdAt: -1 })
    .limit(limit)
    .lean();

  res.status(200).json({
    success: true,
    data: { applications },
  });
});

export const getUpcomingInterviews = asyncHandler(async (req, res) => {
  const limit = Math.min(20, Math.max(1, Number(req.query.limit) || 5));
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const interviews = await Interview.find({
    user: req.user._id,
    interviewDate: { $gte: startOfToday },
    status: { $in: ['Scheduled', 'Rescheduled'] },
  })
    .populate('application', 'companyName jobTitle status location jobType')
    .sort({ interviewDate: 1 })
    .limit(limit)
    .lean();

  res.status(200).json({
    success: true,
    data: { interviews },
  });
});
