import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api.config';
import { SearchRoomResult } from '../models/api.models';

export interface SearchQuery {
  location?: string;
  minPrice?: number | null;
  maxPrice?: number | null;
  page?: number;
  pageSize?: number;
}

@Injectable({ providedIn: 'root' })
export class SearchService {
  constructor(private readonly http: HttpClient) {}

  search(query: SearchQuery): Observable<SearchRoomResult[]> {
    let params = new HttpParams()
      .set('page', String(query.page ?? 1))
      .set('pageSize', String(query.pageSize ?? 10));

    if (query.location?.trim()) {
      params = params.set('location', query.location.trim());
    }

    if (query.minPrice !== null && query.minPrice !== undefined) {
      params = params.set('minPrice', String(query.minPrice));
    }

    if (query.maxPrice !== null && query.maxPrice !== undefined) {
      params = params.set('maxPrice', String(query.maxPrice));
    }

    return this.http.get<SearchRoomResult[]>(`${API_BASE_URL}/search`, { params });
  }
}
