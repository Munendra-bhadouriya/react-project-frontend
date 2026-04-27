import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Category, Department, Location } from '../models/models';

@Injectable({ providedIn: 'root' })
export class LookupService {
  private http = inject(HttpClient);
  private url = `${environment.apiBaseUrl}/lookup`;

  getLocations(): Observable<Location[]> {
    return this.http.get<Location[]>(`${this.url}/locations`);
  }

  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.url}/categories`);
  }

  getDepartments(): Observable<Department[]> {
    return this.http.get<Department[]>(`${this.url}/departments`);
  }
}
