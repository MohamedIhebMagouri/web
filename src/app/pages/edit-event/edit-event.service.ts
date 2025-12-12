// src/app/edit-event/edit_event.service.ts
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { EventService } from '../../pages/events/event.service';

export interface EventPayload {
  name: string;
  type: string;
  date: string;
  time: string;
  place: string;
  description: string;
  descriptionFileUrl?: string;
}

@Injectable({ providedIn: 'root' })
export class EditEventService {
  constructor(private eventService: EventService) {}

  getEventById(id: number): Observable<any> {
    // Récupérer l'événement depuis le service local
    return new Observable(observer => {
      this.eventService.getEvents().subscribe(events => {
        const event = events.find(e => e.id === id);
        if (event) {
          observer.next(event);
        } else {
          observer.error('Event not found');
        }
        observer.complete();
      });
    });
  }

  updateEvent(id: number, payload: EventPayload): Observable<any> {
    return this.eventService.updateEvent(id, payload as any);
  }

  uploadFile(file: File): Observable<{ url: string }> {
    // Simuler un upload local - retourner une URL fictive
    return new Observable(observer => {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        observer.next({ url: e.target.result });
        observer.complete();
      };
      reader.readAsDataURL(file);
    });
  }

  deleteFileByUrl(fileUrl: string) {
    // Simuler une suppression locale
    return of({ success: true });
  }
}
