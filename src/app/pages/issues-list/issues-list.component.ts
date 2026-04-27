import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { IssueService } from '../../core/services/issue.service';
import { IssueResponse, IssueStatus } from '../../core/models/models';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

/**
 * Lists issues:
 *   - ADMIN: shows ALL issues, with reporter column
 *   - USER:  shows only their own issues, no reporter column (it's all them)
 */
@Component({
  selector: 'app-issues-list',
  standalone: true,
  imports: [DatePipe, FormsModule, RouterLink, StatusBadgeComponent],
  template: `
    <div class="header">
      <div>
        <h1>{{ auth.isAdmin() ? 'All Issues' : 'My Issues' }}</h1>
        <p class="subtitle">{{ filtered().length }} of {{ issues().length }} shown</p>
      </div>
      <a routerLink="/issues/new" class="btn-primary">+ Raise New Issue</a>
    </div>

    <div class="filters">
      <input
        type="text"
        placeholder="Search by title or ticket number..."
        [ngModel]="search()"
        (ngModelChange)="search.set($event)"
        class="search"
      />

      <select
        [ngModel]="statusFilter()"
        (ngModelChange)="statusFilter.set($event)"
        class="status-select"
      >
        <option value="ALL">All statuses</option>
        <option value="OPEN">Open</option>
        <option value="IN_PROGRESS">In Progress</option>
        <option value="RESOLVED">Resolved</option>
        <option value="CLOSED">Closed</option>
      </select>
    </div>

    @if (loading()) {
      <div class="empty">Loading issues...</div>
    } @else if (filtered().length === 0) {
      <div class="empty">
        @if (issues().length === 0) {
          <p>No issues yet.</p>
          <a routerLink="/issues/new" class="btn-primary">Raise the first issue</a>
        } @else {
          <p>No issues match your filters.</p>
        }
      </div>
    } @else {
      <div class="card-table">
        <table>
          <thead>
            <tr>
              <th>Ticket</th>
              <th>Title</th>
              @if (auth.isAdmin()) {
                <th>Reporter</th>
              }
              <th>Department</th>
              <th>Status</th>
              <th>Created</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            @for (issue of filtered(); track issue.id) {
              <tr [routerLink]="['/issues', issue.id]">
                <td><strong>{{ issue.ticketNumber }}</strong></td>
                <td>{{ issue.title }}</td>
                @if (auth.isAdmin()) {
                  <td>{{ issue.reporterName }}</td>
                }
                <td>{{ issue.departmentName }}</td>
                <td><app-status-badge [status]="issue.status"/></td>
                <td class="muted">{{ issue.createdAt | date:'mediumDate' }}</td>
                <td class="arrow">→</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
  styles: [`
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: var(--space-5);
    }
    .subtitle { color: var(--text-muted); margin: 4px 0 0 0; }

    .filters {
      display: flex;
      gap: var(--space-3);
      margin-bottom: var(--space-4);
    }
    .search {
      flex: 1;
      padding: 10px 14px;
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-sm);
      background: var(--surface);
    }
    .status-select {
      padding: 10px 14px;
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-sm);
      background: var(--surface);
      min-width: 160px;
    }

    .empty {
      padding: var(--space-7);
      text-align: center;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      color: var(--text-muted);
    }
    .empty p { margin: 0 0 var(--space-4); }

    .card-table {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      overflow: hidden;
      box-shadow: var(--shadow-sm);
    }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 12px 16px; text-align: left; font-size: 14px; }
    th {
      background: var(--bg);
      color: var(--text-muted);
      font-weight: 600;
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    tbody tr {
      border-top: 1px solid var(--border);
      cursor: pointer;
      transition: background 80ms;
    }
    tbody tr:hover { background: var(--bg); }
    .muted { color: var(--text-muted); }
    .arrow {
      color: var(--text-subtle);
      font-size: 18px;
      width: 1em;
    }
  `]
})
export class IssuesListComponent implements OnInit {
  auth = inject(AuthService);
  private issueService = inject(IssueService);

  issues = signal<IssueResponse[]>([]);
  loading = signal(true);

  search = signal('');
  statusFilter = signal<'ALL' | IssueStatus>('ALL');

  filtered = computed(() => {
    const all = this.issues();
    const q = this.search().toLowerCase().trim();
    const f = this.statusFilter();

    return all.filter(i => {
      if (f !== 'ALL' && i.status !== f) return false;
      if (q && !i.title.toLowerCase().includes(q) && !i.ticketNumber.toLowerCase().includes(q)) return false;
      return true;
    });
  });

  ngOnInit(): void {
    const user = this.auth.currentUser();
    if (!user) return;

    const call$ = this.auth.isAdmin()
      ? this.issueService.getAll()
      : this.issueService.getMy(user.email);

    call$.subscribe({
      next: (data) => {
        this.issues.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
