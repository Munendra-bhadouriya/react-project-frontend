import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Public auth routes
  {
    path: 'login',
    loadComponent: () => import('./pages/auth/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'signup',
    loadComponent: () => import('./pages/auth/signup.component').then(m => m.SignupComponent)
  },

  // Protected routes - all need auth
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'issues',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/issues-list/issues-list.component').then(m => m.IssuesListComponent)
  },
  {
    path: 'issues/new',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/raise-issue/raise-issue.component').then(m => m.RaiseIssueComponent)
  },
  {
    path: 'issues/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/issue-detail/issue-detail.component').then(m => m.IssueDetailComponent)
  },

  // Default route - send to login (guard will pass through to dashboard if already logged in)
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: '**', redirectTo: 'dashboard' }
];
