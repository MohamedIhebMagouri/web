// components/member-chart/member-chart.component.ts
import { Component, Input, AfterViewInit, ViewChild, ElementRef, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import Chart from 'chart.js/auto';

export interface MemberData {
  name: string;
  points: number;
  department?: string;
  role?: string;
}
@Component({
  selector: 'app-member-chart',
  standalone: true,
  imports: [CommonModule, FormsModule],
  
  template: `
    <div class="bg-white rounded-xl shadow-lg p-6">
  <!-- Header avec titre et contrôles -->
  <div class="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
    <div>
      <h3 class="text-xl font-bold text-gray-800">{{ title }}</h3>
      <p class="text-sm text-gray-500 mt-1">Total: {{ totalPoints() }} points | {{ sortedData().length }} membres</p>
    </div>
    
    <!-- Contrôles de tri et type de chart -->
    <div class="flex flex-wrap gap-3">
      <!-- Type de graphique -->
      <div class="flex items-center space-x-2">
        <label class="text-sm text-gray-600">Type:</label>
        <select 
          [(ngModel)]="chartType" 
          (change)="updateChart()"
          class="px-3 py-1.5 border rounded-lg text-sm"
        >
          <option value="bar" selected>Barres</option>
          <option value="line">Ligne</option>
          <option value="pie">Camembert</option>
          <option value="doughnut">Donut</option>
        </select>
      </div>
      
      <!-- Tri -->
      <div class="flex items-center space-x-2">
        <label class="text-sm text-gray-600">Trier par:</label>
        <select 
          [(ngModel)]="sortBy" 
          (change)="sortData()"
          class="px-3 py-1.5 border rounded-lg text-sm"
        >
          <option value="name">Nom (A-Z)</option>
          <option value="nameDesc">Nom (Z-A)</option>
          <option value="points">Points (croissant)</option>
          <option value="pointsDesc">Points (décroissant)</option>
        </select>
      </div>
      
      <!-- Limite d'affichage -->
      <div class="flex items-center space-x-2">
        <label class="text-sm text-gray-600">Afficher:</label>
        <select 
          [(ngModel)]="limit" 
          (change)="sortData()"
          class="px-3 py-1.5 border rounded-lg text-sm"
        >
          <option value="0" selected>Tous</option>
          <option value="5">Top 5</option>
          <option value="10">Top 10</option>
        </select>
      </div>
    </div>
  </div>
  
  <!-- Graphique -->
  <div class="chart-container mb-6">
    <canvas #chartCanvas></canvas>
  </div>
  
  <!-- Légende/Tableau détaillé -->
  <div class="border-t pt-4">
    <h4 class="font-medium text-gray-700 mb-3">Détail des points</h4>
    <div class="overflow-x-auto">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Membre</th>
            <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Points</th>
            <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Pourcentage</th>
            <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Barre</th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          @for (member of sortedData(); track member.name) {
            <tr [class.bg-blue-50]="getGlobalRank(member) < 3">
              <td class="px-4 py-3 text-sm font-medium text-gray-900">
                {{ member.name }}
                @if (getGlobalRank(member) < 3) {
                  <span class="ml-2 px-2 py-0.5 text-xs rounded-full"
                    [class.bg-yellow-100]="getGlobalRank(member) === 0"
                    [class.bg-gray-100]="getGlobalRank(member) === 1"
                    [class.bg-orange-100]="getGlobalRank(member) === 2"
                  >
                    @switch (getGlobalRank(member)) {
                      @case (0) { 🥇 }
                      @case (1) { 🥈 }
                      @case (2) { 🥉 }
                    }
                  </span>
                }
              </td>
              <td class="px-4 py-3 text-sm text-gray-900">{{ member.points }}</td>
              <td class="px-4 py-3 text-sm text-gray-900">
                {{ calculatePercentage(member.points) | number:'1.1-1' }}%
              </td>
              <td class="px-4 py-3">
                <div class="w-full bg-gray-200 rounded-full h-2.5">
                  <div 
                    class="h-2.5 rounded-full"
                    [class.bg-green-500]="calculatePercentage(member.points) > 20"
                    [class.bg-yellow-500]="calculatePercentage(member.points) > 10 && calculatePercentage(member.points) <= 20"
                    [class.bg-red-500]="calculatePercentage(member.points) <= 10"
                    [style.width]="calculatePercentage(member.points) + '%'"
                  ></div>
                </div>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  </div>
  
  <!-- Stats résumées -->
  <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6 pt-4 border-t">
    <div class="text-center p-3 bg-blue-50 rounded-lg">
      <div class="text-2xl font-bold text-blue-600">{{ topPerformer()?.name || '-' }}</div>
      <div class="text-sm text-blue-500">Meilleur score</div>
      <div class="text-lg font-semibold mt-1">{{ topPerformer()?.points || 0 }} pts</div>
    </div>
    
    <div class="text-center p-3 bg-green-50 rounded-lg">
      <div class="text-2xl font-bold text-green-600">{{ averagePoints() | number:'1.0-1' }}</div>
      <div class="text-sm text-green-500">Moyenne points</div>
      <div class="text-xs text-gray-500 mt-1">par membre</div>
    </div>
    
    <div class="text-center p-3 bg-purple-50 rounded-lg">
      <div class="text-2xl font-bold text-purple-600">{{ membersAboveAverage() }}</div>
      <div class="text-sm text-purple-500">Au-dessus moyenne</div>
      <div class="text-xs text-gray-500 mt-1">membres</div>
    </div>
    
    <div class="text-center p-3 bg-orange-50 rounded-lg">
      <div class="text-2xl font-bold text-orange-600">{{ totalPoints() }}</div>
      <div class="text-sm text-orange-500">Total points</div>
      <div class="text-xs text-gray-500 mt-1">équipe</div>
    </div>
  </div>
</div>
  `,
  styles: [`
    .chart-container {
      position: relative;
      height: 300px;
      width: 100%;
    }
  `]
})
export class MemberChartComponent implements AfterViewInit {
  
  @Input() title: string = 'Performance des Membres';

  // Nouveau flag pour synchroniser données + vue
  private viewReady = false;

  @Input() set membersData(data: MemberData[]) {
    this.originalData.set(data);
    this.sortData();        // met à jour sortedData()
    this.shouldCreateChart = true;

    this.tryCreateChart();  // 🔥 tentative auto création
  }
  
  @ViewChild('chartCanvas') chartCanvas!: ElementRef<HTMLCanvasElement>;
  private chart: any;
  private shouldCreateChart = false;

  originalData = signal<MemberData[]>([]);
  sortedData = signal<MemberData[]>([]);

  // CONTRÔLES
  chartType = 'bar';   // 🔥 reste la valeur par défaut
  sortBy = 'pointsDesc';
  limit = '0';

  totalPoints = computed(() => 
    this.sortedData().reduce((sum, member) => sum + member.points, 0)
  );
  
  averagePoints = computed(() => {
    const data = this.sortedData();
    return data.length > 0 ? this.totalPoints() / data.length : 0;
  });

  topPerformer = computed(() => {
    const data = this.originalData();
    if (data.length === 0) return null;
    return data.reduce((max, member) => 
      member.points > max.points ? member : max
    );
  });
  
  membersAboveAverage = computed(() => {
    const avg = this.averagePoints();
    return this.sortedData().filter(m => m.points > avg).length;
  });

  ngAfterViewInit() {
    this.viewReady = true;
    this.tryCreateChart();   // 🔥 création automatique si données déjà là
  }

  // 🔥 MÉTHODE QUI RÈGLE TON PROBLÈME
  private tryCreateChart() {
    if (this.viewReady && this.sortedData().length > 0 && this.chartCanvas) {
      this.createChart();
    }
  }

  sortData() {
    let data = [...this.originalData()];
    
    switch (this.sortBy) {
      case 'name':       data.sort((a, b) => a.name.localeCompare(b.name)); break;
      case 'nameDesc':   data.sort((a, b) => b.name.localeCompare(a.name)); break;
      case 'points':     data.sort((a, b) => a.points - b.points); break;
      case 'pointsDesc': data.sort((a, b) => b.points - a.points); break;
    }

    const limitNum = parseInt(this.limit);
    if (limitNum > 0 && data.length > limitNum) {
      data = data.slice(0, limitNum);
    }
    
    this.sortedData.set(data);

    if (this.chartCanvas) this.createChart();
  }

  calculatePercentage(points: number): number {
    const total = this.totalPoints();
    return total > 0 ? (points / total) * 100 : 0;
  }

  getGlobalRank(member: MemberData): number {
    const sortedByPoints = [...this.originalData()].sort((a, b) => b.points - a.points);
    return sortedByPoints.findIndex(m => m.name === member.name);
  }

  createChart() {
    if (this.chart) this.chart.destroy();

    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    const members = this.sortedData().map(m => m.name);
    const points = this.sortedData().map(m => m.points);

    const backgroundColors = this.generateColors(points.length, 0.7);
    const borderColors = this.generateColors(points.length, 1);

    this.chart = new Chart(ctx, {
      type: this.chartType as any,
      data: {
        labels: members,
        datasets: [{
          label: 'Points',
          data: points,
          backgroundColor: backgroundColors,
          borderColor: borderColors,
          borderWidth: 2,
          borderRadius: 5,
          barPercentage: 0.7,
        }]
      },
      options: this.getChartOptions()
    });
  }

  updateChart() {
    this.createChart();
  }

  private generateColors(count: number, opacity: number): string[] {
    const baseColors = [
      `rgba(59, 130, 246, ${opacity})`,
      `rgba(16, 185, 129, ${opacity})`,
      `rgba(245, 158, 11, ${opacity})`,
      `rgba(239, 68, 68, ${opacity})`,
      `rgba(139, 92, 246, ${opacity})`,
      `rgba(14, 165, 233, ${opacity})`,
      `rgba(251, 191, 36, ${opacity})`,
      `rgba(34, 197, 94, ${opacity})`,
      `rgba(249, 115, 22, ${opacity})`,
      `rgba(168, 85, 247, ${opacity})`,
    ];
    
    if (count > baseColors.length) {
      return Array.from({ length: count }, (_, i) => {
        const hue = (i * 137.508) % 360;
        return `hsla(${hue}, 70%, 60%, ${opacity})`;
      });
    }
    
    return baseColors.slice(0, count);
  }

  private getChartOptions(): any {
    const isBar = this.chartType.includes('bar');
    const isPie = this.chartType === 'pie' || this.chartType === 'doughnut';
    
    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: isPie,
          position: 'right'
        },
        tooltip: {
          callbacks: {
            label: (context: any) => {
              const point = context.raw;
              const percentage = this.calculatePercentage(point);
              return `${point} points (${percentage.toFixed(1)}%)`;
            }
          }
        }
      },
      scales: isBar ? {
        y: { beginAtZero: true },
        x: { beginAtZero: true }
      } : {}
    };
  }

  ngOnDestroy() {
    if (this.chart) this.chart.destroy();
  }
}