import mongoose, { Document, Model } from "mongoose";

export interface IChurch extends Document {
  name: string;
  address: string;
  adminId: any;
  members: any[] | undefined;
}

const schema = new mongoose.Schema<IChurch>(
  {
    name: { type: String, trim: true, default: "" },
    address: {
      type: String,
      trim: true,
      default: "",
    },
    adminId: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
      required: [true, "Owner is required"],
    },
    members: [
      {
        type: mongoose.Schema.ObjectId,
        ref: "User",
        required: false,
      },
    ],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

const Church: Model<IChurch> = mongoose.model<IChurch>("Church", schema);

export default Church;
