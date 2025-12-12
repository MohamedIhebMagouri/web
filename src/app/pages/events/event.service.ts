import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

export interface Event {
  id?: number;  
  name: string;
  type: string;
  date: string; // "YYYY-MM-DD"
  time: string; // "HH:mm"
  place: string;
  description: string;
}

@Injectable({
  providedIn: 'root',
})
export class EventService {
  private storageKey = 'events_data';
  private nextId = 1;

  // Données fixes initiales
  private fixedEvents: Event[] = [
    {
      id: 1,
      name: 'Réunion Équipe',
      type: 'Meeting',
      date: '2024-12-15',
      time: '10:00',
      place: 'Salle de réunion A',
      description: 'Réunion hebdomadaire de l\'équipe de développement'
    },
    {
      id: 2,
      name: 'Formation Angular',
      type: 'Formation',
      date: '2024-12-20',
      time: '14:00',
      place: 'Salle de formation',
      description: 'Formation sur les dernières fonctionnalités d\'Angular 18'
    },
    {
      id: 3,
      name: 'Présentation Projet',
      type: 'Présentation',
      date: '2024-12-22',
      time: '16:00',
      place: 'Amphithéâtre',
      description: 'Présentation finale du projet Plateforme RH'
    },
    {
      id: 4,
      name: 'Déjeuner d\'équipe',
      type: 'Social',
      date: '2024-12-25',
      time: '12:00',
      place: 'Restaurant le Jardin',
      description: 'Déjeuner de Noël avec l\'équipe'
    },
    {
      id: 5,
      name: 'Sprint Planning',
      type: 'Meeting',
      date: '2024-12-30',
      time: '09:00',
      place: 'Salle de réunion B',
      description: 'Planification du prochain sprint'
    }
  ];

  constructor() {
    this.initializeData();
  }

  private initializeData() {
    const stored = localStorage.getItem(this.storageKey);
    if (!stored) {
      localStorage.setItem(this.storageKey, JSON.stringify(this.fixedEvents));
      this.nextId = Math.max(...this.fixedEvents.map(e => e.id || 0)) + 1;
    } else {
      const events = JSON.parse(stored);
      this.nextId = Math.max(...events.map((e: Event) => e.id || 0)) + 1;
    }
  }

  private getAllEvents(): Event[] {
    const stored = localStorage.getItem(this.storageKey);
    return stored ? JSON.parse(stored) : this.fixedEvents;
  }

  private saveEvents(events: Event[]) {
    localStorage.setItem(this.storageKey, JSON.stringify(events));
  }

  getEvents(): Observable<Event[]> {
    return of(this.getAllEvents());
  }

  addEvent(event: Event): Observable<Event> {
    const events = this.getAllEvents();
    const newEvent = { ...event, id: this.nextId++ };
    events.push(newEvent);
    this.saveEvents(events);
    return of(newEvent);
  }

  deleteEvent(id: number): Observable<any> {
    let events = this.getAllEvents();
    events = events.filter(e => e.id !== id);
    this.saveEvents(events);
    return of({ success: true });
  }

  updateEvent(id: number, event: Event): Observable<Event> {
    const events = this.getAllEvents();
    const index = events.findIndex(e => e.id === id);
    if (index !== -1) {
      events[index] = { ...event, id };
      this.saveEvents(events);
    }
    return of(event);
  }
}
