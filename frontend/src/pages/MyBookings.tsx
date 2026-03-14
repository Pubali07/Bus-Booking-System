import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { assets } from "../assets/assets";
import type { Bus } from "../types/bus";


interface Passenger {
  name: string;
  age: number;
  gender: string;
}

interface Booking {
  _id: string;
  bus: Bus;
  seats: number[];
  passengers: Passenger[];
  totalPrice: number;
  createdAt: string;
}


const formatDate = (iso: string): string => {
  const d = new Date(iso);
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (iso: string): string => {
  const d = new Date(iso);
  return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
};


const MyBookings: React.FC = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    const fetchBookings = async () => {
      setLoading(true);
      try {
        const res = await api.get<{ success: boolean; bookings: Booking[] }>(
          "/bookings"
        );
        setBookings(res.data.bookings ?? []);
      } catch {
        setError("Failed to load bookings. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);


  if (loading)
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-50">
        <span className="text-5xl animate-spin">🚌</span>
        <p className="text-slate-400 text-sm">Loading your bookings...</p>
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
          onClick={() => window.location.reload()}
          className="px-5 py-2.5 bg-indigo-600 text-white text-sm font-bold rounded-xl cursor-pointer border-0 hover:bg-indigo-700 transition-all"
        >
          Retry
        </button>
      </div>
    );


  if (bookings.length === 0)
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-5 px-4">
        <div className="w-24 h-24 rounded-3xl bg-indigo-50 flex items-center justify-center text-5xl">
          🎟️
        </div>
        <div className="text-center">
          <h2 className="font-extrabold text-slate-800 text-xl">
            No bookings yet
          </h2>
          <p className="text-slate-400 text-sm mt-2 max-w-xs">
            Your confirmed tickets will appear here once you book a trip.
          </p>
        </div>
        <button
          onClick={() => navigate("/buses")}
          className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl shadow-lg shadow-indigo-200 transition-all cursor-pointer border-0"
        >
          <img
            src={assets.arrow_icon}
            alt=""
            className="w-4 h-4 brightness-[10]"
          />
          Browse Buses
        </button>
      </div>
    );


  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-3xl mx-auto px-6 py-8">
       
        <div className="mb-7">
          <h1 className="font-extrabold text-slate-800 text-2xl tracking-tight">
            My Bookings
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            {bookings.length} trip{bookings.length !== 1 ? "s" : ""} booked
          </p>
        </div>

        <div className="space-y-4">
          {bookings.map((booking) => {
            const isOpen = expanded === booking._id;
            const bus = booking.bus;

            return (
              <div
                key={booking._id}
                className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden transition-all duration-200"
              >
              
                <button
                  onClick={() => setExpanded(isOpen ? null : booking._id)}
                  className="w-full text-left px-6 py-5 cursor-pointer bg-transparent border-0 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4 flex-1 min-w-0">
                      
                      <img
                        src={assets.bus_logo2}
                        alt="BusBook logo"
                        className="w-11 h-11 rounded-xl bg-indigo-600 flex items-center justify-center text-xl shrink-0 shadow-md shadow-indigo-200"
                      />

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-extrabold text-slate-800 text-sm">
                            {bus?.departureCity ?? "—"} →{" "}
                            {bus?.arrivalCity ?? "—"}
                          </p>
                          <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 text-[10px] font-extrabold rounded-full border border-emerald-100 uppercase tracking-wider">
                            Confirmed
                          </span>
                        </div>
                        <p className="text-slate-500 text-xs mt-0.5">
                          {bus?.name ?? "—"} · {bus?.departureTime} –{" "}
                          {bus?.arrivalTime}
                        </p>
                        <p className="text-slate-400 text-[11px] mt-1">
                          Booked on {formatDate(booking.createdAt)} at{" "}
                          {formatTime(booking.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="font-extrabold text-indigo-600 text-lg">
                        ₹{booking.totalPrice}
                      </p>
                      <div className="flex flex-wrap gap-1 justify-end mt-1.5">
                        {booking.seats.map((n) => (
                          <span
                            key={n}
                            className="px-1.5 py-0.5 bg-indigo-50 text-indigo-600 text-[10px] font-bold rounded"
                          >
                            {n}
                          </span>
                        ))}
                      </div>
                    
                      <div
                        className={`mt-2 flex justify-end transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      >
                        <svg
                          className="w-4 h-4 text-slate-400"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2.5}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M19 9l-7 7-7-7"
                          />
                        </svg>
                      </div>
                    </div>
                  </div>
                </button>

        
                {isOpen && (
                  <div className="px-6 pb-5 border-t border-slate-100">
                    {/* Tear line effect */}
                    <div className="flex items-center -mx-6 mb-5">
                      <div className="w-4 h-4 rounded-full bg-slate-50 border border-slate-200 shrink-0" />
                      <div className="flex-1 border-t border-dashed border-slate-200" />
                      <div className="w-4 h-4 rounded-full bg-slate-50 border border-slate-200 shrink-0" />
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-5">
                      <div>
                        <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                          Bus
                        </p>
                        <p className="text-slate-700 font-semibold text-sm mt-0.5">
                          {bus?.name ?? "—"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                          Type
                        </p>
                        <p className="text-slate-700 font-semibold text-sm mt-0.5">
                          {bus?.isAC ? "❄ AC" : "🌀 Non-AC"} · {bus?.seatType}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                          Booking ID
                        </p>
                        <p className="text-slate-700 font-mono font-semibold text-xs mt-0.5 truncate">
                          {booking._id}
                        </p>
                      </div>
                    </div>

                   
                    <div>
                      <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-2">
                        Passengers
                      </p>
                      <div className="rounded-xl border border-slate-100 overflow-hidden">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="bg-slate-50 border-b border-slate-100">
                              <th className="text-left px-4 py-2.5 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                                Seat
                              </th>
                              <th className="text-left px-4 py-2.5 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                                Name
                              </th>
                              <th className="text-left px-4 py-2.5 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                                Age
                              </th>
                              <th className="text-left px-4 py-2.5 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                                Gender
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {booking.passengers.map((p, i) => (
                              <tr
                                key={i}
                                className={`border-b border-slate-50 last:border-0 ${
                                  i % 2 === 0 ? "bg-white" : "bg-slate-50/50"
                                }`}
                              >
                                <td className="px-4 py-3">
                                  <span className="w-7 h-7 rounded-lg bg-indigo-600 text-white text-xs font-extrabold inline-flex items-center justify-center">
                                    {booking.seats[i] ?? "—"}
                                  </span>
                                </td>
                                <td className="px-4 py-3 font-semibold text-slate-700">
                                  {p.name}
                                </td>
                                <td className="px-4 py-3 text-slate-500">
                                  {p.age}
                                </td>
                                <td className="px-4 py-3 text-slate-500">
                                  {p.gender}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default MyBookings;
