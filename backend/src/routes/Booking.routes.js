import { Router } from "express"
import { createBooking } from "../controllers/Booking.controller.js"

const router = Router()

// POST /api/bookings
// Body: { busId, seats: [13, 14], passengerDetails: [{ name, age, gender }] }
router.route("/").post(createBooking)

export default router