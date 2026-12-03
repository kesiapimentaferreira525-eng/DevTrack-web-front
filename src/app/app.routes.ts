import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'cards', pathMatch: 'full' },
  {
    path: 'cards',
    loadComponent: () =>
      import('./features/cards/pages/card-dashboard/card-dashboard.component').then((m) => m.CardDashboardComponent),
  },
  { path: '**', redirectTo: 'cards' },
];
