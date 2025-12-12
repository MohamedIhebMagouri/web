import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';

import { EventsComponent } from './pages/events/events.component';
import { TableauDeBordComponent } from './pages/dashboard/dashboaed.component';
import { MembersComponent } from './pages/members/members.component';
import { ProjectsComponent } from './pages/projects/projects.component';
import { MainLayoutComponent } from './pages/main-layout/main-layout.component'; 
import { AddEventModalComponent } from './pages/add_event/add_event.component';
import { DeleteEventModalComponent } from './pages/delete-event/delete-event.component';
import { EditEventModalComponent } from './pages/edit-event/edit-event.component';


export const appRoutes: Routes = [
  { path: '', component: LoginComponent }, // route par défaut
  { path: 'login', component: LoginComponent }, // route explicite
  
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      { path: 'dashboard', component: TableauDeBordComponent },
      {
        path: 'events',
        component: EventsComponent,
        children: [
          { path: 'add', component: AddEventModalComponent, outlet: 'modal' },
          { path: 'delete/:id', component: DeleteEventModalComponent, outlet: 'modal' },
          { path: 'edit/:id', component: EditEventModalComponent, outlet: 'modal' },
        ]
      },
      { path: 'members', component: MembersComponent },
      { path: 'projects', component: ProjectsComponent },
      
      
    ]
  }
];
