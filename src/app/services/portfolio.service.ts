import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { delay, map } from 'rxjs/operators';
import { Investment, PortfolioSummary, AssetType, PerformanceData } from '../models/portfolio.models';

@Injectable({
  providedIn: 'root'
})
export class PortfolioService {
  private investmentsSubject = new BehaviorSubject<Investment[]>(this.getMockInvestments());
  public investments$ = this.investmentsSubject.asObservable();

  constructor() {}

  addInvestment(investment: Omit<Investment, 'id'>): Observable<Investment> {
    const newInvestment: Investment = {
      ...investment,
      id: this.generateId()
    };
    
    const currentInvestments = this.investmentsSubject.value;
    const updatedInvestments = [...currentInvestments, newInvestment];
    this.investmentsSubject.next(updatedInvestments);
    
    return of(newInvestment).pipe(delay(500));
  }

  getPortfolioSummary(): Observable<PortfolioSummary> {
    return this.investments$.pipe(
      map(investments => this.calculateSummary(investments))
    );
  }

getPerformanceData(): Observable<PerformanceData[]> {
  // Ensure we always return an array, never null
  return of(this.generatePerformanceData()).pipe(delay(300));
}
  private calculateSummary(investments: Investment[]): PortfolioSummary {
    const totalInvestment = investments.reduce((sum, inv) => 
      sum + (inv.quantity * inv.purchasePrice), 0);
    
    const currentValue = investments.reduce((sum, inv) => 
      sum + (inv.quantity * (inv.currentPrice || inv.purchasePrice * 1.1)), 0);
    
    const profitLoss = currentValue - totalInvestment;
    const profitLossPercentage = (profitLoss / totalInvestment) * 100;

    const assetAllocation = this.calculateAssetAllocation(investments, currentValue);

    return {
      totalInvestment,
      currentValue,
      profitLoss,
      profitLossPercentage,
      assetAllocation
    };
  }

  private calculateAssetAllocation(investments: Investment[], totalValue: number): any[] {
    const allocationMap = new Map<AssetType, number>();
    
    investments.forEach(inv => {
      const value = inv.quantity * (inv.currentPrice || inv.purchasePrice * 1.1);
      allocationMap.set(
        inv.assetType, 
        (allocationMap.get(inv.assetType) || 0) + value
      );
    });

    return Array.from(allocationMap.entries()).map(([type, value]) => ({
      type,
      value,
      percentage: (value / totalValue) * 100
    }));
  }

  private generatePerformanceData(): PerformanceData[] {
    const data: PerformanceData[] = [];
    const baseDate = new Date();
    let baseValue = 10000;

    for (let i = 30; i >= 0; i--) {
      const date = new Date(baseDate);
      date.setDate(date.getDate() - i);
      
      const randomChange = (Math.random() - 0.5) * 200;
      baseValue += randomChange;
      
      data.push({
        date,
        value: baseValue,
        benchmark: baseValue * (0.95 + Math.random() * 0.1)
      });
    }

    return data;
  }

  private getMockInvestments(): Investment[] {
    return [
      {
        id: '1',
        assetType: AssetType.STOCK,
        assetName: 'Apple Inc.',
        symbol: 'AAPL',
        quantity: 10,
        purchasePrice: 150,
        currentPrice: 175,
        purchaseDate: new Date('2023-01-15')
      },
      {
        id: '2',
        assetType: AssetType.STOCK,
        assetName: 'Microsoft Corporation',
        symbol: 'MSFT',
        quantity: 5,
        purchasePrice: 280,
        currentPrice: 330,
        purchaseDate: new Date('2023-02-20')
      },
      {
        id: '3',
        assetType: AssetType.CRYPTO,
        assetName: 'Bitcoin',
        symbol: 'BTC',
        quantity: 0.1,
        purchasePrice: 45000,
        currentPrice: 52000,
        purchaseDate: new Date('2023-03-10')
      }
    ];
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
}