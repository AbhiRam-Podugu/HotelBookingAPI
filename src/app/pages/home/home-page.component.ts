import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { BookingService } from '../../core/services/booking.service';
import { HotelService } from '../../core/services/hotel.service';
import { RoomService } from '../../core/services/room.service';
import { Hotel, RoomByHotel } from '../../core/models/api.models';
import { extractApiError } from '../../core/services/error.util';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.scss'
})
export class HomePageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);

  readonly hotels = signal<Hotel[]>([]);
  readonly rooms = signal<RoomByHotel[]>([]);
  readonly loadingHotels = signal(false);
  readonly loadingRooms = signal(false);
  readonly bookingMessage = signal<string | null>(null);
  readonly bookingError = signal<string | null>(null);
  readonly selectedHotel = signal<Hotel | null>(null);
  readonly selectedRoomId = signal<number | null>(null);

  readonly bookingForm = this.fb.group({
    checkIn: ['', [Validators.required]],
    checkOut: ['', [Validators.required]]
  });

  readonly today = new Date().toISOString().split('T')[0];

  constructor(
    private readonly hotelService: HotelService,
    private readonly roomService: RoomService,
    private readonly bookingService: BookingService,
    protected readonly auth: AuthService
  ) {}

  ngOnInit(): void {
    this.loadHotels();
  }

  loadHotels(): void {
    this.loadingHotels.set(true);
    this.hotelService.getAll().subscribe({
      next: (data) => {
        this.hotels.set(data);
        this.loadingHotels.set(false);
      },
      error: () => {
        this.loadingHotels.set(false);
      }
    });
  }

  selectHotel(hotel: Hotel): void {
    this.selectedHotel.set(hotel);
    this.selectedRoomId.set(null);
    this.rooms.set([]);
    this.bookingError.set(null);
    this.bookingMessage.set(null);
    this.loadRooms(hotel.id);
  }

  loadRooms(hotelId: number): void {
    this.loadingRooms.set(true);
    this.roomService.getByHotel(hotelId).subscribe({
      next: (data) => {
        this.rooms.set(data);
        this.loadingRooms.set(false);
      },
      error: (err) => {
        this.rooms.set([]);
        this.loadingRooms.set(false);
        this.bookingError.set(extractApiError(err));
      }
    });
  }

  startBooking(roomId: number): void {
    this.selectedRoomId.set(roomId);
    this.bookingError.set(null);
    this.bookingMessage.set(null);
  }

  submitBooking(): void {
    if (!this.auth.isAuthenticated()) {
      this.bookingError.set('Login required before booking.');
      return;
    }

    if (this.bookingForm.invalid || !this.selectedRoomId()) {
      this.bookingForm.markAllAsTouched();
      return;
    }

    const checkIn = this.bookingForm.value.checkIn!;
    const checkOut = this.bookingForm.value.checkOut!;

    if (new Date(checkOut) <= new Date(checkIn)) {
      this.bookingError.set('Check-out must be after check-in.');
      return;
    }

    this.bookingService.create({
      roomId: this.selectedRoomId()!,
      checkIn: new Date(checkIn).toISOString(),
      checkOut: new Date(checkOut).toISOString()
    }).subscribe({
      next: (msg) => {
        this.bookingMessage.set(msg);
        this.bookingError.set(null);
        this.bookingForm.reset();
      },
      error: (err) => {
        this.bookingError.set(extractApiError(err));
      }
    });
  }
}
