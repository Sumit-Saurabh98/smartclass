import mongoose, { Document, Schema, CallbackWithoutResultAndOptionalError } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IStudent extends Document {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  studentId: string;
  grade: string;
  enrolledClasses: mongoose.Types.ObjectId[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const studentSchema = new Schema<IStudent>({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  studentId: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  grade: {
    type: String,
    required: true,
    trim: true
  },
  enrolledClasses: [{
    type: Schema.Types.ObjectId,
    ref: 'Class',
    default: []
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Hash password before saving
(studentSchema as any).pre('save', async function(this: IStudent, next: CallbackWithoutResultAndOptionalError) {
  if (!this.isModified('password')) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error as Error);
  }
});

// Compare password method
studentSchema.method('comparePassword', async function(candidatePassword: string): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
});

// Indexes
studentSchema.index({ email: 1 });
studentSchema.index({ studentId: 1 });
studentSchema.index({ grade: 1 });

export const Student = mongoose.model<IStudent>('Student', studentSchema);
