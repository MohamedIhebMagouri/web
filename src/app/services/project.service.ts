import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

export interface Project {
  idProject: string;
  name: string;
  description: string;
  etat: string;
  dateCreation: string;
  deadline: string;
  priorite: string;
}

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private storageKey = 'projects_data';
  private nextId = 1;

  // Données fixes initiales
  private fixedProjects: Project[] = [
    {
      idProject: '1',
      name: 'Plateforme RH',
      description: 'Système de gestion des ressources humaines',
      etat: 'En cours',
      dateCreation: '2024-01-15',
      deadline: '2024-12-31',
      priorite: 'Haute'
    },
    {
      idProject: '2',
      name: 'Mobile App',
      description: 'Application mobile pour gestion d\'événements',
      etat: 'En cours',
      dateCreation: '2024-02-20',
      deadline: '2024-09-30',
      priorite: 'Moyenne'
    },
    {
      idProject: '3',
      name: 'Dashboard Analytics',
      description: 'Tableau de bord analytique avancé',
      etat: 'Planifié',
      dateCreation: '2024-03-10',
      deadline: '2024-08-15',
      priorite: 'Haute'
    },
    {
      idProject: '4',
      name: 'API REST',
      description: 'Développement de l\'API RESTful',
      etat: 'Terminé',
      dateCreation: '2024-01-01',
      deadline: '2024-05-31',
      priorite: 'Haute'
    },
    {
      idProject: '5',
      name: 'Documentation',
      description: 'Création de la documentation technique',
      etat: 'En cours',
      dateCreation: '2024-04-01',
      deadline: '2024-06-30',
      priorite: 'Basse'
    }
  ];

  constructor() {
    this.initializeData();
  }

  private initializeData() {
    const stored = localStorage.getItem(this.storageKey);
    if (!stored) {
      localStorage.setItem(this.storageKey, JSON.stringify(this.fixedProjects));
      this.nextId = Math.max(...this.fixedProjects.map(p => parseInt(p.idProject))) + 1;
    } else {
      const projects = JSON.parse(stored);
      this.nextId = Math.max(...projects.map((p: Project) => parseInt(p.idProject))) + 1;
    }
  }

  private getAllProjects(): Project[] {
    const stored = localStorage.getItem(this.storageKey);
    return stored ? JSON.parse(stored) : this.fixedProjects;
  }

  private saveProjects(projects: Project[]) {
    localStorage.setItem(this.storageKey, JSON.stringify(projects));
  }

  addProject(project: any): Observable<any> {
    const projects = this.getAllProjects();
    const newProject = {
      ...project,
      idProject: project.idProject || String(this.nextId++)
    };
    projects.push(newProject);
    this.saveProjects(projects);
    return of(newProject);
  }

  getProjects(): Observable<any[]> {
    return of(this.getAllProjects());
  }

  updateProjectEtat(id: string, etat: string): Observable<any> {
    const projects = this.getAllProjects();
    const project = projects.find(p => p.idProject === id);
    if (project) {
      project.etat = etat;
      this.saveProjects(projects);
    }
    return of({ success: true });
  }

  updateProject(id: string, project: any): Observable<any> {
    const projects = this.getAllProjects();
    const index = projects.findIndex(p => p.idProject === id);
    if (index !== -1) {
      projects[index] = { ...projects[index], ...project };
      this.saveProjects(projects);
    }
    return of(project);
  }
}
