import { Routes } from '@angular/router';
import { HomePageComponent } from './pages/home/home-page.component';
import { AuthPageComponent } from './pages/auth/auth-page.component';
import { SearchPageComponent } from './pages/search/search-page.component';
import { BookingsPageComponent } from './pages/bookings/bookings-page.component';
import { AdminPageComponent } from './pages/admin/admin-page.component';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
	{ path: '', component: HomePageComponent },
	{ path: 'auth', component: AuthPageComponent },
	{ path: 'search', component: SearchPageComponent },
	{ path: 'my-bookings', component: BookingsPageComponent, canActivate: [authGuard] },
	{ path: 'admin', component: AdminPageComponent, canActivate: [adminGuard] },
	{ path: '**', redirectTo: '' }
];
