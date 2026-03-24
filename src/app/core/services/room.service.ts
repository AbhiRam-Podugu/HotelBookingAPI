import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api.config';
import { CreateRoomRequest, RoomBasic, RoomByHotel, UpdateRoomRequest } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class RoomService {
  constructor(private readonly http: HttpClient) {}

  getByHotel(hotelId: number): Observable<RoomByHotel[]> {
    return this.http.get<RoomByHotel[]>(`${API_BASE_URL}/room/${hotelId}`);
  }

  getAll(): Observable<RoomBasic[]> {
    return this.http.get<RoomBasic[]>(`${API_BASE_URL}/room`);
  }

  add(payload: CreateRoomRequest): Observable<string> {
    return this.http.post(`${API_BASE_URL}/room`, payload, { responseType: 'text' });
  }

  update(id: number, payload: UpdateRoomRequest): Observable<string> {
    return this.http.put(`${API_BASE_URL}/room/${id}`, payload, { responseType: 'text' });
  }

  delete(id: number): Observable<string> {
    return this.http.delete(`${API_BASE_URL}/room/${id}`, { responseType: 'text' });
  }
}
