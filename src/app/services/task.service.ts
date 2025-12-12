import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private storageKey = 'tasks_data';

  // Données fixes initiales
  private fixedTasks: any[] = [
    {
      id: 1,
      projectId: '1',
      title: 'Design de la base de données',
      description: 'Concevoir le schéma de la base de données',
      status: 'Terminé',
      assignee: 'Ahmed Ben Ali',
      dueDate: '2024-11-30'
    },
    {
      id: 2,
      projectId: '1',
      title: 'Développement de l\'API',
      description: 'Créer les endpoints de l\'API REST',
      status: 'En cours',
      assignee: 'Mohamed Jemli',
      dueDate: '2024-12-20'
    },
    {
      id: 3,
      projectId: '1',
      title: 'Intégration Frontend',
      description: 'Intégrer le frontend avec l\'API',
      status: 'En cours',
      assignee: 'Fatima Khaled',
      dueDate: '2024-12-25'
    },
    {
      id: 4,
      projectId: '2',
      title: 'Design UI Mobile',
      description: 'Créer le design de l\'interface utilisateur',
      status: 'En cours',
      assignee: 'Leila Mansour',
      dueDate: '2024-12-15'
    }
  ];

  constructor() {
    this.initializeData();
  }

  private initializeData() {
    const stored = localStorage.getItem(this.storageKey);
    if (!stored) {
      localStorage.setItem(this.storageKey, JSON.stringify(this.fixedTasks));
    }
  }

  private getAllTasks(): any[] {
    const stored = localStorage.getItem(this.storageKey);
    return stored ? JSON.parse(stored) : this.fixedTasks;
  }

  private saveTasks(tasks: any[]) {
    localStorage.setItem(this.storageKey, JSON.stringify(tasks));
  }

  getTasksByProjectId(projectId: string): Observable<any[]> {
    const tasks = this.getAllTasks().filter(t => t.projectId === projectId);
    return of(tasks);
  }

  addTask(task: any): Observable<any> {
    const tasks = this.getAllTasks();
    const newTask = { ...task, id: Math.max(...tasks.map(t => t.id), 0) + 1 };
    tasks.push(newTask);
    this.saveTasks(tasks);
    return of(newTask);
  }

  updateTask(id: number, task: any): Observable<any> {
    const tasks = this.getAllTasks();
    const index = tasks.findIndex(t => t.id === id);
    if (index !== -1) {
      tasks[index] = { ...task, id };
      this.saveTasks(tasks);
    }
    return of(task);
  }

  deleteTask(id: number): Observable<any> {
    let tasks = this.getAllTasks();
    tasks = tasks.filter(t => t.id !== id);
    this.saveTasks(tasks);
    return of({ success: true });
  }
}
