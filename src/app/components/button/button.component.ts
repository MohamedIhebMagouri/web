import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-button',
  standalone: true,
  template: `<button (click)="onClick()" class="bg-purple-600 text-white px-6 py-2 rounded-md hover:bg-purple-700 transition">{{ label }}</button>`,
})
export class ButtonComponent {
  @Input() label = 'Click';
  @Output() clicked = new EventEmitter<void>();

  onClick() {
    this.clicked.emit();
  }
}
