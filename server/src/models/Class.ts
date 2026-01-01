import mongoose, { Schema } from "mongoose";
export interface IClass extends mongoose.Document {
  name: string;
  topic: string;
  teacherId: mongoose.Types.ObjectId;
  studentIds: mongoose.Types.ObjectId[];
  schedule: {
    dayOfWeek: number;
    startTime: string;
    endTime: string;
  };
  room?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
const classSchema = new Schema<IClass>(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    topic: {
      type: String,
      required: true,
      trim: true
    },

    teacherId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    studentIds: [
      {
        type: Schema.Types.ObjectId,
        ref: "User"
      }
    ],

    schedule: {
      dayOfWeek: {
        type: Number,
        required: true,
        min: 0,
        max: 6
      },
      startTime: {
        type: String,
        required: true,
        match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
      },
      endTime: {
        type: String,
        required: true,
        match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
      }
    },

    room: {
      type: String,
      trim: true
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

export const Class = mongoose.model<IClass>("Class", classSchema);
