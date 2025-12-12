import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { LogoComponent } from '../../components/logo/logo.component';
import { TitleComponent } from '../../components/title/title.component';
import { Router } from '@angular/router';
import { MembersService } from '../members/members.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    LogoComponent,
    TitleComponent,
    CommonModule,
    FormsModule
  ],
  templateUrl: './login.component.html',
})
export class LoginComponent implements OnInit {
  constructor(private router: Router) {}
  email: string = '';
  password: string = '';
  message: string = '';

  ngOnInit() {
    // Si utilisateur est déjà authentifié, rediriger vers dashboard
    const user = localStorage.getItem('user');
    if (user) {
      this.router.navigate(['/dashboard']);
    }
  }

  authenticate() {
    if (this.email === 'admin@gmail.com' && this.password === 'admin') {
      this.message = 'Authentification réussie !';
      
      const user = {
        id: 1,
        email: 'admin@gmail.com',
        name: 'Admin',
        role: 'ADMIN'
      };
      localStorage.setItem('user', JSON.stringify(user));
      setTimeout(() => {
        this.router.navigate(['/dashboard']);
      }, 1000);
    } else {
      this.message = 'Email ou mot de passe incorrect.';
    }
  }
}

