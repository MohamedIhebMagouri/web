import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { EditEventService } from './edit-event.service';
import { EventRefreshService } from '../../services/event-refresh.service';
import { finalize, switchMap, tap } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-edit-event-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './edit-event.component.html',
  styleUrls: ['./edit-event.component.css'],
})
export class EditEventModalComponent implements OnInit {
  @Input() eventId!: number;
  @Input() eventName: string = '';
  @Output() close = new EventEmitter<void>();

  submitting = false;
  originalDescriptionFileUrl: string | null = null;
  descriptionFileMarkedForDeletion = false; //  Nouveau flag

  event: any = {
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
  readonly MAX_FILE_BYTES = 5 * 1024 * 1024;
  readonly ALLOWED_FILE_TYPES = ['application/pdf', 'image/png', 'image/jpeg'];

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private editEventService: EditEventService,
    private eventRefreshService: EventRefreshService
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.eventId = +params['eventId'];
      this.eventName = params['eventName'] || '';
    });
    if (this.eventId) {
      this.editEventService.getEventById(this.eventId).subscribe((data: any) => {
        this.event = { ...data, descriptionFile: null };
        this.originalDescriptionFileUrl = data.descriptionFileUrl ?? null;
        console.log("when receiving the event details ")
        console.log(this.originalDescriptionFileUrl)
      });
    }
  }

  onFileSelected(e: Event) {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    if (!file) return;

    if (!this.ALLOWED_FILE_TYPES.includes(file.type)) {
      alert('Type de fichier non autorisé.');
      input.value = '';
      return;
    }
    if (file.size > this.MAX_FILE_BYTES) {
      alert('Fichier trop volumineux.');
      input.value = '';
      return;
    }

    this.event.descriptionFile = file;
    this.descriptionFileMarkedForDeletion = true; // remplacer l'ancien
    // this.originalDescriptionFileUrl = null;
    // console.log('if i select a file ')
    // console.log(this.originalDescriptionFileUrl)
  }

  removeSelectedFile(evt?: Event) {
    if (evt) evt.stopPropagation();

    this.descriptionFileMarkedForDeletion = true; // 🔥 Flag activé
    this.event.descriptionFile = null;
    // this.originalDescriptionFileUrl = null;
    // console.log("if i remove selected files ")
    // console.log(this.originalDescriptionFileUrl)
  }

  undoRemoveFile() {
    this.descriptionFileMarkedForDeletion = false;
  }

  validateForm(): string | null {
    if (!this.event.name?.trim()) return 'Le nom est obligatoire.';
    if (this.event.name.length > this.NAME_MAX) return `Max ${this.NAME_MAX} caractères.`;
    if (!this.event.type) return 'Le type est obligatoire.';
    if (!this.event.date) return 'La date est obligatoire.';
    if (!this.event.time) return 'L\'heure est obligatoire.';
    if (!this.event.place?.trim()) return 'Le lieu est obligatoire.';
    if (!this.event.description?.trim()) return 'La description est obligatoire.';

    // Le fichier est optionnel — aucune contrainte requise ici maintenant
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
      type: this.event.type,
      date: this.event.date,
      time: this.event.time,
      place: this.event.place.trim(),
      description: this.event.description.trim(),
    };

    this.submitting = true;

    const handleUploadIfNeeded = (): any => {
      if (this.event.descriptionFile) {
        return this.editEventService.uploadFile(this.event.descriptionFile).pipe(
          switchMap((res: any) => {
            payload.descriptionFileUrl = res.url;
            return of(null);
          })
        );
      } else if (!this.originalDescriptionFileUrl) {
        // Aucun fichier = on garde descriptionFileUrl vide
        payload.descriptionFileUrl = null;
      } else {
        // Ancien fichier toujours valide
        payload.descriptionFileUrl = this.originalDescriptionFileUrl;
      }
      return of(null);
    };

    const deleteOldFileIfNeeded = (): any => {
      if (this.descriptionFileMarkedForDeletion && this.originalDescriptionFileUrl) {

        return this.editEventService.deleteFileByUrl(this.originalDescriptionFileUrl).pipe(
      tap(() => {
        this.originalDescriptionFileUrl = null;
      })
    );
      }
      return of(null);
    };

    deleteOldFileIfNeeded()
      .pipe(
        switchMap(() => handleUploadIfNeeded()),
        switchMap(() => this.editEventService.updateEvent(this.eventId, payload)),
        finalize(() => (this.submitting = false))
      )
      .subscribe({
        next: () => {
          // Déclencher le rafraîchissement de la liste des événements
          this.eventRefreshService.triggerRefresh();
          this.onClose();
        },
        error: (err: any) => {
          console.error(err);
          alert('Erreur lors de la mise à jour de l\'événement.');
        }
      });
  }

  onClose() {
    this.close.emit();
    const parent = this.route.parent;
    this.router.navigate([{ outlets: { modal: null } }], { relativeTo: parent });
  }
}
