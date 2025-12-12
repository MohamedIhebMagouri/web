import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { VerticalNavbarComponent } from '../../components/vertical-navbar/vertical-navbar.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, VerticalNavbarComponent],
  template: `
    <div class="flex min-h-screen">
      <app-vertical-navbar></app-vertical-navbar>
      <div class="flex-1">
        <router-outlet></router-outlet>
      </div>
    </div>
  `
})
export class MainLayoutComponent {}
