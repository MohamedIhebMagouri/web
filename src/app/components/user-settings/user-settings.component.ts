import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-user-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="flex items-center justify-center">
      <button (click)="openSettingsModal()" class="hover:scale-105 transition-transform cursor-pointer">
        <span>⚙️ Paramètres</span>
        </button>
    </div>

    @if (showSettingsModal) {
      <div class="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-[99999]"
           (click)="closeSettingsModal()">
        <div class="bg-white p-0 rounded-2xl shadow-2xl flex flex-col items-center animate-fadeIn min-w-[450px] max-w-[95vw]"
             (click)="$event.stopPropagation()">
          
          <div class="w-full flex items-center justify-between px-8 pt-6 pb-2 border-b border-gray-100 bg-gradient-to-r from-[#f5f5fa] to-[#e0d4fc] rounded-t-2xl">
            <div class="flex items-center gap-2">
              <span class="text-xl font-bold text-[#7501FF]">⚙️ Paramètres</span>
            </div>
            <button (click)="closeSettingsModal()" class="text-gray-400 hover:text-gray-700 text-2xl font-bold">&times;</button>
          </div>

          <div class="w-full px-8 pt-6 pb-6">
            @if (settingsLoading) {
              <div class="text-center text-gray-500">Chargement...</div>
            } @else if (settingsError) {
              <div class="text-center text-red-600 mb-4">{{ settingsError }}</div>
            } @else {
              <form (ngSubmit)="saveSettings()" #settingsForm="ngForm">
                
                <div class="mb-4">
                  <label class="block text-sm font-semibold text-gray-700 mb-2">Nom complet</label>
                  <input type="text" 
                         [(ngModel)]="userSettings.fullName" 
                         name="fullName"
                         class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#7501FF]"
                         required />
                </div>

                <div class="mb-4">
                  <label class="block text-sm font-semibold text-gray-700 mb-2">Email</label>
                  <input type="email" 
                         [(ngModel)]="userSettings.email" 
                         name="email"
                         class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#7501FF]"
                         required />
                </div>

                

                <div class="mb-6">
                  <label class="block text-sm font-semibold text-gray-700 mb-2">Changer le mot de passe</label>
                  <input type="password" 
                         [(ngModel)]="userSettings.newPassword" 
                         name="newPassword"
                         placeholder="Laisser vide pour ne pas modifier"
                         class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#7501FF]" />
                </div>

                <div class="flex space-x-4">
                  <button type="submit"
                          class="flex-1 bg-[#7501FF] text-white py-2 rounded-lg font-bold hover:bg-[#6200dd] transition">
                    Enregistrer
                  </button>
                  <button type="button"
                          (click)="closeSettingsModal()"
                          class="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg font-bold hover:bg-gray-300 transition">
                    Annuler
                  </button>
                </div>

                @if (successMessage) {
                  <div class="mt-4 p-3 bg-green-100 text-green-700 rounded-lg text-center">
                    {{ successMessage }}
                  </div>
                }
              </form>
            }
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    @keyframes fadeIn {
      from { opacity: 0; transform: scale(0.95); }
      to { opacity: 1; transform: scale(1); }
    }
    .animate-fadeIn { animation: fadeIn 0.25s; }
  `]
})
export class UserSettingsComponent implements OnInit {
  showSettingsModal = false;
  settingsLoading = false;
  settingsError: string | null = null;
  successMessage: string | null = null;

  userSettings = {
    fullName: '',
    email: '',
    phone: '',
    newPassword: ''
  };

  constructor(private router: Router) {}

  ngOnInit() {
    this.loadUserSettings();
  }

  loadUserSettings() {
    this.settingsLoading = true;
    // TODO: Appeler votre service pour charger les paramètres utilisateur
    // this.userService.getUserSettings().subscribe({...})
    setTimeout(() => {
      this.userSettings = {
        fullName: localStorage.getItem('userName') || '',
        email: localStorage.getItem('userEmail') || '',
        phone: '',
        newPassword: ''
      };
      this.settingsLoading = false;
    }, 500);
  }

  openSettingsModal() {
    this.showSettingsModal = true;
    this.loadUserSettings();
  }

  closeSettingsModal() {
    this.showSettingsModal = false;
    this.successMessage = null;
    this.settingsError = null;
  }

  saveSettings() {
    this.settingsLoading = true;
    // TODO: Appeler votre service pour mettre à jour les paramètres
    // this.userService.updateUserSettings(this.userSettings).subscribe({...})
    setTimeout(() => {
      this.successMessage = 'Paramètres mises à jour avec succès !';
      localStorage.setItem('userName', this.userSettings.fullName);
      localStorage.setItem('userEmail', this.userSettings.email);
      this.settingsLoading = false;
      setTimeout(() => this.closeSettingsModal(), 1500);
    }, 800);
  }
}