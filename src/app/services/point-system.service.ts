import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PointSystemService {

  private baseUrl = '/api/events';

  constructor() { }

  /**
   * Vérifier si le système de points est appliqué pour un événement
   */
  checkPointSystemStatus(eventId: number): Observable<boolean> {
    return of(false);
  }

  /**
   * Appliquer le système de points pour un événement
   */
  applyPointSystem(eventId: number): Observable<string> {
    return of('Point system applied successfully');
  }

  /**
   * Annuler le système de points pour un événement
   */
  removePointSystem(eventId: number): Observable<string> {
    return of('Point system removed successfully');
  }
}
