// tableau-de-bord.component.ts (modifié)
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ButtonComponent } from '../../components/button/button.component';
import { SearchBarComponent } from '../../components/search-bar/search-bar.component';
import { AddButtonComponent } from '../../components/add-button/add_button.component';
import { ModernTableComponent } from '../../components/modern-table/modern-table.component';
import { MemberChartComponent, MemberData } from '../../components/member-chart/member-chart.component'; // ← Ajoutez ceci
import { MembersService, Member } from '../members/members.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; // ← Important pour ngModel

@Component({
  selector: 'app-tableau-de-bord',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ButtonComponent,
    MemberChartComponent
],
  template: `
    <div class="flex">
      <div class="flex-1 flex flex-col space-y-6 p-6">
        <!-- Section 1: Logout Button -->
        <div class="flex justify-end space-x-4">
          <app-button label="Log out" (clicked)="logout()" />
        </div>

        <!-- Graphique complet -->
        <app-member-chart
          [title]="'Performance des membres'"
          [membersData]="teamMembers"
        ></app-member-chart>
      </div>
    </div>
  `,
  styles: [],
})
export class TableauDeBordComponent implements OnInit {
  constructor(private router: Router, private membersService: MembersService) {}

  // Données utilisées par le graphique (synchronisées avec la page membres)
  teamMembers: MemberData[] = [];

  ngOnInit(): void {
    // S'abonner aux changements de membres en temps réel
    this.membersService.getMembers().subscribe((members: Member[]) => {
      console.log('dashboard: received members', members);
      // Mapper au format MemberData attendu par le composant chart
      this.teamMembers = members.map(m => ({
        name: m.name,
        points: m.points || 0,
        department: m.role || '',
        role: m.role || ''
      }));
      console.log('dashboard: mapped teamMembers with points', this.teamMembers);
    });
    
    // Charger les données initiales
    this.membersService.reloadMembersFromStorage();
  }

  logout() {
    localStorage.clear();
    this.router.navigate(['/login']);
  }
}