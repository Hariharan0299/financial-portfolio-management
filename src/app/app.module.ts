import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { InvestmentFormComponent } from './components/investment-form/investment-form.component';
import { PerformanceChartComponent } from './components/performance-chart/performance-chart.component';

import { CurrencyFormatPipe } from './pipes/currency-format.pipe';
import { PercentagePipe } from './pipes/percentage.pipe';
import { NumberOnlyDirective } from './directives/number-only.directive';
import { AuthInterceptor } from './interceptors/auth.interceptor';

// Chart.js imports
import { NgChartsModule } from 'ng2-charts';

@NgModule({
  declarations: [
    AppComponent,
    DashboardComponent,
    InvestmentFormComponent,
    PerformanceChartComponent,
    CurrencyFormatPipe,
    PercentagePipe,
    NumberOnlyDirective
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    ReactiveFormsModule,
    HttpClientModule,
    NgChartsModule  // Add this import
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true
    }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }