import { Injectable } from '@angular/core';
import { Observable, of, BehaviorSubject } from 'rxjs';

export interface Member {
  id: number;
  name: string;
  mail: string;
  phone: string;
  gender?: string;
  studyField?: string;
  university?: string;
  birthDate?: string;
  role: string;
  points?: number;
  contributor?: boolean;
}

@Injectable({ providedIn: 'root' })
export class MembersService {
  private storageKey = 'members_data';
  private nextId = 1;

  // Données fixes initiales avec les nouveaux rôles
  private fixedMembers: Member[] = [
    {
      id: 1,
      name: 'Ahmed Ben Ali',
      mail: 'ahmed.benali@example.com',
      phone: '+216 92 123 456',
      gender: 'Male',
      studyField: 'Computer Science',
      university: 'University of Tunis',
      birthDate: '1998-05-15',
      role: 'President',
      points: 0
    },
    {
      id: 2,
      name: 'Fatima Khaled',
      mail: 'fatima.khaled@example.com',
      phone: '93234567',
      gender: 'Female',
      studyField: 'Information Technology',
      university: 'INSAT',
      birthDate: '1999-08-22',
      role: 'Treasurer',
      points: 0
    },
    {
      id: 3,
      name: 'Mohamed Jemli',
      mail: 'mohamed.jemli@example.com',
      phone: '91345678',
      gender: 'Male',
      studyField: 'Software Engineering',
      university: 'Esprit',
      birthDate: '1997-12-10',
      role: 'Secretary',
      points: 0
    },
    {
      id: 4,
      name: 'Leila Mansour',
      mail: 'leila.mansour@example.com',
      phone: '94456789',
      gender: 'Female',
      studyField: 'Business Administration',
      university: 'University of Sfax',
      birthDate: '2000-03-30',
      role: 'Juridic Manager',
      points: 0
    },
    {
      id: 5,
      name: 'Karim Bouraoui',
      mail: 'karim.bouraoui@example.com',
      phone: '95567890',
      gender: 'Male',
      studyField: 'Cybersecurity',
      university: 'Polytechnic School',
      birthDate: '1999-07-14',
      role: 'Search Manager',
      points: 0
    }
  ];

  constructor() {
    this.initializeData();
    // initialize reactive subject with current members
    this.membersSubject = new BehaviorSubject<Member[]>(this.getAllMembers());
  }

  // Reactive subject to emit members updates
  private membersSubject!: BehaviorSubject<Member[]>;

  private initializeData() {
    const stored = localStorage.getItem(this.storageKey);
    if (!stored) {
      localStorage.setItem(this.storageKey, JSON.stringify(this.fixedMembers));
      this.nextId = Math.max(...this.fixedMembers.map(m => m.id)) + 1;
    } else {
      const members = JSON.parse(stored);
      this.nextId = Math.max(...members.map((m: Member) => m.id)) + 1;
    }
  }

  private getAllMembers(): Member[] {
    const stored = localStorage.getItem(this.storageKey);
    return stored ? JSON.parse(stored) : this.fixedMembers;
  }

  private saveMembers(members: Member[]) {
    localStorage.setItem(this.storageKey, JSON.stringify(members));
  }

  getMemberContribution(memberId: number, year: number): Observable<any> {
    return of(false);
  }

  updateMember(member: Member): Observable<Member> {
    const members = this.getAllMembers();
    const index = members.findIndex(m => m.id === member.id);
    if (index !== -1) {
      members[index] = member;
      this.saveMembers(members);
      // emit updated list
      this.membersSubject.next(members);
    }
    return of(member);
  }

  getMembers(): Observable<Member[]> {
    // return observable stream of members
    return this.membersSubject.asObservable();
  }

  // Reload members from localStorage and emit via subject
  reloadMembersFromStorage() {
    const members = this.getAllMembers();
    this.membersSubject.next(members);
  }

  deleteMember(id: number): Observable<any> {
    let members = this.getAllMembers();
    members = members.filter(m => m.id !== id);
    this.saveMembers(members);
    this.membersSubject.next(members);
    return of({ success: true });
  }

  addMember(member: Member): Observable<Member> {
    const members = this.getAllMembers();
    const newMember = { ...member, id: this.nextId++ };
    members.push(newMember);
    this.saveMembers(members);
    this.membersSubject.next(members);
    return of(newMember);
  }
}
