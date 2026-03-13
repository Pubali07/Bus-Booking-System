import { Request, Response } from "express";
import { Bus } from "../models/Bus.js";
import { Seat } from "../models/Seat.js";
import { Booking } from "../models/Booking.js";

export const getAllBuses = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { departureCity, arrivalCity, seatType, isAC } = req.query;

    const filter: Record<string, unknown> = {};
    if (departureCity) filter.departureCity = departureCity;
    if (arrivalCity) filter.arrivalCity = arrivalCity;
    if (seatType) filter.seatType = seatType;
    if (isAC === "true" || isAC === "false") filter.isAC = isAC === "true";

    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 10;
    
    const skip = (page - 1) * pageSize;
    
    const totalBuses = await Bus.countDocuments(filter);
    
    const buses = await Bus.find(filter)
      .skip(skip)
      .limit(pageSize);
    
    const totalPages = Math.ceil(totalBuses / pageSize);
    
    res.status(200).json({
      success: true,
      buses,
      totalPages,
      totalBuses
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching buses" });
  }
};

export const getBusById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const bus = await Bus.findById(req.params.id);

    if (!bus) {
      res.status(404).json({ message: "Bus not found" });
      return;
    }

    const seats = await Seat.find({ bus: bus._id });

    res.status(200).json({ bus, seats });
  } catch (error) {
    res.status(500).json({ message: "Error fetching bus" });
  }
};

export const createBus = async (req: Request, res: Response): Promise<void> => {
  try {
    const bus = await Bus.create(req.body);

    const COLS = 4;
    const seats: {
      bus: unknown;
      seatNumber: number;
      row: number;
      column: number;
    }[] = [];

    for (let i = 0; i < bus.totalSeats; i++) {
      const seatNumber = i + 1;
      const row = Math.floor(i / COLS) + 1;
      const colInRow = i % COLS;

      const column = colInRow + 1;

      seats.push({ bus: bus._id, seatNumber, row, column });
    }

    await Seat.insertMany(seats);

    res.status(201).json({
      success: true,
      bus,
      message: `Bus created with ${bus.totalSeats} seats (${Math.ceil(bus.totalSeats / COLS)} rows × ${COLS} cols)`,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Bus creation failed" });
  }
};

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

    res.status(201).json({ success: true, booking });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Booking failed" });
  }
};
