import { Router } from "express"
import { searchBuses, getBusById } from "../controllers/Bus.controller.js"

const router = Router()

// GET /api/buses?departureCity=Bangalore&arrivalCity=Chennai&date=2024-09-25
// Optional filters: seatType, isAC, departureSlot, page, pageSize
router.route("/").get(searchBuses)

// GET /api/buses/:busId
// Returns full bus details including the seat layout grid
router.route("/:busId").get(getBusById)

export default router