import { Request, Response, NextFunction } from 'express';

export const authorizeRoles = (...allowedRoles: ('student' | 'teacher')[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ message: 'Authentication required' });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        message: `Access denied. Required role: ${allowedRoles.join(' or ')}`
      });
      return;
    }

    next();
  };
};

export const authorizeStudent = authorizeRoles('student');
export const authorizeTeacher = authorizeRoles('teacher');
export const authorizeBoth = authorizeRoles('student', 'teacher');
