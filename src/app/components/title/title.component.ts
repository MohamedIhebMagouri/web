import { Component } from '@angular/core';

@Component({
  selector: 'app-title',
  standalone: true,
  template: `
    <h1 class="text-4xl font-light text-center">
      Welcome To The <span class="text-purple-600 font-semibold">HR Platform</span>
    </h1>
  `,
})
export class TitleComponent {}
