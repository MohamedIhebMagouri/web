import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';


export interface FilePreview {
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
export class FilePreviewService {
//   private apiUrl = 'http://localhost:8080/api/events';

  constructor() {}

  getFileNameFromUrl(fileUrl: string): Observable<string> {
    // Extraire le nom du fichier de l'URL
    try {
      const url = new URL(fileUrl);
      const pathname = url.pathname;
      const filename = pathname.split('/').pop() || 'file';
      return of(filename);
    } catch {
      return of('file');
    }
  }

}
