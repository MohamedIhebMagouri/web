import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { ButtonComponent } from '../button/button.component';
import { FilePreviewComponent } from '../file-preview/file-preview.component';
import { EventInfoService } from './event-info.service';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-event-info',
  templateUrl: './event-info.component.html',
  standalone: true,
  imports: [
    ButtonComponent,
    FilePreviewComponent,
    CommonModule
  ]
})
export class EventInfoComponent implements OnChanges {
  @Input() event: any;

  fileBlobUrl: string | null = null;
  showPreview: boolean = false;
  fileBlob: Blob | null = null;
  fileUrl: string | null = null;
  constructor(private eventInfoService: EventInfoService, private router: Router, private route: ActivatedRoute) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['event'] && this.event?.descriptionFileUrl) {
      this.fileUrl = this.event.descriptionFileUrl;
      this.fetchFileBlob(this.event.descriptionFileUrl);
    }
  }

  fetchFileBlob(fileUrl: string) {
    this.eventInfoService.getFileBlobFromUrl(fileUrl).subscribe({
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

  onEditClick() {
    if (this.event) {
      this.router.navigate([{ outlets: { modal: 'edit' } }], {
        relativeTo: this.route,
        queryParams: { eventId: this.event.id, eventName: this.event.name }
      });
    }
  }
}
