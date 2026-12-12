import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, tap, throwError } from 'rxjs';
import { API_CONFIG } from '../core/config/api.config';
import { ApiResponse } from '../core/models/api-response.model';
import { LoginRequest, LoginResponse, UserInfo } from '../core/models/auth.model';

const TOKEN_KEY = 'ems_auth_token';
const EXPIRES_KEY = 'ems_auth_expires';
const USER_KEY = 'ems_auth_user';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  readonly currentUser = signal<UserInfo | null>(this.loadStoredUser());

  login(request: LoginRequest): Observable<ApiResponse<LoginResponse>> {
    return this.http.post<ApiResponse<LoginResponse>>(API_CONFIG.auth.login, request).pipe(
      tap(response => {
        if (response.success && response.data) {
          this.persistSession(response.data, request.rememberMe);
        }
      }),
      catchError((error: HttpErrorResponse) => throwError(() => error))
    );
  }

  logout(redirectToLogin = true): void {
    this.clearStorage();
    this.currentUser.set(null);
    if (redirectToLogin) {
      this.router.navigate(['/login']);
    }
  }

  getToken(): string | null {
    const token = sessionStorage.getItem(TOKEN_KEY) ?? localStorage.getItem(TOKEN_KEY);
    const expiresAt = sessionStorage.getItem(EXPIRES_KEY) ?? localStorage.getItem(EXPIRES_KEY);

    if (!token || !expiresAt) {
      return null;
    }

    const expiryTime = Date.parse(expiresAt);
    if (Number.isNaN(expiryTime) || expiryTime <= Date.now()) {
      this.clearStorage();
      this.currentUser.set(null);
      return null;
    }

    return token;
  }

  isAuthenticated(): boolean {
    return this.getToken() !== null;
  }

  private persistSession(data: LoginResponse, rememberMe: boolean): void {
    this.clearStorage();
    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem(TOKEN_KEY, data.token);
    storage.setItem(EXPIRES_KEY, data.expiresAt);
    storage.setItem(USER_KEY, JSON.stringify(data.user));
    this.currentUser.set(data.user);
  }

  private loadStoredUser(): UserInfo | null {
    if (!this.getToken()) {
      return null;
    }
    const raw = sessionStorage.getItem(USER_KEY) ?? localStorage.getItem(USER_KEY);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as UserInfo;
    } catch {
      this.clearStorage();
      return null;
    }
  }

  private clearStorage(): void {
    [sessionStorage, localStorage].forEach(store => {
      store.removeItem(TOKEN_KEY);
      store.removeItem(EXPIRES_KEY);
      store.removeItem(USER_KEY);
    });
  }
}
