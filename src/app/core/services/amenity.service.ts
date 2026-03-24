import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api.config';
import { Amenity } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class AmenityService {
  constructor(private readonly http: HttpClient) {}

  getAll(): Observable<Amenity[]> {
    return this.http.get<Amenity[]>(`${API_BASE_URL}/amenity`);
  }

  add(name: string): Observable<string> {
    const params = new HttpParams().set('name', name);
    return this.http.post(`${API_BASE_URL}/amenity`, null, { params, responseType: 'text' });
  }

  update(id: number, name: string): Observable<string> {
    const params = new HttpParams().set('name', name);
    return this.http.put(`${API_BASE_URL}/amenity/${id}`, null, { params, responseType: 'text' });
  }

  delete(id: number): Observable<string> {
    return this.http.delete(`${API_BASE_URL}/amenity/${id}`, { responseType: 'text' });
  }
}
