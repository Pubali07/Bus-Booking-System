import { Request, Response } from "express";
import { Bus } from "../models/Bus.js";
import { Seat } from "../models/Seat.js";

// ─────────────────────────────────────────
// GET /api/buses
// ─────────────────────────────────────────
export const getAllBuses = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { departureCity, arrivalCity, seatType, isAC } = req.query;

    const filter: Record<string, unknown> = {};
    if (departureCity) filter.departureCity = departureCity;
    if (arrivalCity)   filter.arrivalCity   = arrivalCity;
    if (seatType)      filter.seatType      = seatType;
    if (isAC === "true" || isAC === "false") filter.isAC = isAC === "true";

    const page     = Number(req.query.page)     || 1;
    const pageSize = Number(req.query.pageSize) || 10;
    const skip     = (page - 1) * pageSize;

    const totalBuses = await Bus.countDocuments(filter);
    const totalPages = Math.ceil(totalBuses / pageSize);
    const buses      = await Bus.find(filter).skip(skip).limit(pageSize);

    // Response shape matches assignment spec exactly
    res.status(200).json({
      page,
      pageSize,
      totalPages,
      totalBuses,
      buses,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching buses" });
  }
};

// ─────────────────────────────────────────
// GET /api/buses/:id
// ─────────────────────────────────────────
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

// ─────────────────────────────────────────
// POST /api/buses  (manual seeding via Postman)
// ─────────────────────────────────────────
export const createBus = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    // Set availableSeats = totalSeats on creation
    const busData = {
      ...req.body,
      availableSeats: req.body.totalSeats ?? req.body.availableSeats ?? 40,
    };

    const bus = await Bus.create(busData);

    const COLS = 4;
    const seats: {
      bus: unknown;
      seatNumber: number;
      row: number;
      column: number;
    }[] = [];

    for (let i = 0; i < bus.totalSeats; i++) {
      const seatNumber = i + 1;
      const row        = Math.floor(i / COLS) + 1;
      const column     = (i % COLS) + 1;
      seats.push({ bus: bus._id, seatNumber, row, column });
    }

    await Seat.insertMany(seats);

    res.status(201).json({
      success: true,
      bus,
      message: `Bus created with ${bus.totalSeats} seats`,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Bus creation failed" });
  }
};