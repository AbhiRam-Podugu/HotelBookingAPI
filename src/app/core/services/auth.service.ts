import { HttpClient } from '@angular/common/http';
import { Injectable, computed, signal } from '@angular/core';
import { tap } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api.config';
import { AuthRequest, UserTokenClaims } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly tokenStorageKey = 'hotel.jwt.token';
  private readonly tokenSignal = signal<string | null>(localStorage.getItem(this.tokenStorageKey));

  readonly token = computed(() => this.tokenSignal());
  readonly isAuthenticated = computed(() => !!this.tokenSignal());
  readonly user = computed(() => this.decodeToken(this.tokenSignal()));
  readonly isAdmin = computed(() => this.user()?.role === 'Admin');

  constructor(private readonly http: HttpClient) {}

  register(payload: AuthRequest): Observable<string> {
    return this.http.post(`${API_BASE_URL}/auth/register`, payload, {
      responseType: 'text'
    });
  }

  login(payload: AuthRequest): Observable<string> {
    return this.http.post(`${API_BASE_URL}/auth/login`, payload, {
      responseType: 'text'
    }).pipe(
      tap((token) => this.setToken(token))
    );
  }

  logout(): void {
    this.clearToken();
  }

  getRawToken(): string | null {
    return this.tokenSignal();
  }

  private setToken(token: string): void {
    localStorage.setItem(this.tokenStorageKey, token);
    this.tokenSignal.set(token);
  }

  private clearToken(): void {
    localStorage.removeItem(this.tokenStorageKey);
    this.tokenSignal.set(null);
  }

  private decodeToken(token: string | null): UserTokenClaims | null {
    if (!token) {
      return null;
    }

    try {
      const payloadBase64 = token.split('.')[1];
      if (!payloadBase64) {
        return null;
      }

      const normalized = payloadBase64.replace(/-/g, '+').replace(/_/g, '/');
      const decoded = JSON.parse(atob(normalized));

      return {
        userId: Number(decoded['UserId']),
        email: decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'],
        role: decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/role']
          ?? decoded['http://schemas.microsoft.com/ws/2008/06/identity/claims/role']
          ?? '',
        exp: decoded['exp']
      };
    } catch {
      this.clearToken();
      return null;
    }
  }
}
