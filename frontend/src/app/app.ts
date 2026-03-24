import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

type ApiMessage = string;

interface SearchRoomDto {
  roomId: number;
  hotelName: string;
  location: string;
  roomType: string;
  price: number;
  amenities: string[];
}

interface BookingHistoryDto {
  bookingId: number;
  hotelName: string;
  roomType: string;
  checkIn: string;
  checkOut: string;
  price: number;
}

interface Amenity {
  id: number;
  name: string;
}

interface Hotel {
  id: number;
  name: string;
  location: string;
}

interface RoomSummary {
  id: number;
  type: string;
  price: number;
  hotelId: number;
}

@Component({
  selector: 'app-root',
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  private readonly http = inject(HttpClient);

  readonly appTitle = 'Hotel Booking Frontend';

  apiBaseUrl = 'http://localhost:5093';
  token = localStorage.getItem('hb_token') ?? '';

  registerEmail = '';
  registerPassword = '';

  loginEmail = '';
  loginPassword = '';

  location = '';
  minPrice: number | null = null;
  maxPrice: number | null = null;
  page = 1;
  pageSize = 5;

  bookingRoomId: number | null = null;
  bookingCheckIn = '';
  bookingCheckOut = '';

  searchResults: SearchRoomDto[] = [];
  bookings: BookingHistoryDto[] = [];
  hotels: Hotel[] = [];
  rooms: RoomSummary[] = [];
  amenities: Amenity[] = [];

  loading = false;
  message = '';
  error = '';

  private authHeaders(): HttpHeaders {
    return new HttpHeaders({ Authorization: `Bearer ${this.token}` });
  }

  private setMessage(message: string): void {
    this.message = message;
    this.error = '';
  }

  private setError(error: unknown): void {
    const fallback = 'Request failed. Check backend status and payload.';
    if (typeof error === 'string') {
      this.error = error;
      this.message = '';
      return;
    }

    if (error && typeof error === 'object' && 'error' in error) {
      const err = (error as { error?: unknown }).error;
      if (typeof err === 'string') {
        this.error = err;
        this.message = '';
        return;
      }
      if (err && typeof err === 'object' && 'message' in err && typeof (err as { message?: unknown }).message === 'string') {
        this.error = (err as { message: string }).message;
        this.message = '';
        return;
      }
    }

    this.error = fallback;
    this.message = '';
  }

  register(): void {
    this.loading = true;
    this.http.post<ApiMessage>(`${this.apiBaseUrl}/api/auth/register`, {
      email: this.registerEmail,
      password: this.registerPassword
    }, { responseType: 'text' as 'json' }).subscribe({
      next: (res) => {
        this.setMessage(`Register: ${res}`);
        this.registerEmail = '';
        this.registerPassword = '';
        this.loading = false;
      },
      error: (err) => {
        this.setError(err);
        this.loading = false;
      }
    });
  }

  login(): void {
    this.loading = true;
    this.http.post<ApiMessage>(`${this.apiBaseUrl}/api/auth/login`, {
      email: this.loginEmail,
      password: this.loginPassword
    }, { responseType: 'text' as 'json' }).subscribe({
      next: (res) => {
        this.token = res;
        localStorage.setItem('hb_token', res);
        this.setMessage('Login successful. Token saved locally.');
        this.loading = false;
      },
      error: (err) => {
        this.setError(err);
        this.loading = false;
      }
    });
  }

  clearToken(): void {
    this.token = '';
    localStorage.removeItem('hb_token');
    this.setMessage('Token cleared.');
  }

  searchRooms(): void {
    this.loading = true;

    let params = new HttpParams()
      .set('page', this.page)
      .set('pageSize', this.pageSize);

    if (this.location.trim()) {
      params = params.set('location', this.location.trim());
    }
    if (this.minPrice !== null) {
      params = params.set('minPrice', this.minPrice);
    }
    if (this.maxPrice !== null) {
      params = params.set('maxPrice', this.maxPrice);
    }

    this.http.get<SearchRoomDto[]>(`${this.apiBaseUrl}/api/search`, { params }).subscribe({
      next: (res) => {
        this.searchResults = res;
        this.setMessage(`Loaded ${res.length} search result(s).`);
        this.loading = false;
      },
      error: (err) => {
        this.setError(err);
        this.loading = false;
      }
    });
  }

  createBooking(): void {
    if (!this.bookingRoomId || !this.bookingCheckIn || !this.bookingCheckOut) {
      this.setError('Room ID, check-in and check-out are required.');
      return;
    }

    this.loading = true;
    this.http.post<ApiMessage>(`${this.apiBaseUrl}/api/booking`, {
      roomId: this.bookingRoomId,
      checkIn: this.bookingCheckIn,
      checkOut: this.bookingCheckOut
    }, {
      headers: this.authHeaders(),
      responseType: 'text' as 'json'
    }).subscribe({
      next: (res) => {
        this.setMessage(`Booking: ${res}`);
        this.loading = false;
      },
      error: (err) => {
        this.setError(err);
        this.loading = false;
      }
    });
  }

  loadMyBookings(): void {
    this.loading = true;
    this.http.get<BookingHistoryDto[]>(`${this.apiBaseUrl}/api/booking/my-bookings`, {
      headers: this.authHeaders()
    }).subscribe({
      next: (res) => {
        this.bookings = res;
        this.setMessage(`Loaded ${res.length} booking(s).`);
        this.loading = false;
      },
      error: (err) => {
        this.setError(err);
        this.loading = false;
      }
    });
  }

  cancelBooking(bookingId: number): void {
    this.loading = true;
    this.http.delete<ApiMessage>(`${this.apiBaseUrl}/api/booking/${bookingId}`, {
      headers: this.authHeaders(),
      responseType: 'text' as 'json'
    }).subscribe({
      next: (res) => {
        this.bookings = this.bookings.filter((item) => item.bookingId !== bookingId);
        this.setMessage(`Cancel booking: ${res}`);
        this.loading = false;
      },
      error: (err) => {
        this.setError(err);
        this.loading = false;
      }
    });
  }

  loadHotels(): void {
    this.http.get<Hotel[]>(`${this.apiBaseUrl}/api/hotel`).subscribe({
      next: (res) => {
        this.hotels = res;
        this.setMessage(`Loaded ${res.length} hotel(s).`);
      },
      error: (err) => this.setError(err)
    });
  }

  loadRooms(): void {
    this.http.get<RoomSummary[]>(`${this.apiBaseUrl}/api/room`).subscribe({
      next: (res) => {
        this.rooms = res;
        this.setMessage(`Loaded ${res.length} room(s).`);
      },
      error: (err) => this.setError(err)
    });
  }

  loadAmenities(): void {
    this.http.get<Amenity[]>(`${this.apiBaseUrl}/api/amenity`).subscribe({
      next: (res) => {
        this.amenities = res;
        this.setMessage(`Loaded ${res.length} amenity(s).`);
      },
      error: (err) => this.setError(err)
    });
  }
}
