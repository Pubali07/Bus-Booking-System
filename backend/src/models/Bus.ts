import mongoose, { Schema, Document } from "mongoose";

export interface IBus extends Document {
  name: string;
  departureCity: string;
  arrivalCity: string;
  departureTime: string;
  arrivalTime: string;
  price: number;
  seatType: "normal" | "semi-sleeper" | "sleeper";
  isAC: boolean;
  totalSeats: number;
  availableSeats: number;
}

const busSchema: Schema<IBus> = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    departureCity: {
      type: String,
      required: true,
    },
    arrivalCity: {
      type: String,
      required: true,
    },
    departureTime: {
      type: String,
      required: true,
    },
    arrivalTime: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    seatType: {
      type: String,
      enum: ["normal", "semi-sleeper", "sleeper"],
      required: true,
    },
    isAC: {
      type: Boolean,
      default: false,
    },
    totalSeats: {
      type: Number,
      default: 40,
    },
    availableSeats: {
      type: Number,
      default: 40,
    },
  },
  { timestamps: true }
);

export const Bus = mongoose.model<IBus>("Bus", busSchema);