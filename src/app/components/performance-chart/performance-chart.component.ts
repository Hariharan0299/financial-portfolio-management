import { Component, Input, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { ChartConfiguration, ChartType } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { PerformanceData } from '../../models/portfolio.models';

@Component({
  selector: 'app-performance-chart',
  templateUrl: './performance-chart.component.html',
  styleUrls: ['./performance-chart.component.css']
})
export class PerformanceChartComponent implements OnChanges {
  @Input() data: PerformanceData[] = [];
  @ViewChild(BaseChartDirective) chart?: BaseChartDirective;

  public lineChartType: ChartType = 'line';
  
  // Initialize with empty data to avoid null issues
  public lineChartData: ChartConfiguration['data'] = {
    datasets: [
      {
        data: [],
        label: 'Your Portfolio',
        backgroundColor: 'rgba(52, 152, 219, 0.1)',
        borderColor: 'rgba(52, 152, 219, 1)',
        pointBackgroundColor: 'rgba(52, 152, 219, 1)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgba(52, 152, 219, 1)',
        fill: 'origin',
        tension: 0.4
      },
      {
        data: [],
        label: 'Benchmark',
        backgroundColor: 'rgba(231, 76, 60, 0.1)',
        borderColor: 'rgba(231, 76, 60, 1)',
        pointBackgroundColor: 'rgba(231, 76, 60, 1)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgba(231, 76, 60, 1)',
        fill: 'origin',
        tension: 0.4
      }
    ],
    labels: []
  };

  public lineChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top',
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        callbacks: {
          label: (context) => {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== null) {
              label += new Intl.NumberFormat('en-IN', {
                style: 'currency',
                currency: 'INR'
              }).format(context.parsed.y);
            }
            return label;
          }
        }
      }
    },
    scales: {
      x: {
        display: true,
        title: {
          display: true,
          text: 'Date'
        },
        ticks: {
          maxTicksLimit: 8
        }
      },
      y: {
        display: true,
        title: {
          display: true,
          text: 'Portfolio Value (₹)'
        },
        ticks: {
          callback: (value) => {
            return new Intl.NumberFormat('en-IN', {
              style: 'currency',
              currency: 'INR',
              minimumFractionDigits: 0
            }).format(value as number);
          }
        }
      }
    },
    interaction: {
      mode: 'nearest',
      axis: 'x',
      intersect: false
    },
    elements: {
      line: {
        tension: 0.4
      },
      point: {
        radius: 3,
        hoverRadius: 6
      }
    }
  };

  chartStats = {
    portfolioReturn: 0,
    benchmarkReturn: 0,
    outperformance: 0,
    maxDrawdown: 0,
    volatility: 0
  };

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data'] && this.data && this.data.length > 0) {
      this.updateChartData();
      this.calculateStats();
    } else if (changes['data'] && (!this.data || this.data.length === 0)) {
      // Reset chart data if no data
      this.lineChartData.datasets[0].data = [];
      this.lineChartData.datasets[1].data = [];
      this.lineChartData.labels = [];
      this.chartStats = {
        portfolioReturn: 0,
        benchmarkReturn: 0,
        outperformance: 0,
        maxDrawdown: 0,
        volatility: 0
      };
      if (this.chart) {
        this.chart.update();
      }
    }
  }

  private updateChartData(): void {
    const labels = this.data.map(d => this.formatDate(d.date));
    const portfolioData = this.data.map(d => d.value);
    const benchmarkData = this.data.map(d => d.benchmark);

    this.lineChartData = {
      labels: labels,
      datasets: [
        {
          data: portfolioData,
          label: 'Your Portfolio',
          backgroundColor: 'rgba(52, 152, 219, 0.1)',
          borderColor: 'rgba(52, 152, 219, 1)',
          pointBackgroundColor: 'rgba(52, 152, 219, 1)',
          pointBorderColor: '#fff',
          pointHoverBackgroundColor: '#fff',
          pointHoverBorderColor: 'rgba(52, 152, 219, 1)',
          fill: 'origin',
          tension: 0.4
        },
        {
          data: benchmarkData,
          label: 'Benchmark',
          backgroundColor: 'rgba(231, 76, 60, 0.1)',
          borderColor: 'rgba(231, 76, 60, 1)',
          pointBackgroundColor: 'rgba(231, 76, 60, 1)',
          pointBorderColor: '#fff',
          pointHoverBackgroundColor: '#fff',
          pointHoverBorderColor: 'rgba(231, 76, 60, 1)',
          fill: 'origin',
          tension: 0.4
        }
      ]
    };

    // Update chart if it exists
    if (this.chart) {
      this.chart.update();
    }
  }

  private calculateStats(): void {
    if (!this.data || this.data.length < 2) return;

    const portfolioValues = this.data.map(d => d.value);
    const benchmarkValues = this.data.map(d => d.benchmark);

    // Calculate returns
    const firstPortfolio = portfolioValues[0];
    const lastPortfolio = portfolioValues[portfolioValues.length - 1];
    const firstBenchmark = benchmarkValues[0];
    const lastBenchmark = benchmarkValues[benchmarkValues.length - 1];

    this.chartStats.portfolioReturn = ((lastPortfolio - firstPortfolio) / firstPortfolio) * 100;
    this.chartStats.benchmarkReturn = ((lastBenchmark - firstBenchmark) / firstBenchmark) * 100;
    this.chartStats.outperformance = this.chartStats.portfolioReturn - this.chartStats.benchmarkReturn;

    // Calculate max drawdown
    this.chartStats.maxDrawdown = this.calculateMaxDrawdown(portfolioValues);
    
    // Calculate volatility (standard deviation of returns)
    this.chartStats.volatility = this.calculateVolatility(portfolioValues);
  }

  private calculateMaxDrawdown(values: number[]): number {
    let maxDrawdown = 0;
    let peak = values[0];

    for (let i = 1; i < values.length; i++) {
      if (values[i] > peak) {
        peak = values[i];
      }
      const drawdown = (peak - values[i]) / peak;
      if (drawdown > maxDrawdown) {
        maxDrawdown = drawdown;
      }
    }

    return maxDrawdown * 100; // Convert to percentage
  }

  private calculateVolatility(values: number[]): number {
    const returns = [];
    for (let i = 1; i < values.length; i++) {
      const dailyReturn = (values[i] - values[i - 1]) / values[i - 1];
      returns.push(dailyReturn);
    }

    const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
    const squareDiffs = returns.map(value => {
      const diff = value - mean;
      return diff * diff;
    });
    const variance = squareDiffs.reduce((a, b) => a + b, 0) / squareDiffs.length;
    
    return Math.sqrt(variance) * 100; // Annualized volatility (simplified)
  }

  private formatDate(date: Date): string {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric'
    }).format(date);
  }
}