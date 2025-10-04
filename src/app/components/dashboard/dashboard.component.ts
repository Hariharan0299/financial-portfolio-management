import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { PortfolioSummary, PerformanceData } from '../../models/portfolio.models';
import { PortfolioService } from '../../services/portfolio.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  portfolioSummary$: Observable<PortfolioSummary>;
  performanceData$: Observable<PerformanceData[]>;

  constructor(private portfolioService: PortfolioService) {
    this.portfolioSummary$ = this.portfolioService.getPortfolioSummary();
    this.performanceData$ = this.portfolioService.getPerformanceData();
  }

  ngOnInit(): void {}

  getProfitLossClass(profitLoss: number): string {
    return profitLoss >= 0 ? 'profit' : 'loss';
  }
}