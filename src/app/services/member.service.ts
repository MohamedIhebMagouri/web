import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { MembersService } from '../pages/members/members.service';

@Injectable({ providedIn: 'root' })
export class MemberService {
  private pointHistoryKey = 'member_point_history';
  private statusHistoryKey = 'member_status_history';

  constructor(private membersService: MembersService) {}

  getStatusHistory(memberId: number): Observable<any[]> {
    const history = JSON.parse(localStorage.getItem(this.statusHistoryKey) || '[]');
    return of(history.filter((h: any) => h.memberId === memberId));
  }

  deletePointHistory(id: number): Observable<any> {
    const history = JSON.parse(localStorage.getItem(this.pointHistoryKey) || '[]');
    const filtered = history.filter((h: any) => h.id !== id);
    localStorage.setItem(this.pointHistoryKey, JSON.stringify(filtered));
    return of({ success: true });
  }

  getPointHistory(memberId: number): Observable<any[]> {
    const history = JSON.parse(localStorage.getItem(this.pointHistoryKey) || '[]');
    return of(history.filter((h: any) => h.memberId === memberId));
  }

  attributePoints(memberId: number, reason: string, points: number): Observable<any> {
    const history = JSON.parse(localStorage.getItem(this.pointHistoryKey) || '[]');
    const newEntry = {
      id: Date.now(),
      memberId,
      reason,
      pointChange: points,
      date: new Date().toISOString()
    };
    history.push(newEntry);
    localStorage.setItem(this.pointHistoryKey, JSON.stringify(history));
    // Also update the member's stored 'points' in members_data so dashboard reflects change
    try {
      const stored = localStorage.getItem('members_data');
      if (stored) {
        const members = JSON.parse(stored);
        const idx = members.findIndex((m: any) => m.id === memberId);
        if (idx !== -1) {
          members[idx].points = (members[idx].points || 0) + points;
          localStorage.setItem('members_data', JSON.stringify(members));
          console.log('member.service: updated members_data for memberId', memberId, 'newPoints', members[idx].points);
          // notify MembersService to reload and emit updated list
          this.membersService.reloadMembersFromStorage();
          console.log('member.service: called reloadMembersFromStorage()');
        }
      }
    } catch (e) {
      console.error('Failed to update members_data after attributePoints', e);
    }
    return of({ success: true, entry: newEntry });
  }

  getLatestStatus(memberId: number): Observable<any> {
    return of({ status: 'actif', date: new Date().toISOString() });
  }

  getMemberDetails(memberId: number): Observable<any> {
    // Retourner des détails locaux
    const history = JSON.parse(localStorage.getItem(this.pointHistoryKey) || '[]');
    const memberPoints = history
      .filter((h: any) => h.memberId === memberId)
      .reduce((sum: number, h: any) => sum + h.pointChange, 0);
    
    return of({
      member: { id: memberId },
      totalPoints: memberPoints,
      latestStatus: 'actif',
      latestContribution: false
    });
  }

  updateMemberStatus(memberId: number, newStatus: string): Observable<any> {
    const history = JSON.parse(localStorage.getItem(this.statusHistoryKey) || '[]');
    const newEntry = {
      id: Date.now(),
      memberId,
      status: newStatus,
      startDate: new Date().toISOString(),
      endDate: null
    };
    history.push(newEntry);
    localStorage.setItem(this.statusHistoryKey, JSON.stringify(history));
    return of({ success: true });
  }

  getMemberContribution(memberId: number, year: number): Observable<{ isCotisant: boolean } | null> {
    // Retourner false par défaut
    return of({ isCotisant: false });
  }

  updateMember(member: any): Observable<any> {
    // Pas besoin de mettre à jour au backend, juste retourner success
    return of({ success: true });
  }
  
  updateContribution(memberId: number, year: number, isCotisant: boolean): Observable<any> {
    return of({ success: true });
  }

  createContribution(memberId: number, year: number, isCotisant: boolean): Observable<any> {
    return of({ success: true });
  }

  updateStatusHistoryEntry(entryId: number, patch: any): Observable<any> {
    const history = JSON.parse(localStorage.getItem(this.statusHistoryKey) || '[]');
    const entry = history.find((h: any) => h.id === entryId);
    if (entry) {
      Object.assign(entry, patch);
      localStorage.setItem(this.statusHistoryKey, JSON.stringify(history));
    }
    return of({ success: true });
  }

  deleteStatusHistoryEntry(entryId: number): Observable<any> {
    const history = JSON.parse(localStorage.getItem(this.statusHistoryKey) || '[]');
    const filtered = history.filter((h: any) => h.id !== entryId);
    localStorage.setItem(this.statusHistoryKey, JSON.stringify(filtered));
    return of({ success: true });
  }
}
