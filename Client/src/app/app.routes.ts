import { Routes } from '@angular/router';
import { CvFormComponent } from './cv-form/cv-form'; // Ensure path matches your structure
import { CvListComponent } from './cv-list/cv-list';

export const routes: Routes = [
  { path: '', component: CvFormComponent }, // This sets the form as the first page
  { path: 'list', component: CvListComponent },
  { path: 'edit/:id', component: CvFormComponent },
  
  { path: '**', redirectTo: '' } // Redirects any invalid URLs to the form
];