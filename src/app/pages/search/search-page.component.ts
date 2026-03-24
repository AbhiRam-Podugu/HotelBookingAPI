import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { BookingService } from '../../core/services/booking.service';
import { SearchService } from '../../core/services/search.service';
import { SearchRoomResult } from '../../core/models/api.models';
import { extractApiError } from '../../core/services/error.util';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-search-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './search-page.component.html',
  styleUrl: './search-page.component.scss'
})
export class SearchPageComponent {
  private readonly fb = inject(FormBuilder);

  readonly results = signal<SearchRoomResult[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly bookingMessage = signal<string | null>(null);

  readonly searchForm = this.fb.group({
    location: [''],
    minPrice: [null as number | null, [Validators.min(0)]],
    maxPrice: [null as number | null, [Validators.min(0)]],
    pageSize: [10, [Validators.required, Validators.min(1), Validators.max(50)]]
  });

  readonly bookingForm = this.fb.group({
    checkIn: ['', [Validators.required]],
    checkOut: ['', [Validators.required]],
    roomId: [0, [Validators.required]]
  });

  readonly today = new Date().toISOString().split('T')[0];

  constructor(
    private readonly searchService: SearchService,
    private readonly bookingService: BookingService,
    protected readonly auth: AuthService
  ) {}

  search(): void {
    if (this.searchForm.invalid) {
      this.searchForm.markAllAsTouched();
      return;
    }

    const min = this.searchForm.value.minPrice;
    const max = this.searchForm.value.maxPrice;
    if (min != null && max != null && min > max) {
      this.error.set('Min price cannot be greater than max price.');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.searchService.search({
      location: this.searchForm.value.location ?? undefined,
      minPrice: min,
      maxPrice: max,
      page: 1,
      pageSize: this.searchForm.value.pageSize ?? 10
    }).subscribe({
      next: (data) => {
        this.results.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(extractApiError(err));
      }
    });
  }

  pickRoom(roomId: number): void {
    this.bookingForm.patchValue({ roomId });
    this.bookingMessage.set(null);
    this.error.set(null);
  }

  createBooking(): void {
    if (!this.auth.isAuthenticated()) {
      this.error.set('Login required before booking.');
      return;
    }

    if (this.bookingForm.invalid) {
      this.bookingForm.markAllAsTouched();
      return;
    }

    const checkIn = this.bookingForm.value.checkIn!;
    const checkOut = this.bookingForm.value.checkOut!;

    if (new Date(checkOut) <= new Date(checkIn)) {
      this.error.set('Check-out must be after check-in.');
      return;
    }

    this.bookingService.create({
      roomId: this.bookingForm.value.roomId!,
      checkIn: new Date(checkIn).toISOString(),
      checkOut: new Date(checkOut).toISOString()
    }).subscribe({
      next: (msg) => {
        this.bookingMessage.set(msg);
        this.error.set(null);
      },
      error: (err) => {
        this.error.set(extractApiError(err));
      }
    });
  }
}
