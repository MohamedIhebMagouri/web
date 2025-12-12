import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  standalone: true,
  selector: 'app-modern-table',
  imports: [CommonModule],
  template: `
    <div class="w-[900px] h-[400px] overflow-y-auto rounded-xl shadow-lg">
  <table class="w-full text-center border-collapse overflow-hidden rounded-xl">
    <thead class="bg-[#e0d4fc] text-[#7501FF] sticky top-0">
      <tr>
        <th class="px-4 py-3">Column 1</th>
        <th class="px-4 py-3">Column 2</th>
        <th class="px-4 py-3">Column 3</th>
        <th class="px-4 py-3">Column 4</th>
        <th class="px-4 py-3">Column 5</th>
        <th class="px-4 py-3">Column 6</th>
        <th class="px-4 py-3">Column 7</th>
      </tr>
    </thead>
    <tbody>
      @for (row of rows; track row) {
        <tr class="hover:bg-[#f5f5fa] group transition duration-200 rounded-md relative">
          <td class="px-4 py-3">{{ row.col1 }}</td>
          <td class="px-4 py-3">{{ row.col2 }}</td>
          <td class="px-4 py-3">{{ row.col3 }}</td>
          <td class="px-4 py-3">{{ row.col4 }}</td>
          <td class="px-4 py-3">{{ row.col5 }}</td>
          <td class="px-4 py-3">{{ row.col6 }}</td>
          <td class="px-4 py-3">{{ row.col7 }}</td>
        </tr>
      }
    </tbody>
  </table>
</div>
  `,
  styles: []
})
export class ModernTableComponent {
  rows = [
    {
      col1: 'A1', col2: 'B1', col3: 'C1', col4: 'D1', col5: 'E1', col6: 'F1', col7: 'G1',
    },
    {
      col1: 'A2', col2: 'B2', col3: 'C2', col4: 'D2', col5: 'E2', col6: 'F2', col7: 'G2',
    },
    {
      col1: 'A1', col2: 'B1', col3: 'C1', col4: 'D1', col5: 'E1', col6: 'F1', col7: 'G1',
    },
    {
      col1: 'A2', col2: 'B2', col3: 'C2', col4: 'D2', col5: 'E2', col6: 'F2', col7: 'G2',
    },
    {
      col1: 'A1', col2: 'B1', col3: 'C1', col4: 'D1', col5: 'E1', col6: 'F1', col7: 'G1',
    },
    {
      col1: 'A2', col2: 'B2', col3: 'C2', col4: 'D2', col5: 'E2', col6: 'F2', col7: 'G2',
    },
    {
      col1: 'A1', col2: 'B1', col3: 'C1', col4: 'D1', col5: 'E1', col6: 'F1', col7: 'G1',
    },
    {
      col1: 'A2', col2: 'B2', col3: 'C2', col4: 'D2', col5: 'E2', col6: 'F2', col7: 'G2',
    },
  ];
}