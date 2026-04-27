import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/navbar.component';

/**
 * Root component. Renders the navbar (always visible) and the current route.
 *
 * standalone: true means we declare imports right here instead of in an NgModule.
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent],
  template: `
    <app-navbar></app-navbar>
    <main class="container">
      <router-outlet></router-outlet>
    </main>
  `,
  styles: [`
    .container {
      max-width: 1100px;
      margin: 0 auto;
      padding: var(--space-6) var(--space-5);
    }
  `]
})
export class AppComponent {}
