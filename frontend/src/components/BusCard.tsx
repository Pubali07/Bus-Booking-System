import React from "react";
import { useNavigate } from "react-router-dom";
import { assets } from "../assets/assets";
import type { Bus } from "../types/bus";

interface Props {
  bus: Bus;
}

const SEAT_BADGE: Record<string, string> = {
  normal: "bg-green-50 text-green-700 border border-green-200",
  "semi-sleeper": "bg-blue-50 text-blue-700 border border-blue-200",
  sleeper: "bg-purple-50 text-purple-700 border border-purple-200",
};

const BusCard: React.FC<Props> = ({ bus }) => {
  const navigate = useNavigate();
  const available = (bus as any).availableSeats ?? bus.totalSeats;
  const seatsFull = available === 0;
  const seatsLow = available > 0 && available <= 5;

  const seatType = bus.seatType ?? "normal";
  const seatLabel = seatType.charAt(0).toUpperCase() + seatType.slice(1);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl px-6 py-5 flex flex-wrap lg:flex-nowrap items-center gap-5 shadow-sm hover:shadow-lg hover:border-indigo-200 hover:-translate-y-0.5 transition-all duration-200">
      <div className="min-w-40 flex-1">
        <h3 className="font-bold text-slate-800 text-base mb-1">{bus.name}</h3>
        <div className="flex items-center gap-1.5">
          <img
            src={assets.location_icon_colored}
            alt=""
            className="w-3.5 h-3.5 shrink-0"
          />
          <span className="text-slate-500 text-xs">
            {bus.departureCity} → {bus.arrivalCity}
          </span>
        </div>
      </div>

      <div className="hidden lg:block w-px h-10 bg-slate-100 shrink-0" />

      <div className="flex items-center gap-3 shrink-0">
        <div className="text-center">
          <p className="text-slate-800 font-bold text-lg leading-none">
            {bus.departureTime}
          </p>
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mt-1">
            Departs
          </p>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-6 h-px bg-indigo-200" />
          <div className="w-6 h-6 rounded-full bg-indigo-50 flex items-center justify-center text-xs">
            🚌
          </div>
          <div className="w-6 h-px bg-indigo-200" />
        </div>
        <div className="text-center">
          <p className="text-slate-800 font-bold text-lg leading-none">
            {bus.arrivalTime}
          </p>
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mt-1">
            Arrives
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <span
          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
            SEAT_BADGE[seatType] ?? SEAT_BADGE.normal
          }`}
        >
          {seatLabel}
        </span>
        <span
          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border
          ${
            bus.isAC
              ? "bg-sky-50 text-sky-700 border-sky-200"
              : "bg-orange-50 text-orange-700 border-orange-200"
          }`}
        >
          {bus.isAC ? "❄ AC" : "🌀 Non-AC"}
        </span>
      </div>

      <div className="text-center min-w-15 shrink-0">
        <p
          className={`font-extrabold text-lg leading-none
          ${
            seatsFull
              ? "text-red-500"
              : seatsLow
              ? "text-amber-500"
              : "text-green-500"
          }`}
        >
          {available}
        </p>
        <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wide mt-1">
          {seatsFull ? "Sold out" : seatsLow ? "Hurry!" : "Seats"}
        </p>
      </div>

      <div className="flex flex-col items-end gap-2 ml-auto shrink-0">
        <div>
          <span className="text-slate-800 font-extrabold text-2xl">
            ₹{bus.price}
          </span>
          <span className="text-slate-400 text-xs ml-1">/seat</span>
        </div>
        <button
          disabled={seatsFull}
          onClick={() => navigate(`/seats/${bus._id}`)}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all duration-150
            ${
              seatsFull
                ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                : "bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white shadow-md shadow-indigo-200 cursor-pointer"
            }`}
        >
          {!seatsFull && (
            <img
              src={assets.arrow_icon}
              alt=""
              className="w-3.5 h-3.5 brightness-[10]"
            />
          )}
          {seatsFull ? "Sold Out" : "Book Now"}
        </button>
      </div>
    </div>
  );
};

export default BusCard;
