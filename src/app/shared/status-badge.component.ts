import { Component, Input } from '@angular/core';
import { IssueStatus } from '../core/models/models';

/**
 * Small reusable component that renders a colored status pill.
 *
 * Used in:
 *   - Issues list (table)
 *   - Issue detail (header)
 *   - Dashboard (count cards use a similar concept but inline)
 *
 * The same status -> color mapping is defined in one place,
 * so changing colors changes them everywhere.
 */
@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `<span class="badge" [class]="cssClass()">{{ statusLabel() }}</span>`,
  styles: [`
    .badge {
      display: inline-block;
      padding: 3px 10px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.3px;
      text-transform: uppercase;
    }
    .open       { background: var(--warning-light); color: var(--warning); }
    .progress   { background: var(--info-light);    color: var(--info); }
    .resolved   { background: var(--success-light); color: var(--success); }
    .closed     { background: var(--border);        color: var(--text-muted); }
  `]
})
export class StatusBadgeComponent {
  // @Input() lets parent components pass values in: <app-status-badge [status]="i.status"/>
  @Input({ required: true }) status!: IssueStatus;

  cssClass(): string {
    switch (this.status) {
      case 'OPEN':        return 'open';
      case 'IN_PROGRESS': return 'progress';
      case 'RESOLVED':    return 'resolved';
      case 'CLOSED':      return 'closed';
    }
  }

  statusLabel(): string {
    return this.status.replace('_', ' ');
  }
}
