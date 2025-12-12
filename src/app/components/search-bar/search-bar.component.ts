import { Component, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-search-bar',
  template: `
    <div class="w-full max-w-md mx-auto px-4">
      <div class="flex items-center bg-white text-gray-400 rounded-xl shadow-md px-4 py-2">
        <img src="assets/icons/search.png" alt="Search icon" class="w-5 h-5 mr-2" />
        <input 
          type="text" 
          placeholder="search" 
          class="bg-transparent outline-none text-gray-600 w-full placeholder-gray-400" 
          (input)="onInput($event)"
        />
      </div>
    </div>
  `,
  styles: []
})
export class SearchBarComponent {
  @Output() search = new EventEmitter<string>();

  onInput(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.search.emit(value);
  }
}
