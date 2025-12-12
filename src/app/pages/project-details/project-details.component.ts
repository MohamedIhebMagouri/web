import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ProjectService } from '../../services/project.service';

@Component({
  selector: 'app-project-details',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-8">
  <h2 class="text-2xl font-bold mb-6">Détails du projet</h2>
  @if (project) {
    <div>
      <p><strong>Nom:</strong> {{ project.name }}</p>
      <p><strong>Description:</strong> {{ project.description }}</p>
      <p><strong>Deadline:</strong> {{ project.deadline }}</p>
    </div>
  }
</div>
  `,
  styles: []
})
export class ProjectDetailsComponent implements OnInit {
  project: any;

  constructor(
    private route: ActivatedRoute,
    private projectService: ProjectService
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    this.projectService.getProjects().subscribe((projects: any[]) => {
      this.project = projects.find(p => p.id == id);
    });
  }
}
