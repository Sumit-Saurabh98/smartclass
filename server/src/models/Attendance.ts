import mongoose, { Document, Schema } from 'mongoose';

export interface IAttendance extends Document {
  classId: mongoose.Types.ObjectId;
  studentId: mongoose.Types.ObjectId;
  date: Date;
  status: 'present' | 'absent';
  createdAt: Date;
  updatedAt: Date;
}

const attendanceSchema = new Schema<IAttendance>({
  classId: {
    type: Schema.Types.ObjectId,
    ref: 'Class',
    required: true
  },
  studentId: {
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
    enum: ['present', 'absent'],
    default: 'absent'
  }
}, {
  timestamps: true
});

// Compound indexes for efficient queries
attendanceSchema.index({ classId: 1, date: 1 }); // Find attendance for a class on a specific date
attendanceSchema.index({ studentId: 1, date: 1 }); // Find student's attendance on a specific date
attendanceSchema.index({ classId: 1, studentId: 1, date: 1 }, { unique: true }); // One attendance 
attendanceSchema.index({ date: 1 });


export const Attendance = mongoose.model<IAttendance>('Attendance', attendanceSchema);
