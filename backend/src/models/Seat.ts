import mongoose, { Schema, Document, Types } from "mongoose";

export interface ISeat extends Document {
  bus: Types.ObjectId;
  seatNumber: number;
  row?: number;
  column?: number;
  isBooked: boolean;
}

const seatSchema: Schema<ISeat> = new Schema({
  bus: {
    type: Schema.Types.ObjectId,
    ref: "Bus",
    required: true,
  },

  seatNumber: {
    type: Number,
    required: true,
  },

  row: {
    type: Number,
  },

  column: {
    type: Number,
  },

  isBooked: {
    type: Boolean,
    default: false,
  },
});

export const Seat = mongoose.model<ISeat>("Seat", seatSchema);
