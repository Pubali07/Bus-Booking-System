# 🚌 Bus Booking System

A full-stack bus ticket booking web application built for the AppWeave internship assignment. Users can search buses by route, select seats with a real-time reservation timer, and confirm bookings.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Tailwind CSS, Vite |
| Backend | Node.js, Express, TypeScript |
| Database | MongoDB (Mongoose ODM) |

---

## Project Structure

```
Bus_Booking_System/
├── backend/
│   └── src/
│       ├── app.ts              # Express app setup, middleware, routes
│       ├── index.ts            # Server entry point
│       ├── constants.ts
│       ├── controllers/
│       │   ├── busController.ts
│       │   └── bookingController.ts
│       ├── models/
│       │   ├── Bus.ts
│       │   ├── Seat.ts
│       │   └── Booking.ts
│       ├── routes/
│       │   ├── busRoutes.ts
│       │   └── bookingRoutes.ts
│       ├── db/                 # MongoDB connection
│       └── utils/
│           ├── asyncHandler.ts
│           ├── ApiResponse.ts
│           └── ApiError.ts
│
└── frontend/
    └── src/
        ├── App.tsx
        ├── assets/             # Icons, images, static data
        ├── components/
        │   ├── Navbar.tsx
        │   ├── BusCard.tsx
        │   └── Footer.tsx
        ├── pages/
        │   ├── Home.tsx
        │   ├── BusList.tsx
        │   ├── SeatSelection.tsx
        │   └── BookingConfirmation.tsx
        ├── services/
        │   └── api.ts          # Axios instance
        └── types/
            └── bus.ts          # TypeScript interfaces
```

---

## Features

- **Home page** — Search buses by departure city, arrival city, and date with city autocomplete dropdown and popular route shortcuts
- **Bus listing** — Filter by seat type (Normal / Semi-Sleeper / Sleeper), AC/Non-AC, and departure time slot; paginated results
- **Seat selection** — Visual bus seat grid with available / selected / booked states and a **2-minute reservation countdown timer** that auto-releases seats on expiry
- **Booking confirmation** — Passenger detail form, price summary, POST to backend to confirm booking and mark seats as booked

---

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB Atlas

### 1. Clone the repo

```bash
git clone <your-repo-url>
cd Bus_Booking_System
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file in `backend/`:

```env
PORT=8000
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/bus_booking
```

Start the dev server:

```bash
npm run dev
```

The API will be available at `http://localhost:8000`.

### 3. Frontend setup

```bash
cd frontend
npm install
npm run dev
```

The app will be available at `http://localhost:5173`.

---

## API Endpoints

### Buses

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/buses` | Get all buses (supports `?departureCity=`, `?arrivalCity=`, `?seatType=`, `?isAC=`) |
| `GET` | `/api/buses/:id` | Get a single bus with its seat layout |
| `POST` | `/api/buses` | Create a new bus (auto-generates seats) |

### Bookings

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/bookings` | Create a booking and mark seats as booked |

---

## Data Models

**Bus**
```
name, departureCity, arrivalCity, departureTime, arrivalTime,
price, seatType, isAC, totalSeats
```

**Seat**
```
bus (ref), seatNumber, row, column, isBooked
```

**Booking**
```
bus (ref), seats (number[]), passengers ([{ name, age, gender }]), totalPrice
```

---

## Adding Bus Data

Bus data was inserted manually using **Postman**. Send a `POST` request to `http://localhost:8000/api/buses` with `Content-Type: application/json`. Example body:

```json
{
  "name": "KSRTC Airavat",
  "departureCity": "Guwahati",
  "arrivalCity": "Jorhat",
  "departureTime": "09:00",
  "arrivalTime": "15:00",
  "price": 1000,
  "seatType": "sleeper",
  "isAC": true,
  "totalSeats": 40
}
```

Each request automatically creates the bus document and generates all seats in MongoDB Atlas.

---

## Environment Variables

| Variable | Description |
|----------|-------------|
| `PORT` | Backend server port (default `8000`) |
| `MONGO_URI` | MongoDB connection string |

---

## Author

Built as part of the AppWeave internship assignment.