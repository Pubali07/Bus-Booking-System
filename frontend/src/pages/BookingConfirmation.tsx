import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { api } from "../services/api";
import { assets } from "../assets/assets";
import type { Bus } from "../types/bus";

interface Passenger {
  name: string;
  age: string;
  gender: string;
}

interface LocationState {
  selectedSeats: number[];
  totalPrice: number;
  busId: string;
  bus: Bus;
}

type BookingStatus = "form" | "loading" | "success" | "error";

const GENDERS = ["Male", "Female", "Other"] as const;

const emptyPassenger = (): Passenger => ({ name: "", age: "", gender: "" });

const BookingConfirmation: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const state = location.state as LocationState | null;

  useEffect(() => {
    if (!state) navigate("/", { replace: true });
  }, [state, navigate]);

  const {
    selectedSeats = [],
    totalPrice = 0,
    bus = null,
  } = state ?? ({} as Partial<LocationState>);

  const [passengers, setPassengers] = useState<Passenger[]>(() =>
    (selectedSeats ?? []).map(() => emptyPassenger())
  );

  const [status, setStatus] = useState<BookingStatus>("form");
  const [bookingId, setBookingId] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [touched, setTouched] = useState<boolean>(false);


  const isPassengerValid = (p: Passenger) =>
    p.name.trim().length >= 2 &&
    p.age.trim() !== "" &&
    Number(p.age) >= 1 &&
    Number(p.age) <= 120 &&
    p.gender !== "";

  const allValid = passengers.every(isPassengerValid);

  const updatePassenger = (
    idx: number,
    field: keyof Passenger,
    value: string
  ) => {
    setPassengers((prev) => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], [field]: value };
      return copy;
    });
  };

  const handleSubmit = async () => {
    setTouched(true);
    if (!allValid) return;

    setStatus("loading");
    try {
      const res = await api.post("/bookings", {
        bus: id,
        seats: selectedSeats,
        passengers: passengers.map((p) => ({
          name: p.name.trim(),
          age: Number(p.age),
          gender: p.gender,
        })),
        totalPrice,
      });
      setBookingId(res.data.booking._id ?? res.data.booking.id ?? "");
      setStatus("success");
    } catch {
      setErrorMsg("Booking failed. Please try again.");
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="min-h-screen bg-linear-to-br from-indigo-50 via-white to-emerald-50 flex flex-col items-center justify-center px-4 py-12">
        <div className="relative mb-8">
          <div className="w-28 h-28 rounded-full bg-emerald-100 flex items-center justify-center animate-bounce">
            <div className="w-20 h-20 rounded-full bg-emerald-200 flex items-center justify-center">
              <div className="w-14 h-14 rounded-full bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-300">
                <svg
                  className="w-8 h-8 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={3}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div className="absolute inset-0 rounded-full border-4 border-emerald-200 animate-ping opacity-30" />
        </div>

        <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">
          Booking Confirmed!
        </h1>
        <p className="text-slate-500 text-sm mt-2 mb-8 text-center max-w-sm">
          Your seats are reserved. Have a safe journey 🚌
        </p>

        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
          <div className="bg-indigo-600 px-7 py-4 flex items-center justify-between">
            <div>
              <p className="text-indigo-200 text-[10px] font-extrabold uppercase tracking-widest">
                Booking ID
              </p>
              <p className="text-white font-mono font-bold text-sm mt-0.5 truncate max-w-50">
                {bookingId || "—"}
              </p>
            </div>
            <span className="text-3xl">🎟️</span>
          </div>

          <div className="flex items-center">
            <div className="w-5 h-5 rounded-full bg-slate-50 -ml-2.5 shrink-0" />
            <div className="flex-1 border-t-2 border-dashed border-slate-200 mx-1" />
            <div className="w-5 h-5 rounded-full bg-slate-50 -mr-2.5 shrink-0" />
          </div>

          <div className="px-7 py-5 space-y-4">
            <div className="flex justify-between">
              <div>
                <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                  From
                </p>
                <p className="text-slate-800 font-bold text-sm mt-0.5">
                  {bus?.departureCity ?? "—"}
                </p>
              </div>
              <div className="flex items-center gap-1 text-slate-300 text-xl">
                →
              </div>
              <div className="text-right">
                <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                  To
                </p>
                <p className="text-slate-800 font-bold text-sm mt-0.5">
                  {bus?.arrivalCity ?? "—"}
                </p>
              </div>
            </div>

            <div className="flex gap-6 flex-wrap">
              <div>
                <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                  Departure
                </p>
                <p className="text-slate-700 font-semibold text-sm mt-0.5">
                  {bus?.departureTime ?? "—"}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                  Arrival
                </p>
                <p className="text-slate-700 font-semibold text-sm mt-0.5">
                  {bus?.arrivalTime ?? "—"}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                  Bus
                </p>
                <p className="text-slate-700 font-semibold text-sm mt-0.5">
                  {bus?.name ?? "—"}
                </p>
              </div>
            </div>

            <div>
              <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5">
                Seats
              </p>
              <div className="flex flex-wrap gap-1.5">
                {selectedSeats.map((n) => (
                  <span
                    key={n}
                    className="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-bold"
                  >
                    {n}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex justify-between items-center border-t border-dashed border-slate-200 pt-4 mt-2">
              <p className="text-slate-500 text-sm font-semibold">Total Paid</p>
              <p className="text-indigo-600 font-extrabold text-2xl">
                ₹{totalPrice}
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={() => navigate("/")}
          className="mt-8 flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white text-sm font-bold rounded-xl shadow-lg shadow-indigo-200 transition-all cursor-pointer border-0"
        >
          Back to Home
        </button>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-red-100 flex items-center justify-center text-3xl">
          ⚠️
        </div>
        <p className="text-red-500 font-semibold text-sm text-center max-w-xs">
          {errorMsg}
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => setStatus("form")}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-sm font-bold rounded-xl cursor-pointer border-0 transition-all"
          >
            Try Again
          </button>
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl cursor-pointer border-0 transition-all"
          >
            <img
              src={assets.arrow_icon}
              alt=""
              className="w-4 h-4 brightness-[10] rotate-180"
            />
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-5xl mx-auto px-6 py-7">
        <div className="bg-white border border-slate-200 rounded-2xl px-7 py-5 mb-5 shadow-sm">
          <h2 className="font-extrabold text-slate-800 text-lg mb-4">
            Journey Summary
          </h2>
          <div className="flex flex-wrap gap-8">
            <div>
              <p className="font-bold text-slate-800 text-base">{bus?.name}</p>
              <p className="text-slate-500 text-xs mt-1">
                {bus?.isAC ? "❄ AC" : "🌀 Non-AC"} · {bus?.seatType}
              </p>
            </div>
            <div className="flex items-start gap-2">
              <img
                src={assets.location_icon_colored}
                alt=""
                className="w-4 h-4 mt-0.5 shrink-0"
              />
              <div>
                <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                  Route
                </p>
                <p className="text-slate-800 font-semibold text-sm mt-0.5">
                  {bus?.departureCity} → {bus?.arrivalCity}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <img
                src={assets.calendar_icon_colored}
                alt=""
                className="w-4 h-4 mt-0.5 shrink-0"
              />
              <div>
                <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                  Time
                </p>
                <p className="text-slate-800 font-semibold text-sm mt-0.5">
                  {bus?.departureTime} – {bus?.arrivalTime}
                </p>
              </div>
            </div>
            <div>
              <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                Seats
              </p>
              <div className="flex flex-wrap gap-1 mt-1">
                {selectedSeats.map((n) => (
                  <span
                    key={n}
                    className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded text-xs font-bold"
                  >
                    {n}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-5 items-start">
          <div className="bg-white border border-slate-200 rounded-2xl p-7 shadow-sm">
            <h2 className="font-extrabold text-slate-800 text-lg mb-6">
              Passenger Details
            </h2>

            <div className="space-y-6">
              {passengers.map((p, i) => {
                const seatNo = selectedSeats[i];
                const invalid = touched && !isPassengerValid(p);

                return (
                  <div
                    key={i}
                    className={`rounded-xl border p-5 transition-all duration-150 ${
                      invalid
                        ? "border-red-200 bg-red-50/40"
                        : "border-slate-100 bg-slate-50/50"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-4">
                      <span className="w-7 h-7 rounded-lg bg-indigo-600 text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                        {seatNo}
                      </span>
                      <p className="text-slate-700 font-bold text-sm">
                        Passenger {i + 1}
                        <span className="text-slate-400 font-semibold ml-1.5">
                          · Seat {seatNo}
                        </span>
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="sm:col-span-1">
                        <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5">
                          Full Name <span className="text-red-400">*</span>
                        </label>
                        <input
                          type="text"
                          value={p.name}
                          onChange={(e) =>
                            updatePassenger(i, "name", e.target.value)
                          }
                          placeholder="e.g. Arjun Sharma"
                          className={`w-full px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-800 border outline-none transition-all
                            placeholder:text-slate-300
                            ${
                              touched && p.name.trim().length < 2
                                ? "border-red-300 bg-white focus:ring-2 focus:ring-red-200"
                                : "border-slate-200 bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                            }`}
                        />
                        {touched && p.name.trim().length < 2 && (
                          <p className="text-red-400 text-[10px] font-semibold mt-1">
                            Enter a valid name
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5">
                          Age <span className="text-red-400">*</span>
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={120}
                          value={p.age}
                          onChange={(e) =>
                            updatePassenger(i, "age", e.target.value)
                          }
                          placeholder="25"
                          className={`w-full px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-800 border outline-none transition-all
                            placeholder:text-slate-300
                            ${
                              touched &&
                              (p.age === "" ||
                                Number(p.age) < 1 ||
                                Number(p.age) > 120)
                                ? "border-red-300 bg-white focus:ring-2 focus:ring-red-200"
                                : "border-slate-200 bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                            }`}
                        />
                        {touched &&
                          (p.age === "" ||
                            Number(p.age) < 1 ||
                            Number(p.age) > 120) && (
                            <p className="text-red-400 text-[10px] font-semibold mt-1">
                              Enter a valid age
                            </p>
                          )}
                      </div>

                      <div>
                        <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5">
                          Gender <span className="text-red-400">*</span>
                        </label>
                        <div className="flex gap-1.5">
                          {GENDERS.map((g) => (
                            <button
                              key={g}
                              type="button"
                              onClick={() => updatePassenger(i, "gender", g)}
                              className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer border
                                ${
                                  p.gender === g
                                    ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                                    : touched && p.gender === ""
                                    ? "bg-white text-slate-500 border-red-300 hover:border-indigo-300"
                                    : "bg-white text-slate-500 border-slate-200 hover:border-indigo-300 hover:text-indigo-600"
                                }`}
                            >
                              {g}
                            </button>
                          ))}
                        </div>
                        {touched && p.gender === "" && (
                          <p className="text-red-400 text-[10px] font-semibold mt-1">
                            Select a gender
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {touched && !allValid && (
              <div className="mt-4 flex items-center gap-2 px-4 py-3 bg-red-50 border border-red-200 rounded-xl">
                <span className="text-red-400 text-sm">⚠</span>
                <p className="text-red-500 text-xs font-semibold">
                  Please fill in all passenger details correctly before
                  proceeding.
                </p>
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm sticky top-20">
            <h3 className="font-extrabold text-slate-800 text-base mb-5">
              Order Summary
            </h3>

            <div className="mb-5">
              <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-2">
                Seat Number
              </p>
              <div className="flex flex-wrap gap-1.5">
                {selectedSeats.map((n) => (
                  <span
                    key={n}
                    className="px-2.5 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-lg"
                  >
                    {n}
                  </span>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4 mb-5 space-y-2">
              <div className="flex justify-between text-sm text-slate-500">
                <span>
                  {selectedSeats.length} seat
                  {selectedSeats.length !== 1 ? "s" : ""} × ₹{bus?.price ?? 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-800 text-sm">Total</span>
                <span className="font-extrabold text-indigo-600 text-2xl">
                  ₹{totalPrice}
                </span>
              </div>
            </div>

            <button
              disabled={status === "loading"}
              onClick={handleSubmit}
              className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-sm transition-all duration-150
                ${
                  status === "loading"
                    ? "bg-indigo-400 text-white cursor-not-allowed"
                    : "bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white shadow-lg shadow-indigo-200 cursor-pointer"
                }`}
            >
              {status === "loading" ? (
                <>
                  <svg
                    className="w-4 h-4 animate-spin"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 100 16v-4l-3 3 3 3v-4a8 8 0 01-8-8z"
                    />
                  </svg>
                  Confirming...
                </>
              ) : (
                <>
                  <img
                    src={assets.arrow_icon}
                    alt=""
                    className="w-4 h-4 brightness-[10]"
                  />
                  Confirm &amp; Pay ₹{totalPrice}
                </>
              )}
            </button>

            <p className="text-center text-[10px] text-slate-400 mt-3 font-semibold">
              🔒 Secure booking · Instant confirmation
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingConfirmation;
