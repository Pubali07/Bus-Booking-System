import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import BusCard from "../components/BusCard";
import { api } from "../services/api";
import {
  assets,
  seatTypes as SEAT_TYPES,
  departureSlots as DEPARTURE_SLOTS,
} from "../assets/assets";
import type { Bus } from "../types/bus";

const AC_OPTIONS = ["AC", "NON-AC"];

const SLOT_LABELS: Record<string, string> = {
  Morning: "6 AM – 12 PM",
  Afternoon: "12 PM – 4 PM",
  Evening: "4 PM – 8 PM",
  Night: "8 PM – 6 AM",
};

const BusList: React.FC = () => {
  const [searchParams] = useSearchParams();

  const [buses, setBuses] = useState<Bus[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalBuses, setTotalBuses] = useState<number>(0);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);

  const [selSeatType, setSelSeatType] = useState<string>("");
  const [selAC, setSelAC] = useState<string>("");
  const [selSlots, setSelSlots] = useState<string[]>([]);

  const clearAll = (): void => {
    setSelSeatType("");
    setSelAC("");
    setSelSlots([]);
    setPage(1);
  };
  const hasFilters = !!(selSeatType || selAC || selSlots.length);

  const toggleSlot = (s: string): void => {
    setSelSlots((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );
    setPage(1);
  };

  useEffect(() => {
    const fetchBuses = async (): Promise<void> => {
      setLoading(true);
      setError("");
      try {
        const q = (searchParams.get("q") ?? "").trim();
        const departureCity = searchParams.get("departureCity") ?? "";
        const arrivalCity = searchParams.get("arrivalCity") ?? "";
        const date = searchParams.get("date") ?? "";

        const params: Record<string, string> = {
          page: String(page),
          pageSize: "10",
        };

        if (departureCity) params.departureCity = departureCity;
        if (arrivalCity) params.arrivalCity = arrivalCity;
        if (date) params.date = date;
        if (selSeatType)
          params.seatType = selSeatType.toLowerCase().replace(" ", "-");
        if (selAC) params.isAC = selAC === "AC" ? "true" : "false";
        if (selSlots.length === 1) params.departureSlot = selSlots[0];

        const res = await api.get("/buses", { params });
        let fetched: Bus[] = res.data.buses ?? [];

        if (q) {
          const lower = q.toLowerCase();
          fetched = fetched.filter(
            (b) =>
              b.departureCity.toLowerCase().includes(lower) ||
              b.arrivalCity.toLowerCase().includes(lower) ||
              b.name.toLowerCase().includes(lower)
          );
        }

        setBuses(fetched);
        setTotalPages(res.data.totalPages ?? 1);
        setTotalBuses(
          q ? fetched.length : res.data.totalBuses ?? fetched.length
        );
      } catch {
        setError("Failed to load buses. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchBuses();
  }, [searchParams, selSeatType, selAC, selSlots, page]);

  const from = searchParams.get("departureCity");
  const to = searchParams.get("arrivalCity");
  const date = searchParams.get("date");
  const q = searchParams.get("q");

  const activeChips = [
    ...(selSeatType ? [selSeatType] : []),
    ...(selAC ? [selAC] : []),
    ...selSlots,
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {(from && to) || q ? (
        <div className="bg-linear-to-r from-indigo-600 to-indigo-500 px-6 py-3">
          <div className="max-w-7xl mx-auto flex items-center gap-4 flex-wrap">
            {from && to ? (
              <div className="flex items-center gap-2">
                <img
                  src={assets.location_icon_colored}
                  alt=""
                  className="w-4 h-4 brightness-[10]"
                />
                <span className="text-white font-bold text-sm">{from}</span>
                <img
                  src={assets.arrow_icon}
                  alt=""
                  className="w-4 h-4 brightness-[10]"
                />
                <span className="text-white font-bold text-sm">{to}</span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <img
                  src={assets.search_icon}
                  alt=""
                  className="w-4 h-4 brightness-[10]"
                />
                <span className="text-white font-bold text-sm">
                  Results for "{q}"
                </span>
              </div>
            )}
            {date && (
              <div className="flex items-center gap-1.5">
                <img
                  src={assets.calendar_icon_colored}
                  alt=""
                  className="w-3.5 h-3.5 brightness-[10]"
                />
                <span className="text-white/80 text-xs">
                  {new Date(date).toLocaleDateString("en-IN", {
                    weekday: "short",
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
            )}
            {!loading && (
              <span className="ml-auto text-xs text-white/75 bg-white/15 px-3 py-1 rounded-full">
                {totalBuses} bus{totalBuses !== 1 ? "es" : ""} found
              </span>
            )}
          </div>
        </div>
      ) : null}

<div className="max-w-7xl mx-auto px-6 py-6 flex flex-col lg:flex-row gap-6 items-start">
        {sidebarOpen && (
          <aside className="w-full lg:w-60 shrink-0 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm sticky top-20">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <img src={assets.filter_icon} alt="" className="w-4 h-4" />
                <span className="font-extrabold text-slate-800 text-sm">
                  Filters
                </span>
              </div>
              {hasFilters && (
                <button
                  onClick={clearAll}
                  className="flex items-center gap-1 text-red-500 text-xs font-bold hover:text-red-700 transition-colors cursor-pointer bg-transparent border-none p-0"
                >
                  <img src={assets.delete_icon} alt="" className="w-3 h-3" />
                  Clear
                </button>
              )}
            </div>

            <FilterSection title="Seat Type">
              {SEAT_TYPES.map((t) => {
                const val = t.toLowerCase().replace(" ", "-");
                return (
                  <RadioItem
                    key={t}
                    label={t}
                    checked={selSeatType === val}
                    onChange={() => {
                      setSelSeatType(selSeatType === val ? "" : val);
                      setPage(1);
                    }}
                  />
                );
              })}
            </FilterSection>

            <FilterSection title="AC Type">
              {AC_OPTIONS.map((t) => (
                <RadioItem
                  key={t}
                  label={t}
                  checked={selAC === t}
                  onChange={() => {
                    setSelAC(selAC === t ? "" : t);
                    setPage(1);
                  }}
                />
              ))}
            </FilterSection>

            <FilterSection title="Departure Time" last>
              {DEPARTURE_SLOTS.map((s) => (
                <Checkbox
                  key={s}
                  label={s}
                  sub={SLOT_LABELS[s]}
                  checked={selSlots.includes(s)}
                  onChange={() => toggleSlot(s)}
                  tickIcon={assets.tick_icon}
                />
              ))}
            </FilterSection>
          </aside>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-5 flex-wrap">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="flex items-center gap-2 px-3.5 py-2 bg-white border border-indigo-200 rounded-xl text-indigo-600 text-xs font-bold hover:bg-indigo-50 transition-colors cursor-pointer"
            >
              <img src={assets.filter_icon} alt="" className="w-3.5 h-3.5" />
              {sidebarOpen ? "Hide Filters" : "Show Filters"}
            </button>

            <h2 className="text-xl font-extrabold text-slate-800">
              Available Buses
            </h2>

            {activeChips.map((chip) => (
              <span
                key={chip}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 border border-indigo-200 rounded-full text-indigo-700 text-xs font-bold"
              >
                {chip}
                <img
                  src={assets.close_icon}
                  alt="remove"
                  className="w-2.5 h-2.5 cursor-pointer opacity-50 hover:opacity-100"
                  onClick={() => {
                    if (chip === selSeatType) setSelSeatType("");
                    if (chip === selAC) setSelAC("");
                    if (selSlots.includes(chip)) toggleSlot(chip);
                  }}
                />
              </span>
            ))}
          </div>

          {loading ? (
            <div className="flex flex-col gap-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-24 rounded-2xl bg-slate-200 animate-pulse"
                />
              ))}
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-20 bg-white border border-red-100 rounded-2xl">
              <img
                src={assets.cautionIconColored}
                alt=""
                className="w-12 mb-4"
              />
              <p className="text-red-500 font-semibold text-sm">{error}</p>
            </div>
          ) : buses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 bg-white border border-slate-200 rounded-2xl">
              <span className="text-5xl mb-4">🚌</span>
              <h3 className="font-bold text-slate-800 mb-2">No buses found</h3>
              <p className="text-slate-500 text-sm">
                {q
                  ? `No results for "${q}". Try a different city name.`
                  : "Try adjusting your filters or a different date."}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {buses.map((bus) => (
                <BusCard key={bus._id} bus={bus} />
              ))}
            </div>
          )}

          {totalPages > 1 && !loading && (
            <div className="flex justify-center items-center gap-2 mt-8">
              <PageBtn
                label="‹"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
              />
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-9 h-9 rounded-lg text-sm font-bold transition-all cursor-pointer border
                    ${
                      p === page
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-200"
                        : "bg-white text-slate-600 border-slate-200 hover:border-indigo-300"
                    }`}
                >
                  {p}
                </button>
              ))}
              <PageBtn
                label="›"
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const FilterSection: React.FC<{
  title: string;
  children: React.ReactNode;
  last?: boolean;
}> = ({ title, children, last }) => (
  <div className={`${last ? "" : "mb-4 pb-4 border-b border-slate-100"}`}>
    <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-2.5">
      {title}
    </p>
    <div className="flex flex-col gap-2">{children}</div>
  </div>
);

const RadioItem: React.FC<{
  label: string;
  checked: boolean;
  onChange: () => void;
}> = ({ label, checked, onChange }) => (
  <label
    className={`flex items-center gap-2.5 cursor-pointer text-sm select-none transition-colors ${
      checked ? "text-indigo-600 font-semibold" : "text-slate-600"
    }`}
  >
    <div
      onClick={onChange}
      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-all cursor-pointer
        ${
          checked
            ? "border-indigo-600"
            : "border-slate-300 hover:border-indigo-400"
        }`}
    >
      {checked && <div className="w-2 h-2 rounded-full bg-indigo-600" />}
    </div>
    {label}
  </label>
);

const Checkbox: React.FC<{
  label: string;
  sub?: string;
  checked: boolean;
  onChange: () => void;
  tickIcon: string;
}> = ({ label, sub, checked, onChange, tickIcon }) => (
  <label
    className={`flex items-center gap-2.5 cursor-pointer text-sm select-none transition-colors ${
      checked ? "text-indigo-600 font-semibold" : "text-slate-600"
    }`}
  >
    <div
      onClick={onChange}
      className={`w-4 h-4 rounded-md border-2 flex items-center justify-center shrink-0 transition-all cursor-pointer
        ${
          checked
            ? "bg-indigo-600 border-indigo-600"
            : "bg-white border-slate-300 hover:border-indigo-400"
        }`}
    >
      {checked && (
        <img src={tickIcon} alt="" className="w-2.5 h-2.5 brightness-[10]" />
      )}
    </div>
    <span>
      {label}
      {sub && (
        <span className="text-[10px] text-slate-400 ml-1 font-normal">
          {sub}
        </span>
      )}
    </span>
  </label>
);

const PageBtn: React.FC<{
  label: string;
  disabled: boolean;
  onClick: () => void;
}> = ({ label, disabled, onClick }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`w-9 h-9 flex items-center justify-center rounded-lg border text-sm font-bold transition-all
      ${
        disabled
          ? "border-slate-200 text-slate-300 bg-white cursor-not-allowed"
          : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300 cursor-pointer"
      }`}
  >
    {label}
  </button>
);

export default BusList;
