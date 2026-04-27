import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { DashboardStats } from '../models/models';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private http = inject(HttpClient);
  private url = `${environment.apiBaseUrl}/dashboard`;

  /** Admin - stats for all issues. */
  getStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(this.url);
  }

  /** User - stats for issues raised by this email. */
  getMyStats(email: string): Observable<DashboardStats> {
    const params = new HttpParams().set('email', email);
    return this.http.get<DashboardStats>(`${this.url}/my`, { params });
  }
}
