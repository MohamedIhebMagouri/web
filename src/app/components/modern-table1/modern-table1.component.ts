import { Component, Input , Output , EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  standalone: true,
  selector: 'app-modern-table1',
  imports: [CommonModule],
  template: `
    <div class="w-[900px] h-[400px] overflow-y-auto rounded-xl shadow-lg">
      <table class="w-full text-center border-collapse overflow-hidden rounded-xl">
        <thead class="bg-[#e0d4fc] text-[#7501FF] sticky top-0">
          <tr>
           @for (col of columns; track col.field) {
  <th class="px-4 py-3">{{ col.header }}</th>
}
            <th class="px-2 py-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          @for (row of data; track row.id; let i = $index) {
  <tr (click)="onRowClick(row)" class="hover:bg-[#f5f5fa] group transition duration-200 rounded-md relative">
    @for (col of columns; track col.field) {
      <td class="px-4 py-3">
        {{ getValue(row, col.field) }}
      </td>
    }
    <td class="px-6 py-3 relative">
      <div class="bg-white group-hover:bg-gray-100 opacity-100 group-hover:opacity-100 transition-all duration-200 flex justify-center space-x-2 absolute inset-0 items-center rounded-md">
        <button (click)="updateEvent.emit(row); $event.stopPropagation()" class="hover:scale-105 transition-transform">
          <img src="assets/icons/edit.png" alt="Modifier" class="w-4 h-4" />
        </button>
        <button (click)="deleteEvent.emit(row); $event.stopPropagation()" class="hover:scale-105 transition-transform">
          <img src="assets/icons/delete.png" alt="Supprimer" class="w-4 h-4" />
        </button>
      </div>
    </td>
  </tr>
} @empty {
  <tr>
    <td [attr.colspan]="columns.length + 1" class="px-4 py-3 text-center text-gray-500">
      Aucune donnée disponible
    </td>
  </tr>
}
        </tbody>
      </table>
    </div>
  `,
  styles: [],
})
export class ModernTableComponent1 {
  @Input() data: any[] = []; // Les données dynamiques (tableau d'objets)
  @Input() columns: { field: string; header: string }[] = []; // Les colonnes
  @Output() rowClick = new EventEmitter<any>();
  @Output() deleteEvent = new EventEmitter<any>();
  @Output() updateEvent = new EventEmitter<any>();

  getValue(obj: any, field: string): any {
    return obj?.[field];
  }
  onRowClick(row: any) {
    this.rowClick.emit(row); // 🔥 déclenche l’événement
  }
}
