import { Component } from '@angular/core';

@Component({
  selector: 'app-logo',
  standalone: true,
  templateUrl: './logo.component.html',  // Lien vers le HTML externe
  styleUrls: ['./logo.component.css']   // Lien vers le CSS (optionnel)
})
export class LogoComponent {
  logoPath: string = 'assets/logo2.png';  // Exemple : chemin dynamique
}