import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import * as XLSX from 'xlsx';
import { FilePreviewService } from './file-preview.service';

@Component({
  selector: 'app-file-preview',
  standalone: true,
  templateUrl: './file-preview.component.html',
  imports: [CommonModule]
})
export class FilePreviewComponent {
  @Input() show: boolean = false;
  @Input() urlDescription: string = '';
  @Output() closePreview = new EventEmitter<void>();
  parsedData: any[][] = [];
  safeUrl: SafeResourceUrl | null = null;
  fileType: string = ''; // pdf, xlsx, image, etc.

  @Input() set fileUrl(value: string) {
    this.fileType = this.detectFileType(this.urlDescription);
    console.log("fileType", this.fileType)
    if (value) {
      this.safeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(value);

      fetch(value)
        .then(res => res.blob())
        .then(blob => {
          this.fileBlob = blob;

          if (this.fileType === 'xlsx' || this.fileType === 'csv') {
            this.parseFile(blob);
          }
        });
    } else {
      this.safeUrl = null;
      this.parsedData = [];
    }
  }

  detectFileType(url: string): string {
    const extension = url.split('.').pop()?.toLowerCase() || '';

    if (['xlsx', 'xls', 'csv'].includes(extension)) return 'xlsx';
    if (['pdf'].includes(extension)) return 'pdf';
    if (['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(extension)) return 'image';

    return 'unknown';
  }
  @Input() fileBlob: Blob | null = null;

  parseFile(blob: Blob) {
    const reader = new FileReader();
    reader.onload = (e: any) => {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array' });

      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      this.parsedData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    };
    reader.readAsArrayBuffer(blob);
  }



  constructor(private sanitizer: DomSanitizer ,private filePreviewService: FilePreviewService) {}


  download() {
    if (!this.fileBlob) {
      console.error('Aucun fichier à télécharger');
      return;
    }

    // Get the file name before downloading
    console.log(this.urlDescription)
    this.filePreviewService.getFileNameFromUrl(this.urlDescription).subscribe(name => {
      console.log('Nom du fichier:', name);
      const blobUrl = URL.createObjectURL(this.fileBlob!);

      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = name || 'fichier';

      a.click();
      URL.revokeObjectURL(blobUrl);
    });
  }

  close() {
    this.closePreview.emit(); // Notifie le parent
    // console.log(this.safeUrl)
  }
}
