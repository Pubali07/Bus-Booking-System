import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { assets, cityList } from "../assets/assets";

interface FormErrors {
  departureCity?: string;
  arrivalCity?: string;
  date?: string;
}

interface PopularRoute {
  from: string;
  to: string;
}

const POPULAR_ROUTES: PopularRoute[] = [
  { from: "Guwahati", to: "Jorhat" },
  { from: "Guwahati", to: "Shillong" },
  { from: "Guwahati", to: "Silchar" },
  { from: "Guwahati", to: "Tezpur" },
];

const Home: React.FC = () => {
  const navigate = useNavigate();

  const [departureCity, setDepartureCity] = useState<string>("");
  const [arrivalCity, setArrivalCity] = useState<string>("");
  const [date, setDate] = useState<string>("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [showFromDD, setShowFromDD] = useState<boolean>(false);
  const [showToDD, setShowToDD] = useState<boolean>(false);

  const fromRef = useRef<HTMLDivElement>(null);
  const toRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (fromRef.current && !fromRef.current.contains(e.target as Node))
        setShowFromDD(false);
      if (toRef.current && !toRef.current.contains(e.target as Node))
        setShowToDD(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const validate = (): FormErrors => {
    const e: FormErrors = {};
    if (!departureCity.trim()) e.departureCity = "Select a departure city";
    if (!arrivalCity.trim()) e.arrivalCity = "Select an arrival city";
    if (departureCity && arrivalCity && departureCity === arrivalCity)
      e.arrivalCity = "Must differ from departure";
    if (!date) e.date = "Select a travel date";
    else if (new Date(date) < new Date(new Date().toDateString()))
      e.date = "Pick a future date";
    return e;
  };

  const handleSearch = (): void => {
    const e = validate();
    if (Object.keys(e).length) {
      setErrors(e);
      return;
    }
    setErrors({});
    navigate(
      `/buses?departureCity=${departureCity}&arrivalCity=${arrivalCity}&date=${date}`
    );
  };

  const swapCities = (): void => {
    setDepartureCity(arrivalCity);
    setArrivalCity(departureCity);
    setErrors({});
  };

  const today = new Date().toISOString().split("T")[0];

  const filteredFrom = cityList.filter(
    (c) =>
      c.toLowerCase().includes(departureCity.toLowerCase()) && c !== arrivalCity
  );
  const filteredTo = cityList.filter(
    (c) =>
      c.toLowerCase().includes(arrivalCity.toLowerCase()) && c !== departureCity
  );

  return (
    <div className="min-h-screen bg-slate-100 p-6 md:p-8">
      <div className="relative w-full h-125 rounded-2xl overflow-hidden mb-6 mx-auto max-w-7xl">
        <img
          src={assets.hero_image}
          alt="Bus journey"
          className="w-full h-full object-cover object-center brightness-93"
        />

        <div className="absolute inset-0 flex flex-col justify-center items-start z-10 text-white pl-[6%] gap-5 animate-fadeIn">
          <h1 className="font-semibold leading-tight text-[clamp(28px,4.5vw,56px)]">
            Book Your Journey,
            <br />
            <span className="text-blue-300">Stress-Free</span>
          </h1>
          <p className="text-white/85 text-base max-w-105 hidden md:block">
            Fast, reliable bus tickets across Northeast India. Guwahati · Jorhat
            · Dibrugarh · Silchar · Shillong · Tezpur
          </p>
          <button
            onClick={() =>
              document
                .getElementById("search-card")
                ?.scrollIntoView({ behavior: "smooth" })
            }
            className="px-7 py-3 bg-white text-slate-700 font-semibold rounded-full text-sm hover:bg-slate-100 transition-colors cursor-pointer border-0"
          >
            Book Now
          </button>
        </div>
      </div>

      <div id="search-card" className="max-w-7xl mx-auto">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-7">
          <h2 className="text-lg font-extrabold text-slate-800 mb-5">
            Find Your Bus
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_1fr] gap-3 items-end mb-4">
            <CityField
              ref={fromRef}
              label="From"
              icon={assets.location_icon_colored}
              placeholder="Departure city"
              value={departureCity}
              onChange={(v) => {
                setDepartureCity(v);
                setShowFromDD(true);
                setErrors({});
              }}
              onSelect={(v) => {
                setDepartureCity(v);
                setShowFromDD(false);
              }}
              showDropdown={showFromDD}
              onFocus={() => setShowFromDD(true)}
              cities={filteredFrom}
              error={errors.departureCity}
            />

            <button
              onClick={swapCities}
              title="Swap cities"
              className="w-10 h-11 flex items-center justify-center bg-indigo-50 border border-indigo-200 rounded-xl hover:bg-indigo-600 hover:border-indigo-600 group transition-all duration-200 cursor-pointer self-end"
            >
              <img
                src={assets.arrow_icon}
                alt="Swap"
                className="w-4 h-4 group-hover:brightness-[10] group-hover:rotate-180 transition-all duration-300"
              />
            </button>

            <CityField
              ref={toRef}
              label="To"
              icon={assets.location_icon_colored}
              placeholder="Arrival city"
              value={arrivalCity}
              onChange={(v) => {
                setArrivalCity(v);
                setShowToDD(true);
                setErrors({});
              }}
              onSelect={(v) => {
                setArrivalCity(v);
                setShowToDD(false);
              }}
              showDropdown={showToDD}
              onFocus={() => setShowToDD(true)}
              cities={filteredTo}
              error={errors.arrivalCity}
            />

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                Date of Travel
              </label>
              <div className="relative">
                <img
                  src={assets.calendar_icon_colored}
                  alt=""
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
                />
                <input
                  type="date"
                  value={date}
                  min={today}
                  onChange={(e) => {
                    setDate(e.target.value);
                    setErrors({});
                  }}
                  className={`w-full pl-10 pr-3 py-2.5 rounded-xl border bg-slate-50 text-slate-800 text-sm outline-none
                    focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition-all
                    ${
                      errors.date
                        ? "border-red-400 bg-red-50"
                        : "border-slate-200"
                    }`}
                />
              </div>
              {errors.date && (
                <span className="text-[11px] text-red-500 font-semibold">
                  ⚠ {errors.date}
                </span>
              )}
            </div>
          </div>

          <button
            onClick={handleSearch}
            className="w-full flex items-center justify-center gap-2.5 py-3.5 bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white font-bold text-base rounded-xl shadow-md shadow-indigo-200 transition-all duration-150 cursor-pointer"
          >
            <img
              src={assets.search_icon}
              alt=""
              className="w-5 h-5 brightness-[10]"
            />
            Search Buses
          </button>
        </div>

        <div className="flex items-center gap-3 mt-4 flex-wrap">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0">
            Popular:
          </span>
          {POPULAR_ROUTES.map((r) => (
            <button
              key={`${r.from}-${r.to}`}
              onClick={() => {
                setDepartureCity(r.from);
                setArrivalCity(r.to);
                setErrors({});
              }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-white border border-slate-200 rounded-full text-indigo-600 text-xs font-semibold hover:bg-indigo-50 hover:border-indigo-200 transition-all cursor-pointer"
            >
              <img
                src={assets.location_icon}
                alt=""
                className="w-3 h-3 opacity-60"
              />
              {r.from} → {r.to}
            </button>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.8s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

interface CityFieldProps {
  label: string;
  icon: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  onSelect: (v: string) => void;
  showDropdown: boolean;
  onFocus: () => void;
  cities: string[];
  error?: string;
}

const CityField = React.forwardRef<HTMLDivElement, CityFieldProps>(
  (
    {
      label,
      icon,
      placeholder,
      value,
      onChange,
      onSelect,
      showDropdown,
      onFocus,
      cities,
      error,
    },
    ref
  ) => (
    <div ref={ref} className="relative flex flex-col gap-1.5">
      <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
        {label}
      </label>
      <div className="relative">
        <img
          src={icon}
          alt=""
          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
        />
        <input
          type="text"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={onFocus}
          className={`w-full pl-10 pr-3 py-2.5 rounded-xl border bg-slate-50 text-slate-800 text-sm outline-none
            focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition-all
            ${error ? "border-red-400 bg-red-50" : "border-slate-200"}`}
        />
      </div>
      {error && (
        <span className="text-[11px] text-red-500 font-semibold">
          ⚠ {error}
        </span>
      )}
      {showDropdown && cities.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-indigo-100 rounded-xl shadow-xl z-50 overflow-hidden">
          {cities.map((c) => (
            <div
              key={c}
              onMouseDown={() => onSelect(c)}
              className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-indigo-50 cursor-pointer transition-colors"
            >
              <img
                src={assets.location_icon}
                alt=""
                className="w-3.5 h-3.5 opacity-40"
              />
              {c}
            </div>
          ))}
        </div>
      )}
    </div>
  )
);
CityField.displayName = "CityField";

export default Home;
