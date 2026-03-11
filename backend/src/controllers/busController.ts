import { Request, Response } from "express"
import { Bus } from "../models/Bus.js"
import { Seat } from "../models/Seat.js"


export const getAllBuses = async (req: Request, res: Response) => {
  try {

    const { departureCity, arrivalCity, seatType, isAC } = req.query

    const filter: any = {}

    if (departureCity) filter.departureCity = departureCity
    if (arrivalCity) filter.arrivalCity = arrivalCity
    if (seatType) filter.seatType = seatType
    if (isAC) filter.isAC = isAC === "true"

    const buses = await Bus.find(filter)

    res.status(200).json({
      success: true,
      buses
    })

  } catch (error) {

    res.status(500).json({
      success: false,
      message: "Error fetching buses"
    })

  }
}



export const getBusById = async (req: Request, res: Response) => {
  try {

    const bus = await Bus.findById(req.params.id)

    if (!bus) {
      return res.status(404).json({
        message: "Bus not found"
      })
    }

    res.status(200).json(bus)

  } catch (error) {

    res.status(500).json({
      message: "Error fetching bus"
    })

  }
}



export const createBus = async (req: Request, res: Response): Promise<void> => {
  try {

    const bus = await Bus.create(req.body)

    const seats: { bus: any; seatNumber: number }[] = []

    for (let i = 1; i <= bus.totalSeats; i++) {
      seats.push({
        bus: bus._id,
        seatNumber: i
      })
    }

    await Seat.insertMany(seats)

    res.status(201).json({
      success: true,
      bus,
      message: "Bus created and seats generated"
    })

  } catch (error) {

    console.error(error)

    res.status(500).json({
      success: false,
      message: "Bus creation failed"
    })

  }
}