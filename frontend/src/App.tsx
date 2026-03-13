import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import BusList from "./pages/BusList";
import SeatSelection from "./pages/SeatSelection.tsx";
import BookingConfirmation from "./pages/BookingConfirmation";
import MyBookings from "./pages/MyBookings.tsx";

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/buses" element={<BusList />} />
        <Route path="/seats/:id" element={<SeatSelection />} />
        <Route path="/booking/:id" element={<BookingConfirmation />} />
        <Route path="/bookings" element={<MyBookings />} /> {/* ← add */}
        {/* ← fix */}
      </Routes>
    </BrowserRouter>
  );
}

export default App;
