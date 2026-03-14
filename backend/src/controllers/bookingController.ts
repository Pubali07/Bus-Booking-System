import { Request, Response } from "express";
import { Booking } from "../models/Booking.js";
import { Seat } from "../models/Seat.js";
import { Bus } from "../models/Bus.js";

export const createBooking = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { bus, seats, passengers, totalPrice } = req.body;

    if (
      !bus ||
      !seats?.length ||
      !passengers?.length ||
      totalPrice === undefined
    ) {
      res
        .status(400)
        .json({ success: false, message: "Missing required fields" });
      return;
    }

    const seatDocs = await Seat.find({ bus, seatNumber: { $in: seats } });

    const alreadyBooked = seatDocs
      .filter((s) => s.isBooked)
      .map((s) => s.seatNumber);

    if (alreadyBooked.length > 0) {
      res.status(409).json({
        success: false,
        message: `Seat(s) ${alreadyBooked.join(", ")} are no longer available`,
      });
      return;
    }

    const booking = await Booking.create({
      bus,
      seats,
      passengers,
      totalPrice,
    });

    await Seat.updateMany(
      { bus, seatNumber: { $in: seats } },
      { $set: { isBooked: true } }
    );

    await Bus.findByIdAndUpdate(bus, {
      $inc: { availableSeats: -seats.length },
    });

    res.status(201).json({
      message: "Booking successful",
      id: booking._id,
      seatsBooked: seats,
      totalPrice,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Booking failed" });
  }
};

export const getAllBookings = async (
  req: Request,
  res: Response
): Promise<void> => {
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
