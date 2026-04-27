import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { CreateIssueRequest, IssueResponse, UpdateStatusRequest } from '../models/models';

@Injectable({ providedIn: 'root' })
export class IssueService {
  private http = inject(HttpClient);
  private url = `${environment.apiBaseUrl}/issues`;

  create(req: CreateIssueRequest): Observable<IssueResponse> {
    return this.http.post<IssueResponse>(this.url, req);
  }

  /** Admin view - all issues. */
  getAll(): Observable<IssueResponse[]> {
    return this.http.get<IssueResponse[]>(this.url);
  }

  /** User view - only their own issues, by email. */
  getMy(email: string): Observable<IssueResponse[]> {
    const params = new HttpParams().set('email', email);
    return this.http.get<IssueResponse[]>(`${this.url}/my`, { params });
  }

  getById(id: number): Observable<IssueResponse> {
    return this.http.get<IssueResponse>(`${this.url}/${id}`);
  }

  updateStatus(id: number, req: UpdateStatusRequest): Observable<IssueResponse> {
    return this.http.patch<IssueResponse>(`${this.url}/${id}/status`, req);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
