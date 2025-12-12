// src/app/services/event.service.ts
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { EventService } from '../../pages/events/event.service';

export interface EventPayload {
  name: string;
  type: string;
  date: string; // "YYYY-MM-DD"
  time: string; // "HH:mm"
  place: string;
  description: string;
  descriptionFileUrl?: string;
}

@Injectable({ providedIn: 'root' })
export class AddEventService {
  constructor(private eventService: EventService) {}

  createEvent(payload: EventPayload): Observable<any> {
    return this.eventService.addEvent(payload as any);
  }

  uploadFile(file: File) {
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
}
