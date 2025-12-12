import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ProjectService } from '../../services/project.service';

import { ButtonComponent } from '../../components/button/button.component';
import { SearchBarComponent } from '../../components/search-bar/search-bar.component';
import { AddButtonComponent } from '../../components/add-button/add_button.component';
import { ProjectTableComponent } from '../../components/project-table/project-table.component';
import { AddProjectModalComponent } from '../../components/add-project-modal/add-project-modal.component';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-projects-page',
  standalone: true,
  imports: [CommonModule, ProjectTableComponent,  
   ButtonComponent,
   SearchBarComponent,
   AddButtonComponent,
   AddProjectModalComponent],
  template: `
    <div class="flex">
  <!-- Main Content -->
  <div class="flex-1 flex flex-col space-y-6 p-6">
    <!-- Section 1: Search + Button (right-aligned) -->
    <div class="flex justify-end space-x-4">
      <app-search-bar (search)="onSearch($event)" />
      <app-button label="Log out" (clicked)="logout()" />
    </div>

    <!-- Section 2: Add Project + Text (left-aligned) -->
    <div class="flex justify-start space-x-6 items-center pl-10">
      <app-add-button (click)="showModal = true" />
      <p class="text-gray-600 text-sm">Create new Project</p>
    </div>

    <!-- Section 3: Table Centered -->
    <div class="flex justify-center items-start">
      <app-project-table
        [rows]="rows"
        (deleteProject)="handleDeleteProject($event)"
        (editProjectChange)="handleEditProject($event)"
      >
      </app-project-table>
    </div>
  </div>

  @if (showModal) {
    <app-add-project-modal
      (addProject)="addProject($event)"
      (closeModal)="showModal = false"
    >
    </app-add-project-modal>
  }

  @if (successMessage) {
    <div
      class="fixed top-8 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-6 py-2 rounded shadow-lg z-50 text-lg"
    >
      {{ successMessage }}
    </div>
  }
</div>
  `,
  styles: [],
})
export class ProjectsComponent {
  showModal = false;
  rows: any[] = [];
  allRows: any[] = [];
  successMessage = '';

  constructor(private projectService: ProjectService, private router: Router) {
    this.loadProjects();
  }

  loadProjects() {
    this.projectService.getProjects().subscribe(data => {
      this.allRows = data.map((p: any) => ({
        col1: p.idProject,
        col2: p.name,
        col3: p.description,
        col4: p.etat,
        col5: p.dateCreation,
        col6: p.deadline,
        col7: p.priorite
      }));
      this.rows = this.allRows;
    });
  }

  onSearch(value: string) {
    const searchValue = value.trim().toLowerCase();
    if (!searchValue) {
      this.rows = this.allRows;
    } else {
      this.rows = this.allRows.filter(project =>
        project.col2 && project.col2.toLowerCase().startsWith(searchValue)
      );
    }
  }

  addProject(project: any) {
    this.projectService.addProject({
      idProject: project.col1,
      name: project.col2,
      description: project.col3,
      etat: project.col4,
      dateCreation: project.col5,
      deadline: project.col6,
      priorite: project.col7
    }).subscribe(() => {
      this.loadProjects();
      this.successMessage = 'Projet ajouté avec succès !';
      setTimeout(() => this.successMessage = '', 3000);
    });
    this.showModal = false;
  }

  handleDeleteProject(project: any) {
    // Appel backend pour changer l'état
    this.projectService.updateProjectEtat(project.col1, 'supprimé').subscribe(() => {
      // Retire le projet du tableau
      this.rows = this.rows.filter(p => p.col1 !== project.col1);
      this.successMessage = 'Projet supprimé avec succès !';
      setTimeout(() => this.successMessage = '', 3000);
    });
  }

  handleEditProject(project: any) {
    // Validation des champs
    if (!project.col2 || !project.col3 || !project.col4 || !project.col5 || !project.col6 || !project.col7) {
      this.successMessage = 'Veuillez remplir tous les champs du projet.';
      setTimeout(() => this.successMessage = '', 3000);
      return;
    }
    this.projectService.updateProject(project.col1, {
      idProject: project.col1,
      name: project.col2,
      description: project.col3,
      etat: project.col4,
      dateCreation: project.col5,
      deadline: project.col6,
      priorite: project.col7
    }).subscribe((updated) => {
      // Met à jour le tableau côté frontend
      Object.assign(
        this.rows.find(p => p.col1 === project.col1),
        project
      );
      this.successMessage = 'Projet modifié avec succès !';
      setTimeout(() => this.successMessage = '', 3000);
    });
  }

  logout() {
    localStorage.clear();
    this.router.navigate(['/login']);
  }
}
