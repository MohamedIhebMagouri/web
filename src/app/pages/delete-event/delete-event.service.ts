import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { EventService } from '../../pages/events/event.service';

@Injectable({ providedIn: 'root' })
export class DeleteEventService {
  constructor(private eventService: EventService) {}

  deleteEvent(id: number): Observable<any> {
    return this.eventService.deleteEvent(id);
  }
}
