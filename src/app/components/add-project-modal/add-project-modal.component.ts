import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  standalone: true,
  selector: 'app-add-project-modal',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div class="bg-white rounded-xl shadow-lg p-8 w-[400px] relative">
        <button class="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-xl" (click)="close()">&times;</button>
        <h2 class="text-xl font-bold mb-6">Add project</h2>
        <form (ngSubmit)="submit()" #projectForm="ngForm" class="space-y-4">
          <input class="w-full border rounded px-3 py-2" placeholder="Name" [(ngModel)]="name" name="name" required />
          <input class="w-full border rounded px-3 py-2" placeholder="Priorite" [(ngModel)]="priorite" name="priorite" required />
          <input class="w-full border rounded px-3 py-2" placeholder="Description" [(ngModel)]="description" name="description" required />
          <label class="block text-sm font-medium text-gray-700">Dead line</label>
          <input type="date" class="w-full border rounded px-3 py-2" [(ngModel)]="deadline" name="deadline" required />
          <button type="submit" class="w-full bg-black text-white py-2 rounded mt-4">Confirm</button>
        </form>
      </div>
    </div>
  `,
  styles: []
})
export class AddProjectModalComponent {
  @Output() addProject = new EventEmitter<any>();
  @Output() closeModal = new EventEmitter<void>();

  name = '';
  priorite = '';
  description = '';
  deadline = '';

  submit() {
    if (this.name && this.priorite && this.description && this.deadline) {
      this.addProject.emit({
        col1: Date.now().toString(), // id_project
        col2: this.name,
        col3: this.description,
        col4: 'En cours', // etat
        col5: new Date().toISOString().split('T')[0], // date_creation
        col6: this.deadline,
        col7: this.priorite
      });
      this.close();
    }
  }

  close() {
    this.closeModal.emit();
  }
}
