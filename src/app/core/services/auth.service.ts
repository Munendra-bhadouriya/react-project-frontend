import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { LoginRequest, SignupRequest, User } from '../models/models';

const STORAGE_KEY = 'react.user';

/**
 * Handles signup / login / logout.
 *
 * The logged-in user is stored as a signal AND in localStorage so refreshing
 * the browser keeps you logged in.
 *
 * computed() values re-derive automatically when the user signal changes.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private url = `${environment.apiBaseUrl}/auth`;

  // Reactive state
  private readonly _user = signal<User | null>(this.loadFromStorage());

  readonly currentUser = this._user.asReadonly();
  readonly isLoggedIn = computed(() => this._user() !== null);
  readonly isAdmin    = computed(() => this._user()?.role === 'ADMIN');

  signup(req: SignupRequest): Observable<User> {
    return this.http.post<User>(`${this.url}/signup`, req)
      .pipe(tap(user => this.setSession(user)));
  }

  login(req: LoginRequest): Observable<User> {
    return this.http.post<User>(`${this.url}/login`, req)
      .pipe(tap(user => this.setSession(user)));
  }

  logout(): void {
    localStorage.removeItem(STORAGE_KEY);
    this._user.set(null);
    this.router.navigate(['/login']);
  }

  private setSession(user: User): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    this._user.set(user);
  }

  private loadFromStorage(): User | null {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    try { return JSON.parse(raw) as User; }
    catch { return null; }
  }
}
