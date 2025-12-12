import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute, RouterOutlet } from '@angular/router';
import { ButtonComponent } from '../../components/button/button.component';
import { SearchBarComponent } from '../../components/search-bar/search-bar.component';
import { AddButtonComponent } from '../../components/add-button/add_button.component';
import { ModernTableComponent1 } from '../../components/modern-table1/modern-table1.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EventService, Event } from './event.service';
import { EventRefreshService } from '../../services/event-refresh.service';
import { Subscription } from 'rxjs';
@Component({
  selector: 'app-events-page',
  standalone: true,
  imports: [CommonModule, FormsModule, ModernTableComponent1,
   RouterOutlet, 
   ButtonComponent,
   SearchBarComponent,
   AddButtonComponent,],
  templateUrl: './events.component.html',
  styles: [`
    .input {
      border: 1px solid #d1d5db;
      border-radius: 0.375rem;
      padding: 0.5rem 0.75rem;
      font-size: 0.875rem;
      line-height: 1.25rem;
      background-color: #ffffff;
      color: #374151;
    }
    .input:focus {
      outline: 2px solid #7501FF;
      outline-offset: 2px;
      border-color: #7501FF;
    }
    .fade-in {
      animation: fadeIn 0.2s ease-in-out;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(-10px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `],
})
export class EventsComponent implements OnInit, OnDestroy {

  eventColumns = [
    { field: 'name', header: 'Name' },
    { field: 'type', header: 'Type' },
    { field: 'date', header: 'Date' },
    { field: 'time', header: 'Time' },
    { field: 'place', header: 'Place' },
    { field: 'description', header: 'Description' },
  ];
  eventData: Event[] = [];
  filteredEventData: Event[] = [];
  allEventData: Event[] = [];

  // Filter properties
  activeFilters: string[] = [];
  showFilterMenu = false;
  filterMenuIndex = 0;

  // Filter options
  places: string[] = [];
  types: string[] = ['Integration day', 'CTF', 'Formation', 'Hackathon', 'Bootcamp', 'Meeting'];
  
  // Selected filter values
  selectedPlace = '';
  selectedType = '';
  selectedYear = '';
  selectedMonth = '';
  selectedDay = '';
  selectedTime = '';

  // Date filter options
  years: number[] = [];
  months = [
    { value: '01', name: 'Janvier' },
    { value: '02', name: 'Février' },
    { value: '03', name: 'Mars' },
    { value: '04', name: 'Avril' },
    { value: '05', name: 'Mai' },
    { value: '06', name: 'Juin' },
    { value: '07', name: 'Juillet' },
    { value: '08', name: 'Août' },
    { value: '09', name: 'Septembre' },
    { value: '10', name: 'Octobre' },
    { value: '11', name: 'Novembre' },
    { value: '12', name: 'Décembre' }
  ];
  days: number[] = [];

  // Search
  searchTerm = '';

  private refreshSubscription: Subscription = new Subscription();

  constructor(
    private eventService: EventService, 
    private router: Router, 
    private route: ActivatedRoute,
    private eventRefreshService: EventRefreshService
  ) {}

  ngOnInit() {
    this.loadEvents();
    
    // S'abonner aux rafraîchissements
    this.refreshSubscription = this.eventRefreshService.refresh$.subscribe(() => {
      this.loadEvents();
    });
  }

  ngOnDestroy() {
    this.refreshSubscription.unsubscribe();
  }

  private loadEvents() {
    this.eventService.getEvents().subscribe({
      next: (data) => {
        this.allEventData = data;
        this.eventData = [...data];
        this.filteredEventData = [...data];
        this.extractFilterOptions();
      },
      error: (err) => console.error('Erreur lors de la récupération', err),
    });
  }

  private extractFilterOptions() {
    // Extract unique places
    this.places = [...new Set(this.allEventData.map(event => event.place).filter(place => place))];
    
    // Extract years from event dates
    const eventYears = this.allEventData
      .map(event => new Date(event.date).getFullYear())
      .filter(year => !isNaN(year));
    this.years = [...new Set(eventYears)].sort((a, b) => b - a); // Sort descending
    
    // Initialize days array (will be updated based on selected month/year)
    this.updateDaysArray();
  }

  private updateDaysArray() {
    if (!this.selectedYear || !this.selectedMonth) {
      this.days = Array.from({length: 31}, (_, i) => i + 1);
      return;
    }
    
    const year = parseInt(this.selectedYear);
    const month = parseInt(this.selectedMonth);
    const daysInMonth = new Date(year, month, 0).getDate();
    this.days = Array.from({length: daysInMonth}, (_, i) => i + 1);
  }

  getMaxDaysInMonth(): number {
    if (!this.selectedYear || !this.selectedMonth) {
      return 31;
    }
    const year = parseInt(this.selectedYear);
    const month = parseInt(this.selectedMonth);
    return new Date(year, month, 0).getDate();
  }

  // Search functionality
  onSearch(searchTerm: string) {
    this.searchTerm = searchTerm;
    this.applyFilters();
  }

  // Filter menu methods
  onFilterBarClick(event: MouseEvent) {
    // Close filter menu when clicking outside
    if (!this.showFilterMenu) return;
    this.closeFilterMenu();
  }

  toggleFilterMenu(event: MouseEvent, index: number) {
    event.stopPropagation();
    if (this.showFilterMenu && this.filterMenuIndex === index) {
      this.closeFilterMenu();
    } else {
      this.showFilterMenu = true;
      this.filterMenuIndex = index;
    }
  }

  closeFilterMenu() {
    this.showFilterMenu = false;
  }

  addFilter(filterType: string) {
    if (!this.activeFilters.includes(filterType)) {
      this.activeFilters.push(filterType);
    }
  }

  removeFilter(index: number) {
    const filterType = this.activeFilters[index];
    this.activeFilters.splice(index, 1);
    
    // Reset filter values
    switch (filterType) {
      case 'place':
        this.selectedPlace = '';
        break;
      case 'type':
        this.selectedType = '';
        break;
      case 'year':
        this.selectedYear = '';
        this.updateDaysArray();
        break;
      case 'month':
        this.selectedMonth = '';
        this.updateDaysArray();
        break;
      case 'day':
        this.selectedDay = '';
        break;
      case 'time':
        this.selectedTime = '';
        break;
    }
    
    this.applyFilters();
  }

  // Filter change methods
  onPlaceFilterChange() {
    this.applyFilters();
  }

  onTypeFilterChange() {
    this.applyFilters();
  }

  onYearFilterChange() {
    this.updateDaysArray();
    // Reset day if it's now invalid
    if (this.selectedDay && parseInt(this.selectedDay) > this.getMaxDaysInMonth()) {
      this.selectedDay = '';
    }
    this.applyFilters();
  }

  onMonthFilterChange() {
    this.updateDaysArray();
    // Reset day if it's now invalid
    if (this.selectedDay && parseInt(this.selectedDay) > this.getMaxDaysInMonth()) {
      this.selectedDay = '';
    }
    this.applyFilters();
  }

  onDayFilterChange() {
    this.applyFilters();
  }

  onTimeFilterChange() {
    this.applyFilters();
  }

  private applyFilters() {
    let filtered = [...this.allEventData];

    // Apply search filter
    if (this.searchTerm) {
      const searchLower = this.searchTerm.trim().toLowerCase();
      filtered = filtered.filter(event =>
        event.name.toLowerCase().startsWith(searchLower)
      );
    }

    // Apply place filter
    if (this.selectedPlace) {
      filtered = filtered.filter(event => event.place === this.selectedPlace);
    }

    // Apply type filter
    if (this.selectedType) {
      filtered = filtered.filter(event => event.type === this.selectedType);
    }

    // Apply date filters (year, month, day)
    if (this.selectedYear || this.selectedMonth || this.selectedDay) {
      filtered = filtered.filter(event => {
        const eventDate = new Date(event.date);
        
        // Check year
        if (this.selectedYear && eventDate.getFullYear() !== parseInt(this.selectedYear)) {
          return false;
        }
        
        // Check month (month is 0-indexed in Date)
        if (this.selectedMonth && (eventDate.getMonth() + 1) !== parseInt(this.selectedMonth)) {
          return false;
        }
        
        // Check day
        if (this.selectedDay && eventDate.getDate() !== parseInt(this.selectedDay)) {
          return false;
        }
        
        return true;
      });
    }

    // Apply time filter (exact time match)
    if (this.selectedTime) {
      filtered = filtered.filter(event => {
        // Remove seconds from both times for comparison
        const eventTime = event.time ? event.time.substring(0, 5) : '';
        return eventTime === this.selectedTime;
      });
    }

    this.filteredEventData = filtered;
    this.eventData = filtered;
  }

  openAddEventModal() {
    // ouvre /events(aux: add) — l'URL affichée dépendra de ta configuration,
    // mais le router va activer l'outlet 'modal' et afficher le composant
    this.router.navigate([{ outlets: { modal: ['add'] } }], { relativeTo: this.route });
  }
  // closeModal() {
  //   this.router.navigate([{ outlets: { modal: null } }], { relativeTo: this.route });
  // }
  goToEventDetails(event: Event) {
    if (event?.id) {
      this.router.navigate(['/events', event.id]);
    }
  }

  openDeleteEventModal(event: Event) {
    this.router.navigate(
      [{ outlets: { modal: ['delete', event.id] } }],
      { relativeTo: this.route, queryParams: {
        eventId: event.id,
        eventName: event.name
      } }
    );
  }
  openEditEventModal(event: Event) {
    this.router.navigate([{ outlets: { modal: ['edit', event.id] } }], { relativeTo: this.route , queryParams: {
        eventId: event.id,
        eventName: event.name
      }});
  }

  logout() {
    localStorage.clear();
    this.router.navigate(['/login']);
  }
}