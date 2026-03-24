import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { BookingHistory } from '../../core/models/api.models';
import { BookingService } from '../../core/services/booking.service';
import { extractApiError } from '../../core/services/error.util';

@Component({
  selector: 'app-bookings-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './bookings-page.component.html',
  styleUrl: './bookings-page.component.scss'
})
export class BookingsPageComponent implements OnInit {
  readonly bookings = signal<BookingHistory[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  constructor(private readonly bookingService: BookingService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.bookingService.myBookings().subscribe({
      next: (data) => {
        this.bookings.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(extractApiError(err));
      }
    });
  }

  cancel(id: number): void {
    this.bookingService.cancel(id).subscribe({
      next: () => this.load(),
      error: (err) => this.error.set(extractApiError(err))
    });
  }
}
