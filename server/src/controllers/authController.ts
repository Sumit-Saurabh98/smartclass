import { Request, Response } from 'express';
import { Student, Teacher } from '../models';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt';
import {
  studentSignupSchema,
  teacherSignupSchema,
  loginSchema,
  StudentSignupInput,
  TeacherSignupInput,
  LoginInput
} from '../utils/validation';

export const studentSignup = async (req: Request, res: Response): Promise<void> => {
  try {
    const validatedData: StudentSignupInput = studentSignupSchema.parse(req.body);

    // Check if user already exists in either Student or Teacher collections
    const existingStudent = await Student.findOne({ email: validatedData.email });
    const existingTeacher = await Teacher.findOne({ email: validatedData.email });

    if (existingStudent || existingTeacher) {
      res.status(400).json({ message: 'User with this email already exists' });
      return;
    }

    // Create student
    const student = new Student(validatedData);
    await student.save();

    res.status(201).json({
      message: 'Student account created successfully',
      user: {
        id: student._id,
        email: student.email,
        role: 'student',
        firstName: student.firstName,
        lastName: student.lastName
      }
    });
  } catch (error) {
    if (error instanceof Error && 'issues' in error) {
      // Zod validation error
      res.status(400).json({ message: 'Validation error', errors: error.issues });
    } else {
      console.error('Student signup error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }
};

export const teacherSignup = async (req: Request, res: Response): Promise<void> => {
  try {
    const validatedData: TeacherSignupInput = teacherSignupSchema.parse(req.body);

    // Check if user already exists in either Student or Teacher collections
    const existingStudent = await Student.findOne({ email: validatedData.email });
    const existingTeacher = await Teacher.findOne({ email: validatedData.email });

    if (existingStudent || existingTeacher) {
      res.status(400).json({ message: 'User with this email already exists' });
      return;
    }

    // Create teacher
    const teacher = new Teacher(validatedData);
    await teacher.save();

    res.status(201).json({
      message: 'Teacher account created successfully',
      user: {
        id: teacher._id,
        email: teacher.email,
        role: 'teacher',
        firstName: teacher.firstName,
        lastName: teacher.lastName
      }
    });
  } catch (error) {
    if (error instanceof Error && 'issues' in error) {
      // Zod validation error
      res.status(400).json({ message: 'Validation error', errors: error.issues });
    } else {
      console.error('Teacher signup error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const validatedData: LoginInput = loginSchema.parse(req.body);

    // Find user by email in both collections
    let user: any = await Student.findOne({ email: validatedData.email });
    let role: 'student' | 'teacher' = 'student';

    if (!user) {
      user = await Teacher.findOne({ email: validatedData.email });
      role = 'teacher';
    }

    if (!user) {
      res.status(401).json({ message: 'Invalid credentials' });
      return;
    }

    // Check password
    const isPasswordValid = await user.comparePassword(validatedData.password);
    if (!isPasswordValid) {
      res.status(401).json({ message: 'Invalid credentials' });
      return;
    }

    // Generate tokens
    const accessToken = generateAccessToken(user._id, role);
    const refreshToken = generateRefreshToken(user._id);

    // Save refresh token to user
    user.refreshToken = refreshToken;
    await user.save();

    // Set refresh token as HTTP-only cookie
    res.cookie('jwt', refreshToken, {
      httpOnly: true,
      secure: process.env['NODE_ENV'] === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.json({
      accessToken,
      user: {
        id: user._id,
        email: user.email,
        role,
        firstName: user.firstName,
        lastName: user.lastName
      }
    });
  } catch (error) {
    if (error instanceof Error && 'issues' in error) {
      // Zod validation error
      res.status(400).json({ message: 'Validation error', errors: error.issues });
    } else {
      console.error('Login error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  }
};

export const refresh = async (req: Request, res: Response): Promise<void> => {
  try {
    const cookies = req.cookies;
    if (!cookies?.['jwt']) {
      res.status(401).json({ message: 'Refresh token required' });
      return;
    }

    const refreshToken = cookies['jwt'];

    // Verify refresh token
    const decoded = verifyRefreshToken(refreshToken);

    // Find user with this refresh token in both collections
    let user: any = await Student.findOne({
      _id: decoded.id,
      refreshToken: refreshToken
    });

    if (!user) {
      user = await Teacher.findOne({
        _id: decoded.id,
        refreshToken: refreshToken
      });
    }

    if (!user) {
      res.status(403).json({ message: 'Invalid refresh token' });
      return;
    }

    // Generate new access token
    const accessToken = generateAccessToken(user._id, user.role || (user instanceof Student ? 'student' : 'teacher'));

    res.json({ accessToken });
  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(403).json({ message: 'Invalid refresh token' });
  }
};

export const logout = async (_req: Request, res: Response): Promise<void> => {
  try {
    // Clear the refresh token cookie
    res.clearCookie('jwt', {
      httpOnly: true,
      secure: process.env['NODE_ENV'] === 'production',
      sameSite: 'strict'
    });

    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Authentication required' });
      return;
    }

    // Query the appropriate collection based on user role
    let user: any;
    if (req.user.role === 'student') {
      user = await Student.findById(req.user.id).select('-password -refreshToken');
    } else {
      user = await Teacher.findById(req.user.id).select('-password -refreshToken');
    }

    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    // Add role to the response
    const userResponse = {
      ...user.toObject(),
      role: req.user.role
    };

    res.json({ user: userResponse });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
