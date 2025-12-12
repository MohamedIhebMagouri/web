import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MembersService, Member } from './members.service';

import { ButtonComponent } from '../../components/button/button.component';
import { SearchBarComponent } from '../../components/search-bar/search-bar.component';
import { AddButtonComponent } from '../../components/add-button/add_button.component';
import { MemberTableComponent } from '../../components/member-table/member-table.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';


@Component({
  selector: 'app-members-page',
  standalone: true,
  imports: [CommonModule, FormsModule, MemberTableComponent,  
   ButtonComponent,
   SearchBarComponent,
     AddButtonComponent,],
  template: `
    <div class="flex">

  <!-- Main Content -->
  <div class="flex-1 flex flex-col space-y-6 p-6">

    <!-- Section 1: Search + Button (right-aligned) -->
    <div class="flex justify-end space-x-4">
      <app-search-bar (search)="onSearch($event)"/>
      <app-button label="Log out" (clicked)="logout()" />
    </div>

    <!-- Section 2: Add Member -->
    <div class="flex justify-start space-x-6 items-center pl-10 mb-2">
      <app-add-button (click)="openAddModal()" style="cursor:pointer;"/>
      <p class="text-gray-600 text-sm">Add a member</p>
    </div>

    <!-- Filters -->
    <div class="flex items-center space-x-4 pl-10 mb-4" (mousedown)="onFilterBarClick($event)">
      <span class="font-semibold text-gray-700">Filters :</span>

      @if (activeFilters.length === 0) {
        <div class="relative">
          <button (click)="toggleFilterMenu($event, 0)"
                  class="w-6 h-6 flex items-center justify-center rounded-full bg-gray-200 hover:bg-gray-300 text-lg font-bold">+</button>

          @if (showFilterMenu && filterMenuIndex === 0) {
            <div class="absolute left-8 bg-white border rounded shadow p-2 mt-2 z-10"
                 (mousedown)="$event.stopPropagation()">

              @if (!activeFilters.includes('role')) {
                <button (click)="addFilter('role'); closeFilterMenu()"
                        class="block px-4 py-2 hover:bg-gray-100 w-full text-left">Role</button>
              }

              

              @if (!activeFilters.includes('status')) {
                <button (click)="addFilter('status'); closeFilterMenu()"
                        class="block px-4 py-2 hover:bg-gray-100 w-full text-left">Status</button>
              }
            </div>
          }
        </div>
      }

      @for (filter of activeFilters; track i; let i = $index) {
        <div class="flex items-center space-x-2 relative">

          @switch (filter) {

            @case ('role') {
              <span class="font-semibold">Role</span>
              <span class="inline-block w-2"></span>
              <select class="input !m-0 !py-1 !px-2 !w-32"
                      [(ngModel)]="selectedRole"
                      (change)="onRoleFilterChange()">
                <option value="">All</option>
                @for (role of roles; track role) {
                  <option [value]="role">{{ role }}</option>
                }
              </select>
            }

            @case ('status') {
              <span class="font-semibold">Status</span>
              <span class="inline-block w-2"></span>
              <select class="input !m-0 !py-1 !px-2 !w-32"
                      [(ngModel)]="selectedStatus"
                      (change)="onStatusFilterChange()">
                <option value="">All</option>
                @for (status of statusOptions; track status) {
                  <option [value]="status">{{ status }}</option>
                }
              </select>
            }
          }

          <button (click)="removeFilter(i)"
                  class="ml-1 w-5 h-5 flex items-center justify-center rounded-full bg-gray-200 hover:bg-gray-300 text-base font-bold">×</button>
        </div>
      }

      @if (activeFilters.length > 0) {
        <div class="relative">
          <button (click)="toggleFilterMenu($event, activeFilters.length)"
                  class="w-6 h-6 flex items-center justify-center rounded-full bg-gray-200 hover:bg-gray-300 text-lg font-bold ml-1">+</button>

          @if (showFilterMenu && filterMenuIndex === activeFilters.length) {
            <div class="absolute left-8 bg-white border rounded shadow p-2 mt-2 z-10"
                 (mousedown)="$event.stopPropagation()">

              @if (!activeFilters.includes('role')) {
                <button (click)="addFilter('role'); closeFilterMenu()"
                        class="block px-4 py-2 hover:bg-gray-100 w-full text-left">Role</button>
              }

              @if (!activeFilters.includes('status')) {
                <button (click)="addFilter('status'); closeFilterMenu()"
                        class="block px-4 py-2 hover:bg-gray-100 w-full text-left">Status</button>
              }
            </div>
          }
        </div>
      }

    </div>

    <!-- Table -->
    <div class="flex justify-center items-start">
      <app-member-table
        [members]="members"
        (delete)="onDeleteMember($event)"
        (reload)="loadMembers()"
        (edit)="openEditModal($event)">
      </app-member-table>
    </div>
  </div>

  <!-- ADD / EDIT MODAL -->
  @if (showAddModal) {
    <div class="modal-backdrop fade-in" (mousedown)="onBackdropClick($event)">
      <div class="modal-content fade-in" (mousedown)="$event.stopPropagation()">

        <div class="flex justify-between items-center mb-2">
          <div class="flex items-center space-x-2">
            <span class="text-xl font-bold">{{ editMode ? '✏️' : '➕' }}</span>
            <span class="font-semibold">{{ editMode ? 'Edit member' : 'Add member' }}</span>
          </div>
          <button (click)="closeAddModal()" class="text-2xl font-bold">&times;</button>
        </div>

        <hr class="mb-2" />
        <div class="font-semibold mb-2">Member’s detail</div>

        <form (ngSubmit)="onAddMember()" #addMemberForm="ngForm" autocomplete="off" novalidate>

          <div class="grid grid-cols-2 gap-2 mb-2">
            <input class="input" name="name" [(ngModel)]="newMember.name" placeholder="Name" required />
            <select class="input" name="gender" [(ngModel)]="newMember.gender" required>
              <option value="" disabled selected>Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>

          <input class="input mb-2 w-full" name="mail" [(ngModel)]="newMember.mail" placeholder="Mail" required />
          <input class="input mb-2 w-full" name="points" type="number" [(ngModel)]="newMember.points" placeholder="Points" />

          <div class="grid grid-cols-2 gap-2 mb-2">
            <input class="input" name="phoneNumber" [(ngModel)]="newMember.phoneNumber" placeholder="Phone number" />
            <input class="input" name="birthday" [(ngModel)]="newMember.birthday" placeholder="Birthday" type="date" />
          </div>

          <div class="grid grid-cols-2 gap-2 mb-2">
            <input class="input" name="university" [(ngModel)]="newMember.university" placeholder="University" />
            <input class="input" name="studyField" [(ngModel)]="newMember.studyField" placeholder="Study Field" />
          </div>

          <div class="grid grid-cols-2 gap-2 mb-4">
            <select class="input" name="role" [(ngModel)]="newMember.role" required>
              <option value="" disabled selected>Select role</option>
              @for (role of roles; track role) {
                <option [value]="role">{{ role }}</option>
              }
            </select>
          </div>

          <button type="submit" class="w-full bg-black text-white py-2 rounded-lg font-bold text-lg transition hover:bg-gray-800">Confirm</button>

          @if (addError) {
            <div class="text-red-600 text-sm mt-2">{{ addError }}</div>
          }

        </form>
      </div>
    </div>
  }

  <!-- SUCCESS MODAL -->
  @if (showSuccessModal) {
    <div class="modal-backdrop fade-in" (mousedown)="closeSuccessModal()">
      <div class="modal-content fade-in" (mousedown)="$event.stopPropagation()">
        <div class="flex flex-col items-center justify-center p-6">
          <span class="text-green-600 text-4xl mb-2">✔️</span>
          <div class="text-lg font-semibold mb-2">{{ editMode ? 'Member updated successfully!' : 'Member added successfully!' }}</div>
          <button (click)="closeSuccessModal()" class="mt-2 px-4 py-2 bg-black text-white rounded-lg">OK</button>
        </div>
      </div>
    </div>
  }

</div>

  `,
  styles: [
    `
    .modal-backdrop {
      position: fixed;
      top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(0,0,0,0.18);
      z-index: 50;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: opacity 0.2s;
    }
    .modal-content {
      background: #fff;
      border-radius: 22px;
      padding: 32px 28px 24px 28px;
      min-width: 420px;
      max-width: 95vw;
      box-shadow: 0 8px 32px rgba(0,0,0,0.18);
      position: relative;
      animation: fadeIn 0.2s;
    }
    .fade-in {
      animation: fadeIn 0.2s;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: scale(0.98); }
      to { opacity: 1; transform: scale(1); }
    }
    .input {
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      padding: 8px 12px;
      margin: 8px;
      font-size: 1rem;
      outline: none;
      background: #f9f9f9;
      transition: border 0.2s;
    }
    .input:focus {
      border: 1.5px solid #a78bfa;
      background: #fff;
    }
    `
  ],
})
export class MembersComponent implements OnInit {
  editMode: boolean = false;
  editMember: any = null;
  roles: string[] = ['President', 'RH', 'Treasurer', 'Secretary', 'Juridic Manager', 'Search Manager', 'Member'];
  members: Member[] = [];
  allMembers: Member[] = [];
  contributionStatus: { [memberId: number]: boolean } = {};
  statusLatest: { [memberId: number]: string } = {};
  statusOptions: string[] = ['actif', 'inactif', 'démissionnaire', 'exclu'];
  selectedRole: string = '';
  selectedStatus: string = '';

  // Filter state
  activeFilters: string[] = [];
  showFilterMenu = false;
  filterMenuIndex: number = 0;

  showAddModal = false;
  showSuccessModal = false;
  newMember: any = this.getEmptyMember();
  addError: string | null = null;

  constructor(private membersService: MembersService, private router: Router) {}

  ngOnInit() {
    this.loadMembers();
    // Pas besoin de charger contribution status et status latest depuis le backend
  }

  toggleFilterMenu(event: MouseEvent, idx: number) {
    event.stopPropagation();
    if (this.showFilterMenu && this.filterMenuIndex === idx) {
      this.showFilterMenu = false;
    } else {
      this.showFilterMenu = true;
      this.filterMenuIndex = idx;
    }
  }

  closeFilterMenu() {
    this.showFilterMenu = false;
  }

  onFilterBarClick(event: MouseEvent) {
    // Close filter menu if click is outside any menu
    if (this.showFilterMenu) {
      this.showFilterMenu = false;
    }
  }

  addFilter(type: string) {
    if (!this.activeFilters.includes(type)) {
      this.activeFilters.push(type);
    }
  }

  removeFilter(idx: number) {
    const removed = this.activeFilters.splice(idx, 1)[0];
    if (removed === 'role') this.selectedRole = '';
    if (removed === 'status') this.selectedStatus = '';
    this.applyFilters();
  }

  onRoleFilterChange() {
    this.applyFilters();
  }

  onStatusFilterChange() {
    this.applyFilters();
  }

  applyFilters() {
    let filtered = this.allMembers;
    if (this.activeFilters.includes('role') && this.selectedRole) {
      filtered = filtered.filter(m => m.role === this.selectedRole);
    }
    if (this.activeFilters.includes('status') && this.selectedStatus) {
      filtered = filtered.filter(m => {
        const status = this.statusLatest[m.id];
        // Only match if status is defined and exactly matches selectedStatus
        return typeof status === 'string' && status.trim().toLowerCase() === this.selectedStatus.trim().toLowerCase();
      });
    }
    this.members = filtered;
  }

  loadMembers() {
    this.membersService.getMembers().subscribe(data => {
      this.allMembers = data;
      this.members = data;
      // Initialiser contribution status basée sur la valeur de contributor de chaque membre
      data.forEach(member => {
        this.contributionStatus[member.id] = member.contributor === true;
        this.statusLatest[member.id] = 'actif';
      });
    });
  }

  openAddModal() {
    this.showAddModal = true;
    this.editMode = false;
    this.newMember = this.getEmptyMember();
    this.addError = null;
  }

  closeAddModal() {
    this.showAddModal = false;
    this.editMode = false;
    this.editMember = null;
  }

  onBackdropClick(event: MouseEvent) {
    // Only close if click is on backdrop, not modal content
    if (event.target === event.currentTarget) {
      this.closeAddModal();
    }
  }

  onAddMember() {
    // Validate required fields
    if (!this.newMember.name || !this.newMember.mail || !this.newMember.role || !this.newMember.phoneNumber || !this.newMember.birthday || !this.newMember.university || !this.newMember.studyField ) {
      this.addError = 'Please fill in all required fields ';
      return;
    }

    // Validation: Name must start with a letter and contain only letters and spaces
    if (!/^[A-Za-z]/.test(this.newMember.name)) {
      this.addError = 'Name must start with a letter';
      return;
    }
    if (!/^[A-Za-z\s]+$/.test(this.newMember.name)) {
      this.addError = 'Name must contain only letters and spaces';
      return;
    }

    // Validation: Email must contain @
    if (!this.newMember.mail.includes('@')) {
      this.addError = 'Email must contain @';
      return;
    }

    // Validation: Gender must be Male or Female
    if (!this.newMember.gender || (this.newMember.gender.toLowerCase() !== 'male' && this.newMember.gender.toLowerCase() !== 'female')) {
      this.addError = 'Gender must be Male or Female';
      return;
    }

    // Validation: Phone number must be exactly 8 digits and contain only digits
    if (!/^\d{8}$/.test(this.newMember.phoneNumber)) {
      this.addError = 'Phone number must contain exactly 8 digits';
      return;
    }

    // Validation: Birthday must be a valid date
    if (!this.newMember.birthday) {
      this.addError = 'Please provide a valid birth date';
      return;
    }
    const birthDate = new Date(this.newMember.birthday);
    if (isNaN(birthDate.getTime())) {
      this.addError = 'Please provide a valid birth date';
      return;
    }

    // Validation: Birthday must be minimum 2008
    const birthYear = birthDate.getFullYear();
    if (birthYear > 2008) {
      this.addError = 'Birth year must be 2008 or later';
      return;
    }

    this.addError = null;
    // Map frontend fields to backend fields
    const payload = {
      ...this.newMember,
      phone: this.newMember.phoneNumber,
      birthDate: this.newMember.birthday ? this.newMember.birthday : undefined,
      points: this.newMember.points != null ? Number(this.newMember.points) : 0
    };
    delete payload.phoneNumber;
    delete payload.birthday;
    if (this.editMode && this.editMember) {
      // Edit member logic
      this.membersService.updateMember({ ...payload, id: this.editMember.id }).subscribe({
        next: () => {
          this.showAddModal = false;
          this.showSuccessModal = true;
          this.loadMembers();
        },
        error: (err: any) => {
          this.addError = 'Failed to update member. Please check your input or try again.';
        }
      });
    } else {
      // Add member logic
      this.membersService.addMember(payload).subscribe({
        next: (newMember: any) => {
          this.showAddModal = false;
          this.showSuccessModal = true;
          this.loadMembers();
        },
        error: (err: any) => {
          this.addError = 'Failed to add member. Please check your input or try again.';
        }
      });
    }
  }

  closeSuccessModal() {
    this.showSuccessModal = false;
  }

  onSearch(value: string) {
    const searchValue = value.trim().toLowerCase();
    if (!searchValue) {
      this.members = this.allMembers;
    } else {
      this.members = this.allMembers.filter(member =>
        member.name && member.name.toLowerCase().startsWith(searchValue)
      );
    }
  }

  onDeleteMember(member: any) {
    if (!member?.id) return;
    this.membersService.deleteMember(member.id).subscribe(() => {
      this.loadMembers();
    });
  }

  getEmptyMember() {
    return {
      name: '',
      gender: '',
      mail: '',
      phoneNumber: '',
      birthday: '',
      university: '',
      studyField: '',
      role: '',
      points: 0
    };
  }

  openEditModal(member: any) {
    this.editMode = true;
    this.editMember = member;
    this.newMember = {
      name: member.name,
      gender: member.gender,
      mail: member.mail,
      phoneNumber: member.phone,
      birthday: member.birthDate,
      university: member.university,
      studyField: member.studyField,
      role: member.role,
      points: member.points != null ? member.points : 0
    };
    this.showAddModal = true;
    this.addError = null;
  }

  logout() {
    localStorage.removeItem('user');
    localStorage.removeItem('member_point_history');
    localStorage.removeItem('member_status_history');
    this.router.navigate(['/login']);
  }
}

