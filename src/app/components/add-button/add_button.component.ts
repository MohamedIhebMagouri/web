import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-add-button',
  standalone: true,
  template: `
    <button
      class="flex items-center justify-center w-12 h-12 rounded-full border-2 border-[#7501FF] bg-[#F4F6F9] text-[#7501FF] text-2xl hover:bg-[#e0e2e7] transition duration-300"
      aria-label="Add"
      (click)="handleClick()"
    >
      +
    </button>
  `,
  styles: []
})
export class AddButtonComponent {
  @Input() onClickAction?: () => void; // fonction passée en paramètre
  handleClick() {
    // 1️⃣ Exécuter la fonction passée si elle existe
    if (this.onClickAction) {
      this.onClickAction();
    }
  }
}
