import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { AuthService } from '../../core/services/auth.service';
import { Role } from '../../core/models/models';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="card">
        <div class="brand">
          <span class="logo">R</span>
          <span class="title">R.E.A.C.T.</span>
        </div>

        <h1>Create your account</h1>
        <p class="subtitle">Sign up to start raising issues</p>

        <form [formGroup]="form" (ngSubmit)="submit()" class="form">
          <div class="field">
            <label>Full name</label>
            <input formControlName="name" placeholder="e.g. Alice Johnson"/>
          </div>

          <div class="field">
            <label>Email</label>
            <input type="email" formControlName="email" placeholder="you@example.com"/>
          </div>

          <div class="field">
            <label>Password</label>
            <input type="password" formControlName="password" placeholder="At least 6 chars"/>
          </div>

          <div class="field">
            <label>Account type</label>
            <div class="toggle">
              <button type="button"
                      [class.active]="form.controls.role.value === 'USER'"
                      (click)="setRole('USER')">
                User
              </button>
              <button type="button"
                      [class.active]="form.controls.role.value === 'ADMIN'"
                      (click)="setRole('ADMIN')">
                Admin
              </button>
            </div>
            <p class="hint">
              @if (form.controls.role.value === 'USER') {
                Raise and track your own issues.
              } @else {
                See all issues, change status, delete.
              }
            </p>
          </div>

          @if (errorMsg()) {
            <div class="alert">{{ errorMsg() }}</div>
          }

          <button type="submit" class="btn-primary" [disabled]="form.invalid || loading()">
            {{ loading() ? 'Creating...' : 'Create account' }}
          </button>
        </form>

        <p class="footer">
          Already have an account? <a routerLink="/login">Log in</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .auth-page {
      min-height: calc(100vh - 60px);
      display: grid;
      place-items: center;
      padding: var(--space-5);
    }
    .card {
      width: 100%;
      max-width: 460px;
      background: var(--surface);
      padding: var(--space-6);
      border-radius: var(--radius);
      border: 1px solid var(--border);
      box-shadow: var(--shadow);
    }
    .brand {
      display: flex; align-items: center; gap: var(--space-3);
      margin-bottom: var(--space-5);
    }
    .logo {
      width: 36px; height: 36px;
      background: var(--primary); color: white;
      border-radius: var(--radius-sm);
      display: grid; place-items: center;
      font-weight: 700;
    }
    .title { font-weight: 700; letter-spacing: 0.5px; }

    h1 { margin: 0 0 4px 0; font-size: 22px; }
    .subtitle { color: var(--text-muted); margin: 0 0 var(--space-5) 0; }

    .form { display: flex; flex-direction: column; gap: var(--space-4); }
    .field { display: flex; flex-direction: column; gap: 6px; }
    .field label { font-weight: 500; font-size: 13px; }
    .field input {
      padding: 10px 12px;
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-sm);
      font-size: 14px;
    }

    .toggle {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0;
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-sm);
      overflow: hidden;
    }
    .toggle button {
      padding: 10px;
      background: var(--surface);
      border: none;
      cursor: pointer;
      font-weight: 500;
      color: var(--text-muted);
      transition: background 120ms, color 120ms;
    }
    .toggle button:first-child { border-right: 1px solid var(--border-strong); }
    .toggle button:hover:not(.active) { background: var(--bg); }
    .toggle button.active {
      background: var(--primary);
      color: white;
    }

    .hint { font-size: 12px; color: var(--text-muted); margin: 4px 0 0 0; }

    .alert {
      padding: 10px 14px;
      background: var(--danger-light); color: var(--danger);
      border-radius: var(--radius-sm); font-size: 14px;
    }

    .btn-primary { padding: 12px; font-size: 15px; margin-top: 4px; }

    .footer {
      text-align: center; margin: var(--space-5) 0 0 0;
      color: var(--text-muted); font-size: 14px;
    }
  `]
})
export class SignupComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  loading = signal(false);
  errorMsg = signal<string | null>(null);

  form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    role: ['USER' as Role, Validators.required]
  });

  setRole(role: Role): void {
    this.form.controls.role.setValue(role);
  }

  submit(): void {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.errorMsg.set(null);

    this.auth.signup(this.form.getRawValue()).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (err: HttpErrorResponse) => {
        this.errorMsg.set(err.error?.message ?? 'Signup failed');
        this.loading.set(false);
      }
    });
  }
}
