import { Request, Response } from "express";
import { Booking } from "../models/Booking.js";
import { Seat } from "../models/Seat.js";

export const createBooking = async (req: Request, res: Response) => {
  try {
    const { bus, seats, passengers, totalPrice } = req.body;

    const booking = await Booking.create({
      bus,
      seats,
      passengers,
      totalPrice,
    });

    await Seat.updateMany(
      { bus, seatNumber: { $in: seats } },
      { $set: { isBooked: true } }
    )

    res.status(201).json({ success: true, booking });
  } catch (error) {
    res.status(500).json({ success: false, message: "Booking failed" });
  }
};

export const getAllBookings = async (req: Request, res: Response) => {
  try {
    const bookings = await Booking.find()
      .populate("bus")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, bookings });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch bookings" });
  }
};
