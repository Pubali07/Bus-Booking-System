import express from "express"
import { getAllBuses, getBusById, createBus } from "../controllers/busController.js"

const router = express.Router()

router.get("/", getAllBuses)
router.get("/:id", getBusById)
router.post("/", createBus)

export default router