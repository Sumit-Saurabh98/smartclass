import mongoose, { Document, Schema, CallbackWithoutResultAndOptionalError } from 'mongoose';

export interface IAttendance extends Document {
  class: mongoose.Types.ObjectId;
  student: mongoose.Types.ObjectId;
  date: Date;
  status: 'present' | 'absent' | 'late' | 'excused';
  markedBy: mongoose.Types.ObjectId; // Teacher who marked attendance
  markedAt: Date;
  notes?: string;
  sessionStartTime?: Date;
  sessionEndTime?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const attendanceSchema = new Schema<IAttendance>({
  class: {
    type: Schema.Types.ObjectId,
    ref: 'Class',
    required: true
  },
  student: {
    type: Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    required: true,
    enum: ['present', 'absent', 'late', 'excused'],
    default: 'present'
  },
  markedBy: {
    type: Schema.Types.ObjectId,
    ref: 'Teacher',
    required: true
  },
  markedAt: {
    type: Date,
    default: Date.now
  },
  notes: {
    type: String,
    trim: true
  },
  sessionStartTime: {
    type: Date
  },
  sessionEndTime: {
    type: Date
  }
}, {
  timestamps: true
});

// Compound indexes for efficient queries
attendanceSchema.index({ class: 1, date: 1 }); // Find attendance for a class on a specific date
attendanceSchema.index({ student: 1, date: 1 }); // Find student's attendance on a specific date
attendanceSchema.index({ class: 1, student: 1, date: 1 }, { unique: true }); // One attendance record per student per class per date
attendanceSchema.index({ markedBy: 1 });
attendanceSchema.index({ date: 1 });

// Virtual for getting attendance percentage
attendanceSchema.virtual('isLate').get(function() {
  return this.status === 'late';
});

attendanceSchema.virtual('isPresent').get(function() {
  return this.status === 'present';
});

attendanceSchema.virtual('isAbsent').get(function() {
  return this.status === 'absent' || this.status === 'excused';
});

// Pre-save middleware to set session times if not provided
(attendanceSchema as any).pre('save', function(this: IAttendance, next: CallbackWithoutResultAndOptionalError) {
  if (!this.sessionStartTime) {
    // Set to current time if not provided
    this.sessionStartTime = new Date();
  }
  next();
});

export const Attendance = mongoose.model<IAttendance>('Attendance', attendanceSchema);
