import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EventRefreshService {
  private refreshSubject = new Subject<void>();
  
  // Observable que les composants peuvent écouter
  refresh$ = this.refreshSubject.asObservable();
  
  // Méthode pour déclencher un rafraîchissement
  triggerRefresh() {
    this.refreshSubject.next();
  }
}
