import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MemberService } from '../../services/member.service';
import { MembersService } from '../../pages/members/members.service';

@Component({
  standalone: true,
  selector: 'app-member-table',
  imports: [CommonModule, FormsModule],
  templateUrl: './member-table.component.html',
  styles: []
})

export class MemberTableComponent {
  calculateTotalPoints(): number {
    return this.pointHistory.reduce((sum, entry) => sum + (entry.pointChange || 0), 0);
  }
  @Input() members: any[] = [];
  @Output() delete = new EventEmitter<any>();
  @Output() reload = new EventEmitter<void>();
  @Output() edit = new EventEmitter<any>();
  showDeleteModal = false;
  showSuccessModal = false;
  successMessage: string = '';
  memberToDelete: any = null;
  transitioning = false;
  dropdownOpenIndex: number | null = null;
  dropdownPosition = { top: 0, left: 0 };

  // Info Dropdown state
  infoDropdownOpenIndex: number | null = null;
  infoDropdownPosition = { top: 0, left: 0 };

  // Point History Modal state
  showPointHistoryModal = false;
  pointHistoryLoading = false;
  pointHistoryError: string | null = null;
  pointHistory: any[] = [];
  pointHistoryMember: any = null;
isUpdatingStatus: any;

  openDropdown(idx: number, event?: MouseEvent) {
    this.dropdownOpenIndex = idx;
    if (event) {
      const btn = (event.target as HTMLElement).closest('button');
      if (btn) {
        const rect = btn.getBoundingClientRect();
        this.dropdownPosition = {
          top: rect.top + window.scrollY,
          left: rect.left + window.scrollX - 200 // 200px width to the left
        };
      }
    }
    setTimeout(() => {
      window.addEventListener('mousedown', this.handleOutsideClick);
    });
  }

  openInfoDropdown(idx: number, event?: MouseEvent) {
    this.infoDropdownOpenIndex = idx;
    if (event) {
      const btn = (event.target as HTMLElement).closest('button');
      if (btn) {
        const rect = btn.getBoundingClientRect();
        this.infoDropdownPosition = {
          top: rect.top + window.scrollY,
          left: rect.left + window.scrollX - 260 // 260px width to the left
        };
      }
    }
    setTimeout(() => {
      window.addEventListener('mousedown', this.handleInfoOutsideClick);
    });
  }

  closeInfoDropdown() {
    this.infoDropdownOpenIndex = null;
    window.removeEventListener('mousedown', this.handleInfoOutsideClick);
  }
  // Attribute Points Modal state
  showAttributePointsModal = false;
  showAttributeSuccessModal = false;
  selectedMember: any = null;
  attributeReason: string = '';
  attributePoints: number | null = null;

  // Dropdown state
  openAttributePointsModal(member: any) {
    this.selectedMember = member;
    this.attributeReason = '';
    this.attributePoints = null;
    this.showAttributePointsModal = true;
    this.closeDropdown();
  }

  closeAttributePointsModal() {
    this.showAttributePointsModal = false;
    this.selectedMember = null;
    this.attributeReason = '';
    this.attributePoints = null;
  }

  constructor(private memberService: MemberService, private membersService: MembersService) {}

  confirmAttributePoints() {
    if (!this.selectedMember || !this.attributeReason || this.attributePoints === null || this.attributePoints === undefined || isNaN(this.attributePoints)) {
      alert('Please provide a valid reason and points.');
      return;
    }
    this.memberService.attributePoints(this.selectedMember.id, this.attributeReason, this.attributePoints)
      .subscribe({
        next: () => {
          // Reload members from storage to update dashboard in real-time
          this.membersService.reloadMembersFromStorage();
          console.log('member-table: reloaded members after attributePoints');
          
          this.closeAttributePointsModal();
          this.showAttributeSuccessModal = true;
        },
        error: () => {
          alert('Failed to attribute points.');
        }
      });
  }
  showMemberDetailsModal = false;
  selectedMemberDetails: any = null;
  memberDetailsLoading = false;
  memberDetailsError: string | null = null;

  openMemberDetailsModal(member: any, event: MouseEvent) {
    if ((event.target as HTMLElement).closest('button')) return;
    this.memberDetailsLoading = true;
    this.memberDetailsError = null;
    this.showMemberDetailsModal = true;
    this.selectedMemberDetails = null;
    this.memberService.getMemberDetails(member.id).subscribe({
      next: (details) => {
        this.selectedMemberDetails = details;
        this.memberDetailsLoading = false;
      },
      error: () => {
        this.memberDetailsError = 'Failed to load member details.';
        this.memberDetailsLoading = false;
      }
    });
    this.closeDropdown();
  }

  closeMemberDetailsModal() {
    this.showMemberDetailsModal = false;
    this.selectedMemberDetails = null;
    this.memberDetailsError = null;
    this.memberDetailsLoading = false;
  }

  closeDropdown() {
    this.dropdownOpenIndex = null;
    window.removeEventListener('mousedown', this.handleOutsideClick);
  }

  handleInfoOutsideClick = (event: MouseEvent) => {
    const dropdown = document.getElementById('member-info-dropdown');
    if (dropdown && !dropdown.contains(event.target as Node)) {
      this.closeInfoDropdown();
    }
  };

  handleOutsideClick = (event: MouseEvent) => {
    const dropdown = document.getElementById('member-edit-dropdown');
    if (dropdown && !dropdown.contains(event.target as Node)) {
      this.closeDropdown();
    }
  };


  openDeleteModal(member: any) {
    this.memberToDelete = member;
    this.showDeleteModal = true;
  }

  confirmDelete() {
    this.showDeleteModal = false;
    setTimeout(() => {
      this.successMessage = 'Member deleted successfully!';
      this.showSuccessModal = true;
      this.delete.emit(this.memberToDelete);
      this.memberToDelete = null;
    }, 200); // Short delay for fade effect
  }

  closeDeleteModal() {
    this.showDeleteModal = false;
    this.memberToDelete = null;
  }

  closeSuccessModal() {
    this.showSuccessModal = false;
  }

  closeAttributeSuccessModal() {
    this.showAttributeSuccessModal = false;
  }

  // Member Status Modal state and logic
  showEditStatusModal = false;
  selectedMemberStatus: string = '';
  latestStatus: string = '';
  statusOptions = ['actif', 'inactif', 'exclu', 'démissionnaire'];

  openEditStatusModal(member: any) {
    this.selectedMember = member;
    this.showEditStatusModal = true;
    this.latestStatus = '';
    this.selectedMemberStatus = '';
    this.memberService.getLatestStatus(member.id).subscribe({
      next: (status) => {
        this.latestStatus = status.status;
        this.selectedMemberStatus = status.status;
      },
      error: () => {
        this.latestStatus = '';
        this.selectedMemberStatus = '';
      }
    });
    this.closeDropdown();
  }

  closeEditStatusModal() {
    this.showEditStatusModal = false;
    this.selectedMember = null;
    this.selectedMemberStatus = '';
    this.latestStatus = '';
  }

  confirmEditStatus() {
    if (!this.selectedMemberStatus) {
      alert('Please select a status.');
      return;
    }
    this.memberService.updateMemberStatus(this.selectedMember.id, this.selectedMemberStatus).subscribe({
      next: () => {
        this.closeEditStatusModal();
        this.successMessage = 'Member status updated successfully!';
        this.showSuccessModal = true;
      },
      error: () => {
        alert('Failed to update status.');
      }
    });
  }

  // Edit Member Modal state and logic
  showEditMemberModal = false;
  editMemberData: any = {};
  editMemberContribution: boolean = false;
  currentYear: number = new Date().getFullYear();

  // Removed openEditMemberModal; now handled by parent

  closeEditMemberModal() {
    this.showEditMemberModal = false;
    this.editMemberData = {};
    this.editMemberContribution = false;
  }

  confirmEditMember() {
    // Update member info
    this.memberService.updateMember(this.editMemberData).subscribe({
      next: () => {
        // Update or create contribution for current year
        this.memberService.getMemberContribution(this.editMemberData.id, this.currentYear).subscribe({
          next: (contribution) => {
            if (contribution) {
              // Row exists, update it
              this.memberService.updateContribution(this.editMemberData.id, this.currentYear, this.editMemberContribution).subscribe({
                next: () => {
                  this.closeEditMemberModal();
                  this.showSuccessModal = true;
                  this.reload.emit();
                },
                error: () => {
                  alert('Failed to update contribution.');
                }
              });
            } else {
              // Row does not exist, create it
              this.memberService.createContribution(this.editMemberData.id, this.currentYear, this.editMemberContribution).subscribe({
                next: () => {
                  this.closeEditMemberModal();
                  this.showSuccessModal = true;
                  this.reload.emit();
                },
                error: () => {
                  alert('Failed to create contribution.');
                }
              });
            }
          },
          error: () => {
            // If error, assume no row and create
            this.memberService.createContribution(this.editMemberData.id, this.currentYear, this.editMemberContribution).subscribe({
              next: () => {
                this.closeEditMemberModal();
                this.showSuccessModal = true;
                this.reload.emit();
              },
              error: () => {
                alert('Failed to create contribution.');
              }
            });
          }
        });
      },
      error: () => {
        alert('Failed to update member info.');
      }
    });
  }

  // Open Point History Modal
  openPointHistoryModal(member: any) {
    this.pointHistoryMember = member;
    this.showPointHistoryModal = true;
    this.pointHistoryLoading = true;
    this.pointHistoryError = null;
    this.pointHistory = [];
    this.memberService.getPointHistory(member.id).subscribe({
      next: (history) => {
        console.log('Point history loaded for member', member.id, ':', history);
        this.pointHistory = history;
        this.pointHistoryLoading = false;
      },
      error: (err) => {
        console.error('Error loading point history:', err);
        this.pointHistoryError = 'Failed to load point history.';
        this.pointHistoryLoading = false;
      }
    });
    this.closeInfoDropdown();
  }

  // Close Point History Modal
  closePointHistoryModal() {
    this.showPointHistoryModal = false;
    this.pointHistory = [];
    this.pointHistoryMember = null;
    this.pointHistoryError = null;
    this.pointHistoryLoading = false;
  }

  // Point History Delete Modal state
  showPointHistoryDeleteModal: boolean = false;
  showPointHistoryDeleteSuccessModal: boolean = false;
  pointHistoryDeleteLoading: boolean = false;
  pointHistoryDeleteError: string | null = null;
  pointHistoryDeleteIndex: number | null = null;
  pointHistoryEntryToDelete: any = null;

  openPointHistoryDeleteModal(entry: any, index: number, event: MouseEvent) {
    event.stopPropagation();
    this.pointHistoryEntryToDelete = entry;
    this.pointHistoryDeleteIndex = index;
    this.showPointHistoryDeleteModal = true;
  }

  closePointHistoryDeleteModal() {
    this.showPointHistoryDeleteModal = false;
    this.pointHistoryEntryToDelete = null;
    this.pointHistoryDeleteIndex = null;
  }

  confirmDeletePointHistory() {
    if (this.pointHistoryEntryToDelete == null || this.pointHistoryDeleteIndex == null) return;
    this.pointHistoryDeleteLoading = true;
    this.memberService.deletePointHistory(this.pointHistoryEntryToDelete.id).subscribe({
      next: () => {
        this.pointHistory.splice(this.pointHistoryDeleteIndex!, 1);
        this.pointHistoryDeleteLoading = false;
        this.showPointHistoryDeleteModal = false;
        this.showPointHistoryDeleteSuccessModal = true;
        this.pointHistoryEntryToDelete = null;
        this.pointHistoryDeleteIndex = null;
      },
      error: () => {
        this.pointHistoryDeleteLoading = false;
        this.pointHistoryDeleteError = 'Failed to delete entry.';
        setTimeout(() => { this.pointHistoryDeleteError = null; }, 2000);
      }
    });
  }

  closePointHistoryDeleteSuccessModal() {
    this.showPointHistoryDeleteSuccessModal = false;
  }

  exportPointHistory() {
    if (!this.pointHistory || this.pointHistory.length === 0) {
      alert('No point history to export.');
      return;
    }
    // Convert to CSV format
    const csvContent = [
      ['Raison', 'Points', 'Date'].join(','),
      ...this.pointHistory.map(entry => 
        [entry.reason, entry.pointChange, new Date(entry.date).toLocaleDateString()].join(',')
      )
    ].join('\n');
    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `point-history-${this.pointHistoryMember?.name || 'export'}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
  }
  
  // Status History Modal state
  showStatusHistoryModal = false;
  statusHistoryLoading = false;
  statusHistoryError: string | null = null;
  statusHistory: any[] = [];
  statusHistoryMember: any = null;

  // Delete Status History Entry with adjacent row update logic
  deleteStatusHistoryEntry(entryId: number): void {
    if (!Array.isArray(this.statusHistory)) return;
    const idx = this.statusHistory.findIndex((e: any) => e && e.id === entryId);
    if (idx === -1) return;
    const entry = this.statusHistory[idx];
    const before = idx > 0 ? this.statusHistory[idx - 1] : null;
    const after = idx < this.statusHistory.length - 1 ? this.statusHistory[idx + 1] : null;
    // Helper to update an entry's endDate or startDate
    const updateEntry = (entryToUpdate: any, patch: any) => {
      return this.memberService.updateStatusHistoryEntry(entryToUpdate.id, patch).toPromise();
    };
    // Prepare update requests if needed
    const updateReqs: Promise<any>[] = [];
    if (before && after) {
      updateReqs.push(updateEntry(before, { endDate: after.startDate }));
    } else if (before && !after) {
      updateReqs.push(updateEntry(before, { endDate: null }));
    }
    const doDelete = () => {
      this.memberService.deleteStatusHistoryEntry(entryId).subscribe({
        next: () => {
          this.statusHistory.splice(idx, 1);
        },
        error: () => {
          alert('Failed to delete status history entry.');
        }
      });
    };
    if (updateReqs.length > 0) {
      Promise.all(updateReqs)
        .then(doDelete)
        .catch(() => {
          alert('Failed to update adjacent status history entries.');
        });
    } else {
      doDelete();
    }
  }

  // Open Status History Modal
  openStatusHistoryModal(member: any) {
    this.statusHistoryMember = member;
    this.showStatusHistoryModal = true;
    this.statusHistoryLoading = true;
    this.statusHistoryError = null;
    this.statusHistory = [];
    this.memberService.getStatusHistory(member.id).subscribe({
      next: (history) => {
        this.statusHistory = history;
        this.statusHistoryLoading = false;
      },
      error: () => {
        this.statusHistoryError = 'Failed to load status history.';
        this.statusHistoryLoading = false;
      }
    });
  }

  // Close Status History Modal
  closeStatusHistoryModal() {
    this.showStatusHistoryModal = false;
    this.statusHistory = [];
    this.statusHistoryMember = null;
    this.statusHistoryError = null;
    this.statusHistoryLoading = false;
  }

  
  // Status History Delete Modal state
  showStatusHistoryDeleteModal: boolean = false;
  showStatusHistoryDeleteSuccessModal: boolean = false;
  statusHistoryDeleteIndex: number | null = null;
  statusHistoryEntryToDelete: any = null;

  openStatusHistoryDeleteModal(entry: any, index: number, event: MouseEvent) {
    event.stopPropagation();
    this.statusHistoryEntryToDelete = entry;
    this.statusHistoryDeleteIndex = index;
    this.showStatusHistoryDeleteModal = true;
  }

  closeStatusHistoryDeleteModal() {
    this.showStatusHistoryDeleteModal = false;
    this.statusHistoryEntryToDelete = null;
    this.statusHistoryDeleteIndex = null;
  }

  confirmDeleteStatusHistory() {
    if (this.statusHistoryEntryToDelete == null || this.statusHistoryDeleteIndex == null) return;
    // Use the same logic as deleteStatusHistoryEntry, but show success modal
    const entryId = this.statusHistoryEntryToDelete.id;
    const idx = this.statusHistoryDeleteIndex;
    const before = idx > 0 ? this.statusHistory[idx - 1] : null;
    const after = idx < this.statusHistory.length - 1 ? this.statusHistory[idx + 1] : null;
    const updateEntry = (entryToUpdate: any, patch: any) => {
      return this.memberService.updateStatusHistoryEntry(entryToUpdate.id, patch).toPromise();
    };
    const updateReqs: Promise<any>[] = [];
    if (before && after) {
      updateReqs.push(updateEntry(before, { endDate: after.startDate }));
    } else if (before && !after) {
      updateReqs.push(updateEntry(before, { endDate: null }));
    }
    const doDelete = () => {
      this.memberService.deleteStatusHistoryEntry(entryId).subscribe({
        next: () => {
          this.statusHistory.splice(idx, 1);
          this.showStatusHistoryDeleteModal = false;
          this.showStatusHistoryDeleteSuccessModal = true;
          this.statusHistoryEntryToDelete = null;
          this.statusHistoryDeleteIndex = null;
        },
        error: () => {
          alert('Failed to delete status history entry.');
        }
      });
    };
    if (updateReqs.length > 0) {
      Promise.all(updateReqs)
        .then(doDelete)
        .catch(() => {
          alert('Failed to update adjacent status history entries.');
        });
    } else {
      doDelete();
    }
  }

  closeStatusHistoryDeleteSuccessModal() {
    this.showStatusHistoryDeleteSuccessModal = false;
  }
}