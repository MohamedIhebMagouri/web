// src/app/services/event.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface EventPayload {
  name: string;
  type: string;
  date: string; // "YYYY-MM-DD"
  time: string; // "HH:mm"
  place: string;
  description: string;
}

@Injectable({ providedIn: 'root' })
export class AddEventService {
  private apiUrl = 'http://localhost:8080/api/events';

  constructor(private http: HttpClient) {}

  createEvent(payload: EventPayload): Observable<any> {
    return this.http.post<EventPayload>(this.apiUrl, payload);
  }
}
