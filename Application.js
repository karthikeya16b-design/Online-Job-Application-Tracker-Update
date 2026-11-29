import mongoose from 'mongoose';

export const APPLICATION_STATUSES = [
  'Saved',
  'Applied',
  'Shortlisted',
  'Interview',
  'Selected',
  'Rejected',
];

const applicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [100, 'Company name cannot exceed 100 characters'],
    },
    position: {
      type: String,
      required: [true, 'Job position is required'],
      trim: true,
      maxlength: [100, 'Position cannot exceed 100 characters'],
    },
    location: {
      type: String,
      default: '',
      trim: true,
      maxlength: [100, 'Location cannot exceed 100 characters'],
    },
    status: {
      type: String,
      enum: {
        values: APPLICATION_STATUSES,
        message: '{VALUE} is not a valid status',
      },
      default: 'Saved',
    },
    date: {
      type: String,
      default: '',
    },
    interview: {
      type: String,
      default: 'Not Scheduled',
    },
    notes: {
      type: String,
      default: '',
      trim: true,
    },
    salary: {
      type: String,
      default: '',
      trim: true,
    },
    jobUrl: {
      type: String,
      default: '',
      trim: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Application', applicationSchema);
