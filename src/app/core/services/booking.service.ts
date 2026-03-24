import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api.config';
import { BookingHistory, CreateBookingRequest } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class BookingService {
  constructor(private readonly http: HttpClient) {}

  create(payload: CreateBookingRequest): Observable<string> {
    return this.http.post(`${API_BASE_URL}/booking`, payload, { responseType: 'text' });
  }

  myBookings(): Observable<BookingHistory[]> {
    return this.http.get<BookingHistory[]>(`${API_BASE_URL}/booking/my-bookings`);
  }

  cancel(id: number): Observable<string> {
    return this.http.delete(`${API_BASE_URL}/booking/${id}`, { responseType: 'text' });
  }
}
