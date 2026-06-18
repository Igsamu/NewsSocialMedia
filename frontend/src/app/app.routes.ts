import { Routes } from "@angular/router";
import { Login } from "./pages/login/login/login";
import { Register } from "./pages/login/register/register";
import { RssSelection } from "./pages/login/rss-selection/rss-selection";
import { Profile } from "./components/profile/profile";
import { Main } from "./pages/main/main";
import { FeedContainerComponent } from "./components/feed-container/feed-container";
import { MyMedia } from "./components/my-media/my-media";
import { RssMainView } from "./components/rss-main-view/rss-main-view";
import { Explore } from "./components/explore/explore";
import { AdminLayout } from "./pages/admin/admin-layout/admin-layout";
import { AdminDashboard } from "./pages/admin/admin-dashboard/admin-dashboard";
import { UserManagement } from "./pages/admin/user-management/user-management";
import { RssManagement } from "./pages/admin/rss-management/rss-management";
import { adminAuthGuard } from "./utils/guards/admin-auth-guard";

// Importa los nuevos componentes (ajusta las rutas si las carpetas se llaman distinto)
import { ForgotPassword } from "./components/forgot-password/forgot-password";
import { ResetPassword } from "./components/reset-password/reset-password";
import { Options } from "./components/options/options";
import { LegalTerms } from "./components/legal-terms/legal-terms";

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'forgot-password', component: ForgotPassword },
  { path: 'reset-password', component: ResetPassword },
  { path: 'rss-selection', component: RssSelection },
  { path: 'legal-terms', component: LegalTerms },
  {
    path: 'main',
    component: Main,
    children: [
      { path: '', component: FeedContainerComponent },
      { path: 'profile', component: Profile },
      { path: 'my-media', component: MyMedia },
      { path: 'explore', component: Explore },
      { path: 'rss-view/:medio', component: RssMainView },
      { path: 'options', component: Options },
    ]
  },
  {
    path: 'admin',
    component: AdminLayout,
    canActivate: [adminAuthGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: AdminDashboard },
      { path: 'users', component: UserManagement },
      { path: 'rss', component: RssManagement}
    ]
  },
  { path: '**', redirectTo: 'login' }
];