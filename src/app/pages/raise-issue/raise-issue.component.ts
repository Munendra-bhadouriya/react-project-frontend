import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { forkJoin } from 'rxjs';

import { AuthService } from '../../core/services/auth.service';
import { IssueService } from '../../core/services/issue.service';
import { LookupService } from '../../core/services/lookup.service';
import { Category, Location } from '../../core/models/models';

/**
 * Raise Issue page using Reactive Forms.
 *
 * Reporter name and email come from the logged-in user (read-only display).
 * Only employee ID, title, description, category, and location need to be entered.
 */
@Component({
  selector: 'app-raise-issue',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="page">
      <a routerLink="/issues" class="back">← Back to issues</a>

      <div class="card">
        <h1>Raise an Issue</h1>
        <p class="subtitle">
          Pick the right category — your issue is automatically routed to the responsible department.
        </p>

        <form [formGroup]="form" (ngSubmit)="submit()" class="form">

          <div class="reporter-row">
            <div class="reporter-info">
              <span class="label">Raising as</span>
              <strong>{{ auth.currentUser()?.name }}</strong>
              <span class="email">{{ auth.currentUser()?.email }}</span>
            </div>
          </div>

          <div class="field">
            <label>Employee ID *</label>
            <input formControlName="reporterEmployeeId" placeholder="e.g. EMP-1001"/>
          </div>

          <div class="field">
            <label>Title *</label>
            <input formControlName="title" placeholder="Short summary, e.g. AC not cooling"/>
          </div>

          <div class="field">
            <label>Description *</label>
            <textarea formControlName="description" rows="4"
                      placeholder="Detailed explanation of the issue"></textarea>
          </div>

          <div class="row">
            <div class="field">
              <label>Category *</label>
              <select formControlName="categoryId">
                <option [ngValue]="null" disabled>Select a category</option>
                @for (cat of categories(); track cat.id) {
                  <option [ngValue]="cat.id">
                    {{ cat.name }} → {{ cat.departmentName }}
                  </option>
                }
              </select>
            </div>

            <div class="field">
              <label>Location *</label>
              <select formControlName="locationId">
                <option [ngValue]="null" disabled>Select a location</option>
                @for (loc of locations(); track loc.id) {
                  <option [ngValue]="loc.id">
                    {{ loc.building }} - Floor {{ loc.floor }}
                    @if (loc.wing) { · {{ loc.wing }} }
                    @if (loc.odc)  { · {{ loc.odc }}  }
                  </option>
                }
              </select>
            </div>
          </div>

          @if (errorMsg()) {
            <div class="alert">{{ errorMsg() }}</div>
          }

          <div class="actions">
            <a routerLink="/issues" class="btn-secondary">Cancel</a>
            <button type="submit" class="btn-primary" [disabled]="form.invalid || submitting()">
              {{ submitting() ? 'Submitting...' : 'Submit Issue' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .page { max-width: 720px; margin: 0 auto; }

    .back {
      display: inline-block;
      margin-bottom: var(--space-4);
      color: var(--text-muted);
      font-size: 13px;
    }
    .back:hover { color: var(--text); }

    .card {
      background: var(--surface);
      padding: var(--space-6);
      border-radius: var(--radius);
      border: 1px solid var(--border);
      box-shadow: var(--shadow-sm);
    }

    h1 { margin-bottom: 6px; }
    .subtitle { color: var(--text-muted); margin: 0 0 var(--space-5) 0; }

    .form { display: flex; flex-direction: column; gap: var(--space-4); }
    .row { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-4); }
    @media (max-width: 600px) {
      .row { grid-template-columns: 1fr; }
    }

    .reporter-row {
      padding: var(--space-3) var(--space-4);
      background: var(--bg);
      border-radius: var(--radius-sm);
      border: 1px solid var(--border);
    }
    .reporter-info {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      flex-wrap: wrap;
    }
    .reporter-info .label {
      font-size: 12px;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.5px;
      font-weight: 600;
    }
    .reporter-info strong { color: var(--text); }
    .reporter-info .email {
      color: var(--text-muted);
      font-size: 13px;
    }

    .field { display: flex; flex-direction: column; gap: 6px; }
    .field label { font-weight: 500; font-size: 13px; color: var(--text); }
    .field input, .field select, .field textarea {
      padding: 10px 12px;
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-sm);
      background: var(--surface);
      font-family: inherit;
      font-size: 14px;
    }
    .field textarea { resize: vertical; }

    .alert {
      padding: 10px 14px;
      background: var(--danger-light);
      color: var(--danger);
      border-radius: var(--radius-sm);
      font-size: 14px;
    }

    .actions {
      display: flex;
      gap: var(--space-3);
      justify-content: flex-end;
      margin-top: var(--space-3);
    }
    .actions .btn-secondary {
      text-decoration: none;
      display: inline-block;
      text-align: center;
      line-height: 22px;
    }
  `]
})
export class RaiseIssueComponent implements OnInit {
  auth = inject(AuthService);
  private fb = inject(FormBuilder);
  private issueService = inject(IssueService);
  private lookup = inject(LookupService);
  private router = inject(Router);

  categories = signal<Category[]>([]);
  locations = signal<Location[]>([]);
  submitting = signal(false);
  errorMsg = signal<string | null>(null);

  form = this.fb.nonNullable.group({
    reporterEmployeeId: ['', Validators.required],
    title: ['', [Validators.required, Validators.maxLength(200)]],
    description: ['', Validators.required],
    categoryId: [null as number | null, Validators.required],
    locationId: [null as number | null, Validators.required]
  });

  ngOnInit(): void {
    forkJoin({
      cats: this.lookup.getCategories(),
      locs: this.lookup.getLocations()
    }).subscribe({
      next: ({ cats, locs }) => {
        this.categories.set(cats);
        this.locations.set(locs);
      },
      error: (e) => this.errorMsg.set(e.error?.message ?? 'Failed to load lookups')
    });
  }

  submit(): void {
    if (this.form.invalid) return;
    const user = this.auth.currentUser();
    if (!user) return;

    this.submitting.set(true);
    this.errorMsg.set(null);

    const payload = {
      ...this.form.getRawValue(),
      reporterName: user.name,
      reporterEmail: user.email
    };

    this.issueService.create(payload as any).subscribe({
      next: (issue) => this.router.navigate(['/issues', issue.id]),
      error: (err: HttpErrorResponse) => {
        this.errorMsg.set(err.error?.message ?? 'Failed to create issue');
        this.submitting.set(false);
      }
    });
  }
}
