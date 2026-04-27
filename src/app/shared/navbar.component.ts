import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

/**
 * Top nav bar.
 * - Hidden on /login and /signup pages (clean auth screens)
 * - Shows different links and user info when logged in
 */
@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    @if (!isAuthPage()) {
      <header class="navbar">
        <div class="inner">
          <a routerLink="/dashboard" class="brand">
            <span class="logo">R</span>
            <span class="name">R.E.A.C.T.</span>
          </a>

          @if (auth.isLoggedIn()) {
            <nav class="links">
              <a routerLink="/dashboard"  routerLinkActive="active">Dashboard</a>
              <a routerLink="/issues"     routerLinkActive="active">
                {{ auth.isAdmin() ? 'All Issues' : 'My Issues' }}
              </a>
              <a routerLink="/issues/new" routerLinkActive="active" class="primary">+ Raise Issue</a>
            </nav>

            <div class="user">
              <div class="user-info">
                <span class="user-name">{{ auth.currentUser()?.name }}</span>
                <span class="role-badge" [class.admin]="auth.isAdmin()">
                  {{ auth.currentUser()?.role }}
                </span>
              </div>
              <button class="logout" (click)="auth.logout()">Logout</button>
            </div>
          }
        </div>
      </header>
    }
  `,
  styles: [`
    .navbar {
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      box-shadow: var(--shadow-sm);
      position: sticky;
      top: 0;
      z-index: 10;
    }
    .inner {
      max-width: 1100px;
      margin: 0 auto;
      padding: 0 var(--space-5);
      height: 60px;
      display: flex;
      align-items: center;
      gap: var(--space-5);
    }

    .brand {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      color: var(--text);
      font-weight: 700;
      font-size: 16px;
    }
    .logo {
      width: 32px; height: 32px;
      background: var(--primary); color: white;
      border-radius: var(--radius-sm);
      display: grid; place-items: center;
      font-weight: 700;
    }
    .name { letter-spacing: 0.5px; }

    .links {
      display: flex;
      gap: var(--space-2);
      align-items: center;
      flex: 1;
    }
    .links a {
      padding: 8px 14px;
      border-radius: var(--radius-sm);
      color: var(--text-muted);
      font-weight: 500;
      transition: color 120ms, background 120ms;
    }
    .links a:hover { color: var(--text); background: var(--bg); }
    .links a.active { color: var(--primary); background: var(--primary-light); }

    .links a.primary {
      background: var(--primary);
      color: #fff;
      margin-left: var(--space-2);
    }
    .links a.primary:hover { background: var(--primary-hover); color: #fff; }
    .links a.primary.active { background: var(--primary-hover); color: #fff; }

    .user {
      display: flex;
      align-items: center;
      gap: var(--space-3);
    }
    .user-info {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      line-height: 1.2;
    }
    .user-name {
      font-weight: 600;
      font-size: 13px;
    }
    .role-badge {
      font-size: 10px;
      letter-spacing: 0.5px;
      padding: 1px 6px;
      margin-top: 2px;
      border-radius: 999px;
      background: var(--border);
      color: var(--text-muted);
      font-weight: 600;
    }
    .role-badge.admin {
      background: var(--primary-light);
      color: var(--primary);
    }
    .logout {
      padding: 6px 12px;
      background: transparent;
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-sm);
      font-size: 13px;
      cursor: pointer;
      color: var(--text-muted);
      transition: background 120ms;
    }
    .logout:hover { background: var(--bg); color: var(--text); }
  `]
})
export class NavbarComponent {
  auth = inject(AuthService);
  private router = inject(Router);

  /** Hide the entire navbar when we're on /login or /signup. */
  isAuthPage(): boolean {
    const url = this.router.url;
    return url.startsWith('/login') || url.startsWith('/signup');
  }
}
