import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api.config';
import { Hotel } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class HotelService {
  constructor(private readonly http: HttpClient) {}

  getAll(): Observable<Hotel[]> {
    return this.http.get<Hotel[]>(`${API_BASE_URL}/hotel`);
  }

  add(payload: Pick<Hotel, 'name' | 'location'>): Observable<string> {
    return this.http.post(`${API_BASE_URL}/hotel`, payload, { responseType: 'text' });
  }

  update(id: number, payload: Pick<Hotel, 'name' | 'location'>): Observable<string> {
    return this.http.put(`${API_BASE_URL}/hotel/${id}`, payload, { responseType: 'text' });
  }

  delete(id: number): Observable<string> {
    return this.http.delete(`${API_BASE_URL}/hotel/${id}`, { responseType: 'text' });
  }
}
