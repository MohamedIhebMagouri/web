import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { provideRouter } from '@angular/router';
import { appRoutes } from './app.routes';
import { provideHttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms'; // ← Ajoutez ceci


export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(appRoutes),
        importProvidersFrom(FormsModule), // ← Ajoutez ceci

    provideHttpClient()
  ]
};

