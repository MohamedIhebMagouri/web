// import { Component, Input, Output, EventEmitter } from '@angular/core';


// export class CsvSectionComponent {
//   @Input() title: string = '';
//   @Input() fileName: string | null = null;
//   @Output() uploadFile = new EventEmitter<any>();
//   @Output() downloadFile = new EventEmitter<void>();
// }

import { CommonModule } from '@angular/common';
import { Component, Input, Output, EventEmitter, SimpleChanges } from '@angular/core';
import { FilePreviewComponent } from '../file-preview/file-preview.component';
import { CsvSectionService } from './csv-section.service';
import { EventRefreshService } from '../../services/event-refresh.service';
import { validateFileStructure } from './validation';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-csv-section',
  templateUrl: './csv-section.component.html',
  styleUrls: ['./csv-section.component.css'],
  standalone: true,
  imports: [
    FilePreviewComponent,
    CommonModule
  ]
})
export class CsvSectionComponent {
  @Input() title: string = '';
  @Input() fileUrl: string | null = null;
  @Input() eventId: number | null = null;
  @Input() event: any;

  @Output() fileUploaded = new EventEmitter<string>();

  fileBlobUrl: string | null = null;
  showPreview: boolean = false;
  fileBlob: Blob | null = null;
  submitting: boolean = false;
  showDeleteConfirmation: boolean = false;
  showDeleteErrorPopup: boolean = false;
  showUploadBlockedPopup: boolean = false;
  
  constructor(
    private csvSectionService: CsvSectionService,
    private eventRefreshService: EventRefreshService
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['event'] && this.fileUrl) {
      // this.fileUrl = this.event.participantsCsvUrl;
      this.fetchFileBlob(this.fileUrl);
      console.log("lors de l'ouverture de la page  au niveaude csv section")
      console.log(this.fileUrl)
    }
  }

  fetchFileBlob(fileUrl: string) {
    this.csvSectionService.getFileBlobFromUrl(fileUrl).subscribe({
      next: (blob) => {
        this.fileBlob = blob;
        const blobUrl = URL.createObjectURL(blob);
        this.fileBlobUrl = blobUrl;
        console.log("lors de l'ouverture de la page ")
        console.log(this.fileBlobUrl)
      },
      error: (err) => {
        console.error('Erreur lors de la récupération du fichier', err);
      }
    });
  }

  openPreview() {
    this.showPreview = true;
  }

  closePreview() {
    this.showPreview = false;
  }

  onFileInputClick(event: Event) {
    // Check if trying to upload presence file without participants file
    if (this.title === 'Présences' && (!this.event?.participantsCsvUrl || this.event.participantsCsvUrl === null)) {
      event.preventDefault(); // Empêcher l'ouverture du sélecteur de fichier
      this.showUploadBlockedPopup = true;
      return false;
    }
    return true; // Permettre la sélection normal du fichier
  }

  async onFileUpload(type: string , event: Event) {
    if (type !== 'Participants' && type !== 'Présences') {
      console.warn(`Type CSV inconnu : ${type}`);
      return;
    }
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const file = input.files[0];
    const title = type === 'Participants' ? 'Participants' : 'Présences';

    // Validation de la structure du fichier
    try {
      const validation = await validateFileStructure(file, title);
      
      if (!validation.isValid) {
        console.error('Erreur de validation:', validation.errorMessage);
        alert(validation.errorMessage);
        input.value = '';
        return;
      }
    } catch (error) {
      console.error('Erreur lors de la validation du fichier:', error);
      alert('Erreur lors de la validation du fichier. Veuillez réessayer.');
      input.value = '';
      return;
    }

    this.submitting = true;

    this.csvSectionService.uploadCsvAndSaveUrl(file, title, this.event)
      .pipe(finalize(() => this.submitting = false))
      .subscribe({
        next: updatedEvent => {
          this.event = updatedEvent; // re-bind event si modifié
          // Déclencher le rafraîchissement si on est dans une page d'événements
          this.eventRefreshService.triggerRefresh();
          alert('Fichier importé avec succès.');
        },
        error: err => {
          alert('Erreur lors de l’importation du fichier CSV.');
        }
      });
  } 

  removefile() {
    // Check if we can delete participants file
    if (this.title.toLowerCase().includes('participant') && this.event?.attendanceCsvUrl) {
      this.showDeleteErrorPopup = true;
      return;
    }
    
    // Show confirmation popup
    this.showDeleteConfirmation = true;
  }

  confirmDelete() {
    if (!this.fileUrl) {
      alert("Aucun fichier à supprimer.");
      this.showDeleteConfirmation = false;
      return;
    }
    
    // First archive the file
    this.csvSectionService.archiveFile(this.fileUrl).subscribe({
      next: () => {
        // Then update the event to remove the URL from database
        this.csvSectionService.removeCsvAndUpdateEvent(this.title, this.event).subscribe({
          next: (updatedEvent) => {
            this.event = updatedEvent; // Update local event
            this.fileUrl = null; // Clear the file URL locally
            this.fileBlob = null; // Clear the blob
            this.showDeleteConfirmation = false; // Hide confirmation popup
            // Déclencher le rafraîchissement si on est dans une page d'événements
            this.eventRefreshService.triggerRefresh();
            alert('Fichier supprimé avec succès.');
            // Emit the updated event if needed
            this.fileUploaded.emit(undefined);
          },
          error: err => {
            this.showDeleteConfirmation = false;
            alert('Erreur lors de la mise à jour de l\'événement.');
            console.error(err);
          }
        });
      },
      error: err => {
        this.showDeleteConfirmation = false;
        alert('Erreur lors de la suppression du fichier.');
        console.error(err);
      }
    });
  }

  cancelDelete() {
    this.showDeleteConfirmation = false;
  }

  closeDeleteErrorPopup() {
    this.showDeleteErrorPopup = false;
  }

  closeUploadBlockedPopup() {
    this.showUploadBlockedPopup = false;
  }

  getFileTypeForDisplay(): string {
    return this.title.toLowerCase().includes('participant') ? 'participants' : 'présence';
  }
}

