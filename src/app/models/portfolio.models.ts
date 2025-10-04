export interface Investment {
  id: string;
  assetType: AssetType;
  assetName: string;
  quantity: number;
  purchasePrice: number;
  currentPrice?: number;
  purchaseDate: Date;
  symbol?: string;
}

export enum AssetType {
  STOCK = 'STOCK',
  BOND = 'BOND',
  CRYPTO = 'CRYPTO',
  REAL_ESTATE = 'REAL_ESTATE',
  MUTUAL_FUND = 'MUTUAL_FUND'
}

export interface PortfolioSummary {
  totalInvestment: number;
  currentValue: number;
  profitLoss: number;
  profitLossPercentage: number;
  assetAllocation: AssetAllocation[];
}

export interface AssetAllocation {
  type: AssetType;
  percentage: number;
  value: number;
}

export interface PerformanceData {
  date: Date;
  value: number;
  benchmark: number;
}