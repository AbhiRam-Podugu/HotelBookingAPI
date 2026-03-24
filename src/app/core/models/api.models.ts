export interface AuthRequest {
  email: string;
  password: string;
}

export interface UserTokenClaims {
  userId: number;
  email: string;
  role: string;
  exp?: number;
}

export interface Hotel {
  id: number;
  name: string;
  location: string;
}

export interface Amenity {
  id: number;
  name: string;
}

export interface RoomByHotel {
  id: number;
  type: string;
  price: number;
  amenities: string[];
}

export interface RoomBasic {
  id: number;
  type: string;
  price: number;
  hotelId: number;
}

export interface CreateRoomRequest {
  hotelId: number;
  type: string;
  price: number;
  amenityIds: number[];
}

export interface UpdateRoomRequest {
  type: string;
  price: number;
  amenityIds: number[];
}

export interface SearchRoomResult {
  roomId: number;
  hotelName: string;
  location: string;
  roomType: string;
  price: number;
  amenities: string[];
}

export interface CreateBookingRequest {
  roomId: number;
  checkIn: string;
  checkOut: string;
}

export interface BookingHistory {
  bookingId: number;
  hotelName: string;
  roomType: string;
  checkIn: string;
  checkOut: string;
  price: number;
}

export interface ApiError {
  message: string;
}
