import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-input',
  standalone: true,
  template: `<input
    [type]="type"
    [placeholder]="placeholder"
    class="w-full border border-gray-300 p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
  />`,
})
export class InputComponent {
  @Input() placeholder = '';
  @Input() type = 'text';
}
