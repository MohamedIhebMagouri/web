import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AddEventService } from './add_event.service';
import { EventRefreshService } from '../../services/event-refresh.service';
import { finalize } from 'rxjs/operators';
@Component({
  selector: 'app-add-event-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './add_event.component.html',
  styles: [
    `
    .error { color: #b00020; font-size: 0.9rem; }
    .invalid { border-color: #b00020; }
    .form-row { margin-bottom: 0.75rem; }
    `
  ],
})

export class AddEventModalComponent {
  @Output() close = new EventEmitter<void>();
  @Output() submitEvent = new EventEmitter<any>();

  constructor(
    private addEventService: AddEventService,
    private router: Router,
    private route: ActivatedRoute,
    private eventRefreshService: EventRefreshService
  ) {}
  submitting = false;
  event = {
    name: '',
    type: '',
    date: '',
    time: '',
    place: '',
    description: '',
    descriptionFile: null as File | null,
  };

  readonly NAME_MAX = 255;
  readonly TYPE_MAX = 100;
  readonly PLACE_MAX = 255;
  readonly DESCRIPTION_MAX = 2000;
  readonly MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
  readonly ALLOWED_FILE_TYPES = ['application/pdf',
    'image/png',
    'image/jpeg',
    'text/csv',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // xlsx
    'application/vnd.ms-excel', // xls
    'application/msword', // doc
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document' // docx
    ];

  onFileSelected(e: Event) {
    const input = e.target as HTMLInputElement;
    const file = input.files && input.files[0] ? input.files[0] : null;
    if (!file) {
      this.event.descriptionFile = null;
      return;
    }

    if (!this.ALLOWED_FILE_TYPES.includes(file.type)) {
      alert('Type de fichier non autorisé. Autorisés : PDF, PNG, JPG.');
      input.value = ''; // reset input
      return;
    }
    if (file.size > this.MAX_FILE_BYTES) {
      alert('Fichier trop volumineux. Taille max: 5 MB.');
      input.value = '';
      return;
    }

    this.event.descriptionFile = file;
  }

  // remove file handler (call from template and stop propagation there)
  removeSelectedFile(evt?: Event) {
    if (evt) {
      evt.stopPropagation();
    }
    this.event.descriptionFile = null;

    // optionally reset the file input element if you have its reference
    // const el = document.getElementById('file-upload') as HTMLInputElement | null;
    // if (el) el.value = '';
  }

  validateForm(): string | null {
    if (!this.event.name || !this.event.name.trim()) return 'Le nom est obligatoire.';
    if (this.event.name.length > this.NAME_MAX) return `Le nom doit contenir au maximum ${this.NAME_MAX} caractères.`;

    if (this.event.type && this.event.type.length > this.TYPE_MAX) return `Le type doit contenir au maximum ${this.TYPE_MAX} caractères.`;

    if (!this.event.date) return 'La date est obligatoire.';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(this.event.date)) return 'Format de date invalide ( attendu YYYY-MM-DD ).';

    if (!this.event.time) return 'L\'heure est obligatoire.';
    if (!/^\d{2}:\d{2}$/.test(this.event.time)) return 'Format de l\'heure invalide ( attendu HH:mm ).';
    const [hh, mm] = this.event.time.split(':').map(s => parseInt(s, 10));
    if (isNaN(hh) || isNaN(mm) || hh < 0 || hh > 23 || mm < 0 || mm > 59) return 'Heure invalide.';

    if (!this.event.place || !this.event.place.trim()) return 'Le lieu est obligatoire.';
    if (this.event.place.length > this.PLACE_MAX) return `Le lieu doit contenir au maximum ${this.PLACE_MAX} caractères.`;

    if (!this.event.description || !this.event.description.trim()) return 'La description est obligatoire.';
    if (this.event.description.length > this.DESCRIPTION_MAX) return `La description doit contenir au maximum ${this.DESCRIPTION_MAX} caractères.`;

    if (this.event.descriptionFile) {
      const f = this.event.descriptionFile;
      if (!this.ALLOWED_FILE_TYPES.includes(f.type)) return 'Type de fichier non autorisé.';
      if (f.size > this.MAX_FILE_BYTES) return 'Fichier trop volumineux.';
    }

    return null;
  }

  onSubmit(form?: NgForm) {
    const err = this.validateForm();
    if (err) {
      alert(err);
      return;
    }

    const payload: any = {
      name: this.event.name.trim(),
      type: this.event.type.trim(),
      date: this.event.date,
      time: this.event.time,
      place: this.event.place.trim(),
      description: this.event.description.trim(),
    };

    this.submitting = true;

    const finishSubmission = () => {
      this.addEventService.createEvent(payload)
        .pipe(finalize(() => this.submitting = false))
        .subscribe({
          next: res => {
            // Déclencher le rafraîchissement de la liste des événements
            this.eventRefreshService.triggerRefresh();
            
            this.close.emit();
            const parent = this.route.parent ?? undefined;
            this.router.navigate([{ outlets: { modal: null } }], { relativeTo: parent });
          },
          error: err => {
            console.error('Erreur lors de la création de l\'événement:', err);
            const msg = err?.error ? extractErrorMessage(err.error) : 'Erreur lors de la création de l\'événement.';
            alert(msg);
          }
        });
    };

    if (this.event.descriptionFile) {
      this.addEventService.uploadFile(this.event.descriptionFile).subscribe({
        next: (res: any) => {
          // supposons que l’URL est dans res.url
          payload.descriptionFileUrl = res.url;
          finishSubmission();
        },
        error: err => {
          console.error('Erreur lors de l\'upload du fichier:', err);
          alert('Erreur lors de l\'upload du fichier.');
          this.submitting = false;
        }
      });
    } else {
      finishSubmission();
    }
  }


  onClose() {
    this.close.emit();
    // fermer l'outlet 'modal' relatif à son parent (ex: /events)
    const parent = this.route.parent; // normalement c'est la route 'events'
    this.router.navigate([{ outlets: { modal: null } }], { relativeTo: parent })
      .then(success => {
        console.log('navigation success?', success);
      })
      .catch(err => {
        console.error('navigation error:', err);
      });
  }
}
function extractErrorMessage(errorBody: any): string {
    try {
      if (typeof errorBody === 'string') return errorBody;
      if (errorBody.message) return errorBody.message;
      return JSON.stringify(errorBody);
    } catch {
      return 'Erreur inattendue';
    }
  }
