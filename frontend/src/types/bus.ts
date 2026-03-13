export interface Bus {
  _id: string;
  name: string;
  departureCity: string;
  arrivalCity: string;
  departureTime: string;
  arrivalTime: string;
  price: number;
  seatType: "normal" | "semi-sleeper" | "sleeper";
  isAC: boolean;
  totalSeats: number;
}

export interface Seat {
  _id: string;
  bus: string;
  seatNumber: number;
  isBooked: boolean;
  row?: number;
  column?: number;
}

export interface Passenger {
  name: string;
  age: number;
  gender: string;
}

export interface BookingPayload {
  bus: string;
  seats: number[];
  passengers: Passenger[];
  totalPrice: number;
}

export interface BookingResponse {
  success: boolean;
  booking: {
    _id: string;
    bus: string;
    seats: number[];
    passengers: Passenger[];
    totalPrice: number;
    createdAt: string;
  };
}
