import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, Observable, of, switchMap, throwError } from 'rxjs';

export interface CsvSection {
  id?: number;  
  name: string;
  type: string;
  date: string; // "YYYY-MM-DD"
  time: string; // "HH:mm"
  place: string;
  description: string;
  descriptionFileUrl?: string|null;
  participantsCsvUrl?: string|null;
  attendanceCsvUrl?: string|null;  
}

@Injectable({
  providedIn: 'root',
})
export class CsvSectionService {
//   private apiUrl = 'http://localhost:8080/api/events';

  constructor(private http: HttpClient) {}

  getFileBlobFromUrl(fileUrl: string): Observable<Blob> {
    const encoded = encodeURIComponent(fileUrl);
    return this.http.get(`http://localhost:8080/api/files/fetch?fileUrl=${encoded}`, {
        responseType: 'blob'
    });
  }

  uploadFile(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<{ url: string }>('http://localhost:8080/api/files/upload', formData);
  }

  uploadFileAdvanced(file: File, folder: string, overwrite: boolean) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('folder', folder);
  formData.append('overwrite', String(overwrite));

  return this.http.post<{ url: string }>('http://localhost:8080/api/files/upload/advanced', formData);
}


  uploadCsvAndSaveUrl(file: File, title: string, event: any): Observable<any> {
    // If it's an attendance file, validate it first
    if (title.toLowerCase().includes('présence') || title.toLowerCase().includes('presence')) {
      if (!event.participantsCsvUrl) {
        return throwError(() => new Error('Le fichier participants doit être uploadé avant le fichier de présence.'));
      }
      
      // Validate attendance file before upload
      return this.validateAttendanceFile(file, event.participantsCsvUrl).pipe(
        switchMap((validationResult: any) => {
          if (!validationResult.valid) {
            return throwError(() => new Error(validationResult.message));
          }
          
          // If validation passes, proceed with upload
          return this.proceedWithUpload(file, title, event);
        }),
        catchError((err) => {
          console.error('Erreur lors de la validation du fichier de présence :', err);
          return throwError(() => err);
        })
      );
    } else if (title.toLowerCase().includes('participant')) {
      // For participants file, validate against Member database first
      return this.validateParticipantsFile(file).pipe(
        switchMap((validationResult: any) => {
          if (!validationResult.valid) {
            return throwError(() => new Error(validationResult.message));
          }
          
          // If validation passes, proceed with upload
          return this.proceedWithUpload(file, title, event);
        }),
        catchError((err) => {
          console.error('Erreur lors de la validation du fichier participants :', err);
          return throwError(() => err);
        })
      );
    } else {
      // For other files, upload directly
      return this.proceedWithUpload(file, title, event);
    }
  }

  private proceedWithUpload(file: File, title: string, event: any): Observable<any> {
    return this.uploadFileAdvanced(file,"platformeRH/"+title,false).pipe(
      switchMap((res: any) => {
        const url = res.url;
        console.log('Fichier CSV uploadé avec succès, URL:', url);

        if (title.toLowerCase().includes('participant')) {
          event.participantsCsvUrl = url;
        } else if (title.toLowerCase().includes('présence') || title.toLowerCase().includes('presence')) {
          event.attendanceCsvUrl = url;
        } else {
          return throwError(() => new Error('Titre non reconnu pour associer le fichier CSV.'));
        }

        // Appel du backend pour mettre à jour l’événement
      const updateUrl = `http://localhost:8080/api/events/${event.id}`;
      return this.http.put<CsvSection>(updateUrl, event);

      }),
      catchError((err) => {
        console.error('Erreur lors de l\'upload du fichier CSV :', err);
        return throwError(() => err);
      })
    );
  }

  /**
   * Archive (remove) a file by its URL using the backend endpoint
   */
  archiveFile(fileUrl: string): Observable<any> {
    return this.http.post('http://localhost:8080/api/files/archive', null, {
      params: { fileUrl: fileUrl }
    });
  }

  /**
   * Validate attendance file before upload
   */
  validateAttendanceFile(attendanceFile: File, participantsUrl: string): Observable<any> {
    const formData = new FormData();
    formData.append('attendanceFile', attendanceFile);
    formData.append('participantsUrl', participantsUrl);
    
    return this.http.post('http://localhost:8080/api/files/validate-attendance', formData);
  }

  /**
   * Validate participants file before upload (check if all IDs exist in Member database)
   */
  validateParticipantsFile(participantsFile: File): Observable<any> {
    const formData = new FormData();
    formData.append('participantsFile', participantsFile);
    
    return this.http.post('http://localhost:8080/api/files/validate-participants', formData);
  }

  /**
   * Remove CSV file and update event in database
   */
  removeCsvAndUpdateEvent(title: string, event: any): Observable<any> {
    // Determine file type based on title
    let fileType: string;
    if (title.toLowerCase().includes('participant')) {
      fileType = 'participants';
    } else if (title.toLowerCase().includes('présence') || title.toLowerCase().includes('presence')) {
      fileType = 'attendance';
    } else {
      return throwError(() => new Error('Titre non reconnu pour supprimer le fichier CSV.'));
    }

    // Use the new endpoint to remove file URL from database
    const removeUrl = `http://localhost:8080/api/events/${event.id}/files/${fileType}`;
    return this.http.delete<CsvSection>(removeUrl);
  }

}
