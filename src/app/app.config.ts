import { importProvidersFrom } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { appRoutes } from './app.routes';

export const APP_PROVIDERS = [
  provideRouter(appRoutes),
  importProvidersFrom(BrowserModule, HttpClientModule),
];
