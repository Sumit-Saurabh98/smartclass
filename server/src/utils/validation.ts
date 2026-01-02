import { z } from 'zod';

// Student signup schema
export const studentSignupSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  studentId: z.string().min(1, 'Student ID is required'),
  grade: z.string().min(1, 'Grade is required')
});

// Teacher signup schema
export const teacherSignupSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  teacherId: z.string().min(1, 'Teacher ID is required'),
  department: z.string().min(1, 'Department is required'),
  subjects: z.array(z.string()).min(1, 'At least one subject is required')
});

// Login schema (same for both student and teacher)
export const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required')
});

// Type exports
export type StudentSignupInput = z.infer<typeof studentSignupSchema>;
export type TeacherSignupInput = z.infer<typeof teacherSignupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
