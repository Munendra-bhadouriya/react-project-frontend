import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AuthService } from '../../core/services/auth.service';
import { IssueService } from '../../core/services/issue.service';
import { IssueResponse, IssueStatus } from '../../core/models/models';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

/**
 * Issue detail page.
 *
 * Both USER and ADMIN see all the info (description, location, timeline, resolution note).
 * Only ADMIN sees the status-update form and the delete button.
 */
@Component({
  selector: 'app-issue-detail',
  standalone: true,
  imports: [DatePipe, FormsModule, RouterLink, StatusBadgeComponent],
  template: `
    <a routerLink="/issues" class="back">← Back to issues</a>

    @if (loading()) {
      <div class="placeholder">Loading...</div>
    } @else if (errorMsg()) {
      <div class="alert">{{ errorMsg() }}</div>
    } @else {
      @if (issue(); as i) {

        <div class="header card">
          <div class="head-text">
            <p class="ticket">{{ i.ticketNumber }}</p>
            <h1>{{ i.title }}</h1>
          </div>
          <app-status-badge [status]="i.status"/>
        </div>

        <div class="card">
          <h3>Description</h3>
          <p class="description">{{ i.description }}</p>
        </div>

        <div class="info-grid">
          <div class="card">
            <h3>Routing</h3>
            <div class="row"><span>Category</span><strong>{{ i.categoryName }}</strong></div>
            <div class="row"><span>Department</span><strong>{{ i.departmentName }}</strong></div>
          </div>

          <div class="card">
            <h3>Reporter</h3>
            <div class="row"><span>Name</span><strong>{{ i.reporterName }}</strong></div>
            <div class="row"><span>Employee ID</span><strong>{{ i.reporterEmployeeId }}</strong></div>
            <div class="row"><span>Email</span><strong>{{ i.reporterEmail }}</strong></div>
          </div>

          <div class="card">
            <h3>Location</h3>
            <div class="row"><span>Building</span><strong>{{ i.building }}</strong></div>
            <div class="row"><span>Floor</span><strong>{{ i.floor }}</strong></div>
            @if (i.wing) {
              <div class="row"><span>Wing</span><strong>{{ i.wing }}</strong></div>
            }
            @if (i.odc) {
              <div class="row"><span>ODC</span><strong>{{ i.odc }}</strong></div>
            }
          </div>
        </div>

        <div class="card">
          <h3>Timeline</h3>
          <div class="row"><span>Created</span><strong>{{ i.createdAt | date:'medium' }}</strong></div>
          <div class="row"><span>Last updated</span><strong>{{ i.updatedAt | date:'medium' }}</strong></div>
        </div>

        @if (i.resolutionNote) {
          <div class="card note-card">
            <h3>Resolution Note</h3>
            <p>{{ i.resolutionNote }}</p>
          </div>
        }

        <!-- Admin-only actions -->
        @if (auth.isAdmin()) {
          <div class="card">
            <h3>Update Status</h3>
            <div class="form-row">
              <select [(ngModel)]="newStatus">
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
                <option value="CLOSED">Closed</option>
              </select>

              <input
                [(ngModel)]="newNote"
                type="text"
                placeholder="Optional note (e.g. resolution details)"
                class="note-input"
              />

              <button class="btn-primary" (click)="saveStatus(i.id)" [disabled]="saving()">
                {{ saving() ? 'Saving...' : 'Update' }}
              </button>
            </div>
          </div>

          <div class="card danger-zone">
            <h3>Danger Zone</h3>
            <div class="danger-row">
              <p>Permanently delete this issue. This cannot be undone.</p>
              <button class="btn-danger" (click)="deleteIssue(i.id)" [disabled]="deleting()">
                {{ deleting() ? 'Deleting...' : 'Delete' }}
              </button>
            </div>
          </div>
        }

      }
    }
  `,
  styles: [`
    .back {
      display: inline-block;
      margin-bottom: var(--space-4);
      color: var(--text-muted);
      font-size: 13px;
    }
    .back:hover { color: var(--text); }

    .placeholder, .alert {
      padding: var(--space-7);
      text-align: center;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
    }
    .alert {
      background: var(--danger-light);
      color: var(--danger);
      border-color: var(--danger-light);
    }

    .card {
      background: var(--surface);
      padding: var(--space-5);
      border-radius: var(--radius);
      border: 1px solid var(--border);
      box-shadow: var(--shadow-sm);
      margin-bottom: var(--space-4);
    }
    .card h3 {
      margin: 0 0 var(--space-3) 0;
      font-size: 12px;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.5px;
      font-weight: 600;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: var(--space-4);
    }
    .head-text { flex: 1; }
    .head-text .ticket {
      color: var(--text-muted);
      font-size: 13px;
      margin: 0 0 4px 0;
      font-weight: 500;
      letter-spacing: 0.3px;
    }
    .head-text h1 { margin: 0; }

    .description {
      white-space: pre-wrap;
      line-height: 1.6;
      margin: 0;
    }

    .info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: var(--space-4);
      margin-bottom: var(--space-4);
    }
    .info-grid .card { margin-bottom: 0; }

    .row {
      display: flex;
      justify-content: space-between;
      padding: 6px 0;
      font-size: 14px;
      border-bottom: 1px solid var(--border);
      gap: var(--space-3);
    }
    .row:last-child { border-bottom: none; }
    .row span { color: var(--text-muted); }
    .row strong {
      color: var(--text);
      font-weight: 500;
      text-align: right;
      word-break: break-word;
    }

    .note-card { border-left: 4px solid var(--info); }
    .note-card p { margin: 0; line-height: 1.5; }

    .form-row {
      display: flex;
      gap: var(--space-3);
      align-items: stretch;
    }
    .form-row select, .form-row input {
      padding: 10px 12px;
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-sm);
      background: var(--surface);
      font-size: 14px;
    }
    .form-row select { min-width: 150px; }
    .note-input { flex: 1; }
    @media (max-width: 600px) {
      .form-row { flex-direction: column; }
    }

    .danger-zone {
      border: 1px solid var(--danger-light);
    }
    .danger-zone h3 { color: var(--danger); }
    .danger-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: var(--space-4);
    }
    .danger-row p {
      margin: 0;
      color: var(--text-muted);
      font-size: 14px;
    }
  `]
})
export class IssueDetailComponent implements OnInit {
  auth = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private issueService = inject(IssueService);

  issue = signal<IssueResponse | null>(null);
  loading = signal(true);
  saving = signal(false);
  deleting = signal(false);
  errorMsg = signal<string | null>(null);

  newStatus: IssueStatus = 'IN_PROGRESS';
  newNote = '';

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.load(id);
  }

  private load(id: number): void {
    this.loading.set(true);
    this.issueService.getById(id).subscribe({
      next: (data) => {
        this.issue.set(data);
        this.newStatus = data.status === 'OPEN' ? 'IN_PROGRESS' : data.status;
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMsg.set(err.error?.message ?? 'Failed to load issue');
        this.loading.set(false);
      }
    });
  }

  saveStatus(id: number): void {
    this.saving.set(true);
    this.issueService.updateStatus(id, {
      status: this.newStatus,
      note: this.newNote || undefined
    }).subscribe({
      next: (updated) => {
        this.issue.set(updated);
        this.newNote = '';
        this.saving.set(false);
      },
      error: (err) => {
        this.errorMsg.set(err.error?.message ?? 'Update failed');
        this.saving.set(false);
      }
    });
  }

  deleteIssue(id: number): void {
    if (!confirm('Are you sure? This permanently deletes the issue.')) return;
    this.deleting.set(true);
    this.issueService.delete(id).subscribe({
      next: () => this.router.navigate(['/issues']),
      error: (err) => {
        this.errorMsg.set(err.error?.message ?? 'Delete failed');
        this.deleting.set(false);
      }
    });
  }
}
