import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { UserSettingsComponent } from "../user-settings/user-settings.component";

@Component({
  selector: 'app-vertical-navbar',
  standalone: true,
  imports: [RouterModule, UserSettingsComponent],
  template: `
    <div class="flex flex-col w-64 min-h-screen sticky top-0 z-10 bg-gradient-to-b from-purple-900 to-purple-800 text-white shadow-lg">
      <div class="flex items-center justify-center h-24">
        <img src="assets/logo.png" alt="Logo" class="h-12 w-15" />
      </div>
      <nav class="flex-1 px-4">
        <ul class="space-y-4">
          <li>
            <a routerLink="/dashboard" class="flex items-center space-x-3 hover:text-purple-300">
              <img src="assets/icons/dashboard.png" alt="Dashboard Icon" class="h-7 w-7" />
              <span class="font-semibold">Dashboard</span>
            </a>
          </li>
          <li>
            <a routerLink="/members" class="flex items-center space-x-3 hover:text-purple-300">
              <img src="assets/icons/members.png" alt="Members Icon" class="h-7 w-7" />
              <span>Members</span>
            </a>
          </li>
          <li>
            <a routerLink="/events" class="flex items-center space-x-3 hover:text-purple-300">
              <img src="assets/icons/events.png" alt="Events Icon" class="h-7 w-7" />
              <span>Events</span>
            </a>
          </li>
          <li>
            <a routerLink="/projects" class="flex items-center space-x-3 hover:text-purple-300">
              <img src="assets/icons/projects.png" alt="Projects Icon" class="h-7 w-7" />
              <span>Projects</span>
            </a>
          </li>
          <li>
            <div class="p-6 border-t border-purple-400">
        <app-user-settings></app-user-settings>
            </div>
          </li>
        </ul>
      </nav>
    </div>
  `,
  styles: []
})
export class VerticalNavbarComponent { }
