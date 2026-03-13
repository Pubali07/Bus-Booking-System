import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import busRoutes from "./routes/busRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => {
  res.send("Bus Booking API is running 🚍");
});

app.use("/api/buses", busRoutes);
app.use("/api/bookings", bookingRoutes);

export { app };