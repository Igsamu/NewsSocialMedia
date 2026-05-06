import { Routes } from "@angular/router";
import { Login } from "./auth/login/login";
import { Register } from "./auth/register/register";
import { RssSelection } from "./auth/rss-selection/rss-selection";
import { Profile } from "./components/profile/profile";
import { Main } from "./pages/main/main";
import { FeedContainerComponent } from "./components/feed-container/feed-container";
import { MyMedia } from "./components/my-media/my-media";
import { RssMainView } from "./components/rss-main-view/rss-main-view";
import { Explore } from "./components/explore/explore";

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'rss-selection', component: RssSelection },
  {
    path: 'main',
    component: Main,
    children: [
      { path: '', component: FeedContainerComponent },
      { path: 'profile', component: Profile },
      { path: 'my-media', component: MyMedia },
      { path: 'explore', component: Explore },
      { path: 'rss-view/:medio', component: RssMainView },
    ]
  },
  { path: '**', redirectTo: 'login' }
];