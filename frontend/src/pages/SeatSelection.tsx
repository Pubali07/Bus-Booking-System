import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { assets } from "../assets/assets";
import type { Seat, Bus } from "../types/bus";

const TIMER_SECS = 120;

interface BusDetailResponse {
  bus: Bus;
  seats: Seat[];
}

const SeatSelection: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [bus, setBus] = useState<Bus | null>(null);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timerStarted = useRef<boolean>(false);

  useEffect(() => {
    const fetchBus = async (): Promise<void> => {
      setLoading(true);
      try {
        const res = await api.get<BusDetailResponse>(`/buses/${id}`);
        setBus(res.data.bus);
        setSeats(res.data.seats ?? []);
      } catch {
        setError("Failed to load seat layout. Please go back and try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchBus();
  }, [id]);

  useEffect(() => {
    if (selected.length > 0 && !timerStarted.current) {
      timerStarted.current = true;
      setTimeLeft(TIMER_SECS);
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev === null || prev <= 1) {
            clearInterval(timerRef.current!);
            timerStarted.current = false;
            setSelected([]);
            setTimeLeft(null);
            return null;
          }
          return prev - 1;
        });
      }, 1000);
    }
    if (selected.length === 0) {
      if (timerRef.current) clearInterval(timerRef.current);
      timerStarted.current = false;
      setTimeLeft(null);
    }
  }, [selected.length > 0]);

  useEffect(
    () => () => {
      if (timerRef.current) clearInterval(timerRef.current);
    },
    []
  );

  const toggleSeat = (seat: Seat): void => {
    if (seat.isBooked) return;
    const n = seat.seatNumber;
    setSelected((prev) =>
      prev.includes(n) ? prev.filter((s) => s !== n) : [...prev, n]
    );
  };

  const removeSeat = (n: number): void =>
    setSelected((prev) => prev.filter((s) => s !== n));

  const formatTime = (s: number): string =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(
      2,
      "0"
    )}`;

  const totalPrice = selected.length * (bus?.price ?? 0);

  const sorted = [...seats].sort((a, b) => a.seatNumber - b.seatNumber);

  const COLS = 4;
  const grid: (Seat | null)[][] = Array.from(
    { length: Math.ceil(sorted.length / COLS) },
    (_, r) => {
      const chunk = sorted.slice(r * COLS, r * COLS + COLS);
      while (chunk.length < COLS) chunk.push(null as unknown as Seat);

      return [chunk[0], chunk[1], null, chunk[2], chunk[3]];
    }
  );

  if (loading)
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-50">
        <span className="text-5xl animate-spin">🚌</span>
        <p className="text-slate-500 text-sm">Loading seat layout...</p>
      </div>
    );

  if (error)
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-50">
        <img src={assets.cautionIconColored} alt="" className="w-14" />
        <p className="text-red-500 font-semibold text-sm text-center max-w-xs">
          {error}
        </p>
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-bold rounded-xl cursor-pointer border-0"
        >
          <img
            src={assets.arrow_icon}
            alt=""
            className="w-4 h-4 brightness-[10] rotate-180"
          />
          Go Back
        </button>
      </div>
    );

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-5xl mx-auto px-6 py-7">
        <div className="bg-white border border-slate-200 rounded-2xl px-7 py-5 mb-5 shadow-sm">
          <h2 className="font-extrabold text-slate-800 text-lg mb-4">
            Bus Details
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
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-5 items-start">
          <div className="bg-white border border-slate-200 rounded-2xl p-7 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-extrabold text-slate-800 text-lg">
                Select Your Seats
              </h2>

              {timeLeft !== null && (
                <div
                  className={`flex items-center gap-2 rounded-full px-4 py-1.5 border text-sm font-bold transition-all
                  ${
                    timeLeft < 30
                      ? "bg-red-50 border-red-200 text-red-600 animate-pulse"
                      : "bg-amber-50 border-amber-200 text-amber-600"
                  }`}
                >
                  <span>⏱</span>
                  <span className="font-extrabold tabular-nums">
                    {formatTime(timeLeft)}
                  </span>
                  <span
                    className={`text-xs font-medium ${
                      timeLeft < 30 ? "text-red-400" : "text-amber-400"
                    }`}
                  >
                    reserved
                  </span>
                </div>
              )}
            </div>

            {seats.length === 0 ? (
              <div className="flex flex-col items-center py-12 text-slate-400">
                <span className="text-4xl mb-3">💺</span>
                <p className="text-sm font-semibold">
                  No seat data available for this bus
                </p>
              </div>
            ) : (
              <>
                <div className="inline-block border-2 border-slate-200 rounded-2xl p-5 bg-gradient-to-b from-slate-50 to-indigo-50/30">
                  <div className="flex justify-end mb-4">
                    <div className="w-11 h-9 rounded-lg bg-slate-200 flex items-center justify-center text-base border-2 border-dashed border-slate-300"></div>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    {grid.map((row, ri) => (
                      <div key={ri} className="flex gap-2 items-center">
                        {row.map((seat, ci) => {
                          const isAisle = ci === 2;
                          if (!seat)
                            return (
                              <div
                                key={`gap-${ri}-${ci}`}
                                className={`w-11 h-11 ${isAisle ? "ml-4" : ""}`}
                              />
                            );
                          const isBooked = seat.isBooked;
                          const isSel = selected.includes(seat.seatNumber);
                          return (
                            <button
                              key={seat._id}
                              disabled={isBooked}
                              onClick={() => toggleSeat(seat)}
                              title={
                                isBooked
                                  ? `Seat ${seat.seatNumber} — Booked`
                                  : `Seat ${seat.seatNumber} — ${
                                      isSel ? "Deselect" : "Select"
                                    }`
                              }
                              className={`w-11 h-11 rounded-xl text-xs font-extrabold transition-all duration-150 flex items-center justify-center
                                ${isAisle ? "ml-4" : ""}
                                ${
                                  isBooked
                                    ? "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200"
                                    : isSel
                                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200 scale-105 cursor-pointer border-0"
                                    : "bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border border-indigo-200 cursor-pointer"
                                }`}
                            >
                              {isBooked ? (
                                <img
                                  src={assets.close_icon}
                                  alt="Booked"
                                  className="w-3 h-3 opacity-30"
                                />
                              ) : isSel ? (
                                <img
                                  src={assets.tick_icon}
                                  alt="✓"
                                  className="w-3.5 h-3.5 brightness-[10]"
                                />
                              ) : (
                                seat.seatNumber
                              )}
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-5 mt-5 flex-wrap">
                  {[
                    {
                      cls: "bg-indigo-50 border border-indigo-200",
                      label: "Available",
                    },
                    { cls: "bg-indigo-600", label: "Selected" },
                    {
                      cls: "bg-slate-100 border border-slate-200",
                      label: "Booked",
                    },
                  ].map(({ cls, label }) => (
                    <div key={label} className="flex items-center gap-2">
                      <div className={`w-6 h-6 rounded-lg ${cls}`} />
                      <span className="text-slate-500 text-xs">{label}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm sticky top-20">
            <h3 className="font-extrabold text-slate-800 text-base mb-5">
              Booking Summary
            </h3>

            <div className="mb-5">
              <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-2">
                Selected Seat Number
              </p>
              {selected.length === 0 ? (
                <p className="text-slate-300 text-sm">None selected yet</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {selected.map((n) => (
                    <span
                      key={n}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-indigo-50 rounded-lg text-indigo-700 text-xs font-bold"
                    >
                      {n}
                      <img
                        src={assets.close_icon}
                        alt="remove"
                        className="w-2.5 h-2.5 cursor-pointer opacity-40 hover:opacity-100 transition-opacity"
                        onClick={() => removeSeat(n)}
                      />
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-slate-100 pt-4 mb-5 space-y-2">
              <div className="flex justify-between text-sm text-slate-500">
                <span>
                  {selected.length} seat{selected.length !== 1 ? "s" : ""} × ₹
                  {bus?.price ?? 0}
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
              disabled={selected.length === 0}
              onClick={() => {
                if (timerRef.current) clearInterval(timerRef.current);
                navigate(`/booking/${id}`, {
                  state: {
                    selectedSeats: selected,
                    totalPrice,
                    busId: id,
                    bus,
                  },
                });
              }}
              className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-sm transition-all duration-150
                ${
                  selected.length === 0
                    ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                    : "bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white shadow-lg shadow-indigo-200 cursor-pointer"
                }`}
            >
              {selected.length > 0 && (
                <img
                  src={assets.arrow_icon}
                  alt=""
                  className="w-4 h-4 brightness-[10]"
                />
              )}
              Proceed to Payment
            </button>

            {timeLeft !== null && (
              <p
                className={`text-center text-[11px] mt-2.5 font-semibold ${
                  timeLeft < 30 ? "text-red-500" : "text-slate-400"
                }`}
              >
                {timeLeft < 30 ? "⚠ " : ""}Seats held for {formatTime(timeLeft)}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeatSelection;
