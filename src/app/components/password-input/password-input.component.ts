import { Component } from '@angular/core';

@Component({
  selector: 'app-password-input',
  standalone: true,
  template: `
  <div class="relative w-full">
    <input
      [type]="show ? 'text' : 'password'"
      placeholder="Password"
      class="w-full border border-gray-300 p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
    />
    <button type="button" (click)="show = !show" class="absolute right-2 top-2 text-gray-500">
      {{ show ? '🙈' : '👁️' }}
    </button>
  </div>
  `,
})
export class PasswordInputComponent {
  show = false;
}
