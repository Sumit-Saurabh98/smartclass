import mongoose, {
  Document,
  Schema,
  CallbackWithoutResultAndOptionalError,
} from "mongoose";
import bcrypt from "bcryptjs";

export interface IUser extends Document {
  username: string;
  email: string;
  password: string;
  role: "student" | "teacher";
  refreshToken?: string;
  comparePassword(candidatePassword: string): Promise<boolean>;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    role: {
      type: String,
      required: true,
      enum: ["student", "teacher"],
    },
    refreshToken: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
    discriminatorKey: "role",
  }
);

// Hash password before saving
(userSchema as any).pre(
  "save",
  async function (this: IUser, next: CallbackWithoutResultAndOptionalError) {
    if (!this.isModified("password")) return next();

    try {
      const salt = await bcrypt.genSalt(10);
      this.password = await bcrypt.hash(this.password, salt);
      next();
    } catch (error) {
      next(error as Error);
    }
  }
);

// Compare password method
userSchema.method(
  "comparePassword",
  async function (candidatePassword: string): Promise<boolean> {
    const user = this as IUser;
    return bcrypt.compare(candidatePassword, user.password);
  }
);

export const User = mongoose.model<IUser>("User", userSchema);
