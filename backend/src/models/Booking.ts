import mongoose, { Schema, Document, Types } from "mongoose";

interface Passenger {
  name: string;
  age: number;
  gender: string;
}

export interface IBooking extends Document {
  bus: Types.ObjectId;
  seats: number[];
  passengers: Passenger[];
  totalPrice: number;
}

const bookingSchema: Schema<IBooking> = new Schema(
  {
    bus: {
      type: Schema.Types.ObjectId,
      ref: "Bus",
      required: true,
    },

    seats: [
      {
        type: Number,
        required: true,
      },
    ],

    passengers: [
      {
        name: String,
        age: Number,
        gender: String,
      },
    ],

    totalPrice: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true }
);

export const Booking = mongoose.model<IBooking>("Booking", bookingSchema);
