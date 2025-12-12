import { Component, Input , OnInit} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { DeleteEventService } from './delete-event.service';
import { EventRefreshService } from '../../services/event-refresh.service';

@Component({
  selector: 'app-delete-event-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './delete-event.component.html',
  styles: [`
    .error { color: #b00020; font-size: 0.9rem; }
    .animate-fade-in { animation: fadeIn 0.3s ease-out; }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(-10px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `]
})
export class DeleteEventModalComponent implements OnInit {
  @Input() eventId!: number;
  @Input() eventName: string = '';

  deleting = false;

  constructor(
    private deleteEventService: DeleteEventService,
    private router: Router,
    private route: ActivatedRoute,
    private eventRefreshService: EventRefreshService
  ) {}
  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.eventId = +params['eventId'];
      this.eventName = params['eventName'] || '';
    });
  }
  confirmDelete() {
    this.deleting = true;
    this.deleteEventService.deleteEvent(this.eventId).subscribe({
      next: () => {
        // Déclencher le rafraîchissement de la liste des événements
        this.eventRefreshService.triggerRefresh();
        this.closeModal();
      },
      error: (err) => {
        alert('Erreur lors de la suppression.');
        this.deleting = false;
      }
    });
  }

  closeModal() {
    const parent = this.route.parent;
    this.router.navigate([{ outlets: { modal: null } }], { relativeTo: parent });
  }
}
