import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface EventInfo {
  id?: number;  
  name: string;
  type: string;
  date: string; // "YYYY-MM-DD"
  time: string; // "HH:mm"
  place: string;
  description: string;
  descriptionFileUrl?: string|null;
}

@Injectable({
  providedIn: 'root',
})
export class EventInfoService {
//   private apiUrl = 'http://localhost:8080/api/events';

  constructor(private http: HttpClient) {}

  getFileBlobFromUrl(fileUrl: string): Observable<Blob> {
  const encoded = encodeURIComponent(fileUrl);
  return this.http.get(`http://localhost:8080/api/files/fetch?fileUrl=${encoded}`, {
    responseType: 'blob'
  });
}

}
