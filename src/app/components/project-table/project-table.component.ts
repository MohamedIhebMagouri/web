import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  standalone: true,
  selector: 'app-project-table',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="w-[900px] h-[400px] overflow-y-auto rounded-xl shadow-lg">
  <table class="w-full text-center border-collapse overflow-hidden rounded-xl">
    <thead class="bg-[#e0d4fc] text-[#7501FF] sticky top-0">
      <tr>
        <th class="px-4 py-3">id_project</th>
        <th class="px-4 py-3">name</th>
        <th class="px-4 py-3">description</th>
        <th class="px-4 py-3">etat</th>
        <th class="px-4 py-3">date_création</th>
        <th class="px-4 py-3">deadline</th>
        <th class="px-4 py-3">priorité</th>
        <th class="px-4 py-3">Actions</th>
      </tr>
    </thead>
    <tbody>
      @for (row of rows; track row.col1) {
        <tr class="hover:bg-[#f5f5fa] group transition duration-200 rounded-md relative">
          <td class="px-4 py-3">{{ row.col1 }}</td>
          <td class="px-4 py-3">{{ row.col2 }}</td>
          <td class="px-4 py-3">{{ row.col3 }}</td>
          <td class="px-4 py-3">{{ row.col4 }}</td>
          <td class="px-4 py-3">{{ row.col5 }}</td>
          <td class="px-4 py-3">{{ row.col6 }}</td>
          <td class="px-4 py-3">{{ row.col7 }}</td>
          <td class="px-4 py-2 flex justify-center items-center space-x-2">
            <button
              class="bg-transparent border-none cursor-pointer"
              title="Modifier"
              (click)="openEditModal(row)"
            >
              <img src="assets/icons/edit.png" alt="Edit" class="w-5 h-5" />
            </button>
            <button
              class="bg-transparent border-none cursor-pointer"
              title="Supprimer"
              (click)="openDeleteModal(row)"
            >
              <img src="assets/icons/delete.png" alt="Delete" class="w-5 h-5" />
            </button>
          </td>
        </tr>
      }
    </tbody>
  </table>
</div>

<!-- Modal de suppression -->
@if (showDeleteModal) {
  <div class="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
    <div class="bg-white rounded-xl shadow-lg p-8 w-[400px] relative flex flex-col items-center">
      <h2 class="text-lg font-bold mb-4 text-center">Êtes-vous sûr de vouloir supprimer ce projet ?</h2>
      <div class="mb-6 text-center text-gray-700">
        Projet : <span class="font-semibold">{{ projectToDelete?.col2 }}</span>
      </div>
      <div class="flex space-x-4">
        <button
          (click)="confirmDelete()"
          class="bg-red-500 text-white px-6 py-2 rounded shadow hover:bg-red-600"
        >
          Supprimer
        </button>
        <button
          (click)="cancelDelete()"
          class="bg-black text-white px-6 py-2 rounded shadow hover:bg-gray-800"
        >
          Annuler
        </button>
      </div>
    </div>
  </div>
}

<!-- Modal d'édition -->
@if (showEditModal) {
  <div class="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
    <div class="bg-white rounded-xl shadow-lg p-8 w-[400px] relative flex flex-col items-center">
      <h2 class="text-lg font-bold mb-4 text-center">Modifier le projet</h2>
      <form (ngSubmit)="confirmEdit()" #editForm="ngForm" class="space-y-4 w-full">
        <input
          class="w-full border rounded px-3 py-2"
          placeholder="Name"
          [(ngModel)]="editProject.col2"
          name="name"
          required
        />
        <input
          class="w-full border rounded px-3 py-2"
          placeholder="Priorite"
          [(ngModel)]="editProject.col7"
          name="priorite"
          required
        />
        <input
          class="w-full border rounded px-3 py-2"
          placeholder="Description"
          [(ngModel)]="editProject.col3"
          name="description"
          required
        />
        <label class="block text-sm font-medium text-gray-700">Dead line</label>
        <input
          type="date"
          class="w-full border rounded px-3 py-2"
          [(ngModel)]="editProject.col6"
          name="deadline"
          required
        />
        <select
          class="w-full border rounded px-3 py-2"
          [(ngModel)]="editProject.col4"
          name="etat"
          required
        >
          <option value="En cours">En cours</option>
          <option value="Terminé">Terminé</option>
          <option value="supprimé">Supprimé</option>
        </select>
        <div class="flex space-x-4 mt-4">
          <button type="submit" class="bg-black text-white px-6 py-2 rounded shadow">Confirmer</button>
          <button type="button" (click)="cancelEdit()" class="bg-gray-400 text-white px-6 py-2 rounded shadow">
            Annuler
          </button>
        </div>
      </form>
    </div>
  </div>
}
  `,
  styles: []
})
export class ProjectTableComponent {
  @Input() rows: any[] = [];
  @Output() deleteProject = new EventEmitter<any>();
  showDeleteModal = false;
  projectToDelete: any = null;
  showEditModal = false;
  editProject: any = null;
  @Output() editProjectChange = new EventEmitter<any>();

  openEditModal(row: any) {
    // Copie pour édition
    this.editProject = { ...row };
    this.showEditModal = true;
  }

  confirmEdit() {
    // Met à jour le projet dans le tableau
    this.editProjectChange.emit(this.editProject);
    this.showEditModal = false;
    this.editProject = null;
  }

  cancelEdit() {
    this.showEditModal = false;
    this.editProject = null;
  }

  openDeleteModal(row: any) {
    this.projectToDelete = row;
    this.showDeleteModal = true;
  }

  confirmDelete() {
    if (this.projectToDelete) {
      this.deleteProject.emit(this.projectToDelete);
    }
    this.showDeleteModal = false;
    this.projectToDelete = null;
  }

  cancelDelete() {
    this.showDeleteModal = false;
    this.projectToDelete = null;
  }
}
