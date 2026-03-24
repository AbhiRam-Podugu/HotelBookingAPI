import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Amenity, Hotel, RoomBasic } from '../../core/models/api.models';
import { AmenityService } from '../../core/services/amenity.service';
import { HotelService } from '../../core/services/hotel.service';
import { RoomService } from '../../core/services/room.service';
import { extractApiError } from '../../core/services/error.util';

@Component({
  selector: 'app-admin-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './admin-page.component.html',
  styleUrl: './admin-page.component.scss'
})
export class AdminPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);

  readonly hotels = signal<Hotel[]>([]);
  readonly amenities = signal<Amenity[]>([]);
  readonly rooms = signal<RoomBasic[]>([]);
  readonly message = signal<string | null>(null);
  readonly error = signal<string | null>(null);

  readonly hotelForm = this.fb.group({
    id: [null as number | null],
    name: ['', [Validators.required]],
    location: ['', [Validators.required]]
  });

  readonly amenityForm = this.fb.group({
    id: [null as number | null],
    name: ['', [Validators.required]]
  });

  readonly roomCreateForm = this.fb.group({
    hotelId: [0, [Validators.required, Validators.min(1)]],
    type: ['', [Validators.required]],
    price: [0, [Validators.required, Validators.min(1)]],
    amenityIds: ['']
  });

  readonly roomUpdateForm = this.fb.group({
    id: [0, [Validators.required, Validators.min(1)]],
    type: ['', [Validators.required]],
    price: [0, [Validators.required, Validators.min(1)]],
    amenityIds: ['']
  });

  readonly roomDeleteForm = this.fb.group({
    id: [0, [Validators.required, Validators.min(1)]]
  });

  constructor(
    private readonly hotelService: HotelService,
    private readonly amenityService: AmenityService,
    private readonly roomService: RoomService
  ) {}

  ngOnInit(): void {
    this.refreshAll();
  }

  refreshAll(): void {
    this.hotelService.getAll().subscribe({
      next: (data) => this.hotels.set(data),
      error: (err) => this.error.set(extractApiError(err))
    });

    this.amenityService.getAll().subscribe({
      next: (data) => this.amenities.set(data),
      error: (err) => this.error.set(extractApiError(err))
    });

    this.roomService.getAll().subscribe({
      next: (data) => this.rooms.set(data),
      error: (err) => this.error.set(extractApiError(err))
    });
  }

  saveHotel(): void {
    if (this.hotelForm.invalid) {
      this.hotelForm.markAllAsTouched();
      return;
    }

    const id = this.hotelForm.value.id;
    const payload = {
      name: this.hotelForm.value.name!.trim(),
      location: this.hotelForm.value.location!.trim()
    };

    const request = id
      ? this.hotelService.update(id, payload)
      : this.hotelService.add(payload);

    request.subscribe({
      next: (msg) => {
        this.message.set(msg);
        this.error.set(null);
        this.hotelForm.reset({ id: null, name: '', location: '' });
        this.refreshAll();
      },
      error: (err) => this.error.set(extractApiError(err))
    });
  }

  editHotel(hotel: Hotel): void {
    this.hotelForm.patchValue(hotel);
  }

  deleteHotel(id: number): void {
    this.hotelService.delete(id).subscribe({
      next: (msg) => {
        this.message.set(msg);
        this.error.set(null);
        this.refreshAll();
      },
      error: (err) => this.error.set(extractApiError(err))
    });
  }

  saveAmenity(): void {
    if (this.amenityForm.invalid) {
      this.amenityForm.markAllAsTouched();
      return;
    }

    const id = this.amenityForm.value.id;
    const name = this.amenityForm.value.name!.trim();
    const request = id
      ? this.amenityService.update(id, name)
      : this.amenityService.add(name);

    request.subscribe({
      next: (msg) => {
        this.message.set(msg);
        this.error.set(null);
        this.amenityForm.reset({ id: null, name: '' });
        this.refreshAll();
      },
      error: (err) => this.error.set(extractApiError(err))
    });
  }

  editAmenity(amenity: Amenity): void {
    this.amenityForm.patchValue(amenity);
  }

  deleteAmenity(id: number): void {
    this.amenityService.delete(id).subscribe({
      next: (msg) => {
        this.message.set(msg);
        this.error.set(null);
        this.refreshAll();
      },
      error: (err) => this.error.set(extractApiError(err))
    });
  }

  createRoom(): void {
    if (this.roomCreateForm.invalid) {
      this.roomCreateForm.markAllAsTouched();
      return;
    }

    this.roomService.add({
      hotelId: this.roomCreateForm.value.hotelId!,
      type: this.roomCreateForm.value.type!.trim(),
      price: this.roomCreateForm.value.price!,
      amenityIds: this.parseAmenityIds(this.roomCreateForm.value.amenityIds)
    }).subscribe({
      next: (msg) => {
        this.message.set(msg);
        this.error.set(null);
        this.roomCreateForm.reset({ hotelId: 0, type: '', price: 0, amenityIds: '' });
        this.refreshAll();
      },
      error: (err) => this.error.set(extractApiError(err))
    });
  }

  updateRoom(): void {
    if (this.roomUpdateForm.invalid) {
      this.roomUpdateForm.markAllAsTouched();
      return;
    }

    this.roomService.update(this.roomUpdateForm.value.id!, {
      type: this.roomUpdateForm.value.type!.trim(),
      price: this.roomUpdateForm.value.price!,
      amenityIds: this.parseAmenityIds(this.roomUpdateForm.value.amenityIds)
    }).subscribe({
      next: (msg) => {
        this.message.set(msg);
        this.error.set(null);
        this.refreshAll();
      },
      error: (err) => this.error.set(extractApiError(err))
    });
  }

  deleteRoom(): void {
    if (this.roomDeleteForm.invalid) {
      this.roomDeleteForm.markAllAsTouched();
      return;
    }

    this.roomService.delete(this.roomDeleteForm.value.id!).subscribe({
      next: (msg) => {
        this.message.set(msg);
        this.error.set(null);
        this.roomDeleteForm.reset({ id: 0 });
        this.refreshAll();
      },
      error: (err) => this.error.set(extractApiError(err))
    });
  }

  private parseAmenityIds(raw: string | null | undefined): number[] {
    if (!raw) {
      return [];
    }

    return raw
      .split(',')
      .map((x) => Number(x.trim()))
      .filter((x) => Number.isInteger(x) && x > 0);
  }
}
