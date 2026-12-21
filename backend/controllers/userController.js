import { User } from '../models/User.js';
import { Application } from '../models/Application.js';
import { Interview } from '../models/Interview.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getProfile = asyncHandler(async (req, res) => {
  const [applicationsCount, interviewsCount, offersCount] = await Promise.all([
    Application.countDocuments({ user: req.user._id }),
    Interview.countDocuments({ user: req.user._id }),
    Application.countDocuments({ user: req.user._id, status: 'Offer' }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      user: req.user,
      stats: {
        applicationsCount,
        interviewsCount,
        offersCount,
      },
    },
  });
});

export const updateProfile = asyncHandler(async (req, res, next) => {
  const { name, email } = req.body;

  const user = await User.findById(req.user._id);
  if (!user) {
    return next(new AppError('User not found.', 404));
  }

  if (email && email !== user.email) {
    const existing = await User.findOne({ email, _id: { $ne: user._id } });
    if (existing) {
      return next(new AppError('That email address is already registered to another account.', 409));
    }
    user.email = email;
  }

  if (name !== undefined) {
    user.name = name;
  }

  await user.save();

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    data: { user: user.toJSON() },
  });
});

export const changePassword = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    return next(new AppError('User not found.', 404));
  }

  const isCurrentValid = await user.comparePassword(currentPassword);
  if (!isCurrentValid) {
    return next(new AppError('Current password is incorrect.', 400));
  }

  const isSame = await user.comparePassword(newPassword);
  if (isSame) {
    return next(new AppError('New password must be different from your current password.', 400));
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password changed successfully.',
  });
});
