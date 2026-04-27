import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { DashboardService } from '../../core/services/dashboard.service';
import { DashboardStats } from '../../core/models/models';

/**
 * Dashboard page (home).
 *
 * - ADMIN: sees stats for ALL issues across the office
 * - USER:  sees stats only for their own issues
 *
 * Both views look the same - the only difference is which API endpoint we call
 * and the wording on the title and the "total" card label.
 */
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="header">
      <div>
        <h1>Dashboard</h1>
        <p class="subtitle">
          @if (auth.isAdmin()) {
            Overview of all issues across the office.
          } @else {
            Your personal issue tracker.
          }
        </p>
      </div>
      <a routerLink="/issues/new" class="btn-primary">+ Raise New Issue</a>
    </div>

    @if (loading()) {
      <div class="placeholder">Loading...</div>
    } @else {
      @if (stats(); as s) {
        <div class="stats">
          <div class="card big">
            <div class="num">{{ s.total }}</div>
            <div class="lbl">{{ auth.isAdmin() ? 'Total Issues' : 'My Issues' }}</div>
          </div>

          <div class="card warn">
            <div class="num">{{ s.open }}</div>
            <div class="lbl">Open</div>
          </div>

          <div class="card info">
            <div class="num">{{ s.inProgress }}</div>
            <div class="lbl">In Progress</div>
          </div>

          <div class="card success">
            <div class="num">{{ s.resolved }}</div>
            <div class="lbl">Resolved</div>
          </div>

          <div class="card mute">
            <div class="num">{{ s.closed }}</div>
            <div class="lbl">Closed</div>
          </div>
        </div>

        <div class="actions">
          <a routerLink="/issues" class="btn-secondary">
            {{ auth.isAdmin() ? 'View all issues →' : 'View my issues →' }}
          </a>
        </div>
      }
    }
  `,
  styles: [`
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: var(--space-6);
    }
    .subtitle { color: var(--text-muted); margin: 4px 0 0 0; }

    .placeholder {
      padding: var(--space-7);
      text-align: center;
      color: var(--text-muted);
      background: var(--surface);
      border-radius: var(--radius);
      border: 1px solid var(--border);
    }

    .stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: var(--space-4);
      margin-bottom: var(--space-5);
    }

    .card {
      background: var(--surface);
      padding: var(--space-5);
      border-radius: var(--radius);
      border: 1px solid var(--border);
      box-shadow: var(--shadow-sm);
      border-left: 4px solid var(--border);
      transition: transform 120ms ease, box-shadow 120ms ease;
    }
    .card:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow);
    }

    .card .num {
      font-size: 32px;
      font-weight: 700;
      color: var(--text);
      line-height: 1.1;
    }
    .card .lbl {
      color: var(--text-muted);
      font-size: 13px;
      margin-top: 6px;
      font-weight: 500;
    }

    .card.big     { border-left-color: var(--primary); }
    .card.warn    { border-left-color: var(--warning); }
    .card.info    { border-left-color: var(--info); }
    .card.success { border-left-color: var(--success); }
    .card.mute    { border-left-color: var(--text-subtle); }

    .actions { margin-top: var(--space-5); }
  `]
})
export class DashboardComponent implements OnInit {
  auth = inject(AuthService);
  private dashboardService = inject(DashboardService);

  stats = signal<DashboardStats | null>(null);
  loading = signal(true);

  ngOnInit(): void {
    // Branch based on role: admin sees all, user sees only their own
    const user = this.auth.currentUser();
    if (!user) return;  // Shouldn't happen because of authGuard, but safe

    const call$ = this.auth.isAdmin()
      ? this.dashboardService.getStats()
      : this.dashboardService.getMyStats(user.email);

    call$.subscribe({
      next: (s) => {
        this.stats.set(s);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
