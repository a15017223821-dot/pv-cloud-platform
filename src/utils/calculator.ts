import { CostEstimateResult, RevenueEstimateResult, InstallationType, ElectricityMode } from '../types';
import { ELECTRICITY_PRICES, SUNLIGHT_HOURS, COST_DEFAULTS } from '../data/calculator';

interface CostParams {
  capacity: number;
  installationType: InstallationType;
  componentPrice: number; // 元/W
  inverterPrice: number; // 元/W
  otherCosts?: {
    bracket?: number;
    cable?: number;
    grid?: number;
    labor?: number;
    design?: number;
    operation?: number;
  };
}

export const calculateCost = (params: CostParams): CostEstimateResult => {
  const { capacity, installationType, componentPrice, inverterPrice, otherCosts } = params;
  const defaults = COST_DEFAULTS[installationType] || COST_DEFAULTS['default'];

  const bracket = otherCosts?.bracket ?? defaults.bracket;
  const cable = otherCosts?.cable ?? defaults.cable;
  const grid = otherCosts?.grid ?? defaults.grid;
  const labor = otherCosts?.labor ?? defaults.labor;
  const design = otherCosts?.design ?? defaults.design;
  const operation = otherCosts?.operation ?? defaults.operation;

  const costPerWatt = componentPrice + inverterPrice + bracket + cable + grid + labor + design;
  const totalCost = (costPerWatt * capacity * 1000) / 10000; // Convert to 万元

  const feasibility = costPerWatt < 3.5 ? '高' : costPerWatt < 4.5 ? '中' : '低';

  return {
    totalCost,
    costPerWatt,
    capacity,
    feasibility,
    costBreakdown: [
      { name: '组件', amount: (componentPrice * capacity * 1000) / 10000, percentage: (componentPrice / costPerWatt) * 100 },
      { name: '逆变器', amount: (inverterPrice * capacity * 1000) / 10000, percentage: (inverterPrice / costPerWatt) * 100 },
      { name: '支架', amount: (bracket * capacity * 1000) / 10000, percentage: (bracket / costPerWatt) * 100 },
      { name: '电缆', amount: (cable * capacity * 1000) / 10000, percentage: (cable / costPerWatt) * 100 },
      { name: '并网设备', amount: (grid * capacity * 1000) / 10000, percentage: (grid / costPerWatt) * 100 },
      { name: '施工劳务', amount: (labor * capacity * 1000) / 10000, percentage: (labor / costPerWatt) * 100 },
      { name: '设计费', amount: (design * capacity * 1000) / 10000, percentage: (design / costPerWatt) * 100 },
    ]
  };
};

interface RevenueParams {
  province: string;
  capacity: number;
  electricityMode: ElectricityMode;
  totalInvestment: number; // 万元
  selfUseRatio: number; // %
  electricityDiscount?: number; // 0-1
  customElectricityPrice?: number;
  customMarketPrice?: number;
  sunlightHours?: number; // Add this
}

export const calculateRevenue = (params: RevenueParams): RevenueEstimateResult => {
  const { province, capacity, electricityMode, totalInvestment, selfUseRatio, electricityDiscount } = params;
  
  const sunlightHours = params.sunlightHours || SUNLIGHT_HOURS[province] || SUNLIGHT_HOURS['default'];
  const prices = ELECTRICITY_PRICES[province] || ELECTRICITY_PRICES['default'];
  
  const averagePrice = params.customElectricityPrice ?? prices.average;
  const marketPrice = params.customMarketPrice ?? prices.market;

  // Annual Generation (kWh) = Capacity (kW) * Sunlight Hours (h) * Efficiency (0.8)
  const annualGenerationKWh = capacity * sunlightHours * 0.8;
  const annualGenerationWanKWh = annualGenerationKWh / 10000;

  // Annual Revenue
  let annualRevenue = 0;
  if (electricityMode === '自发自用') {
    // 100% Self Use (limited by generation, assuming all consumed)
    // If discount applies (Third Party), revenue is based on discounted price paid by user?
    // Wait, revenue for whom?
    // If "Third Party Investment", the revenue is for the Investor.
    // If "Owner Investment", revenue is saved electricity cost.
    
    // Assuming calculation is for the Investor (or Owner if Owner Investment)
    // But usually "Revenue" for Owner Investment = Saved Cost + Subsidy (if any) + Grid Sales
    
    // Let's assume standard logic:
    // Value of electricity = Price * Generation
    // If Owner Investment: Revenue = Generation * SelfUseRatio * GridPrice + Generation * (1-SelfUseRatio) * MarketPrice
    // Wait, Self Use saves "Average Commercial Price". Excess sells at "Market Price".
    
    const selfUseAmount = annualGenerationKWh * (selfUseRatio / 100);
    const gridAmount = annualGenerationKWh * ((100 - selfUseRatio) / 100);
    
    // Revenue = Saved Cost + Sold Income
    annualRevenue = (selfUseAmount * averagePrice + gridAmount * marketPrice) / 10000; // 万元
    
    // If discount provided (Third Party), the "Revenue" for investor is:
    // SelfUseAmount * AveragePrice * Discount + GridAmount * MarketPrice
    if (electricityDiscount !== undefined) {
        annualRevenue = (selfUseAmount * averagePrice * electricityDiscount + gridAmount * marketPrice) / 10000;
    }

  } else {
    // Self Use + Excess to Grid (Same logic as above effectively)
    const selfUseAmount = annualGenerationKWh * (selfUseRatio / 100);
    const gridAmount = annualGenerationKWh * ((100 - selfUseRatio) / 100);
    
    annualRevenue = (selfUseAmount * averagePrice + gridAmount * marketPrice) / 10000;
     if (electricityDiscount !== undefined) {
        annualRevenue = (selfUseAmount * averagePrice * electricityDiscount + gridAmount * marketPrice) / 10000;
    }
  }

  // Simple Payback Period
  const paybackPeriod = annualRevenue > 0 ? totalInvestment / annualRevenue : 0;
  
  // Simple IRR (very simplified)
  // Approximate IRR based on 25 years annuity
  // This is a complex calculation, simplified here:
  // ROI = (AnnualRevenue - O&M) / TotalInvestment
  // O&M assumed 1% of investment
  const operationCost = totalInvestment * 0.01;
  const netAnnualRevenue = annualRevenue - operationCost;
  const irr = totalInvestment > 0 ? (netAnnualRevenue / totalInvestment) * 100 : 0; 

  const totalRevenue25Years = annualRevenue * 25;
  const annualEmissionReduction = annualGenerationKWh * 0.997 / 1000; // 0.997 kg CO2 per kWh

  // Generate Chart Data (Linear degradation 0.5% per year)
  const charts = [];
  for (let i = 1; i <= 25; i++) {
    const degradation = 1 - (i - 1) * 0.005;
    charts.push({
      year: i,
      revenue: parseFloat((annualRevenue * degradation).toFixed(2))
    });
  }

  // --- Sensitivity Analysis (Impact of Electricity Price on IRR) ---
  const sensitivity = [];
  const priceChanges = [-20, -10, 0, 10, 20]; // Percentage change

  for (const change of priceChanges) {
    const factor = 1 + change / 100;
    // Adjust prices
    const adjustedAveragePrice = averagePrice * factor;
    const adjustedMarketPrice = marketPrice * factor;

    let adjustedAnnualRevenue = 0;
    if (electricityMode === '自发自用') {
      const selfUseAmount = annualGenerationKWh * (selfUseRatio / 100);
      const gridAmount = annualGenerationKWh * ((100 - selfUseRatio) / 100);
      
      adjustedAnnualRevenue = (selfUseAmount * adjustedAveragePrice + gridAmount * adjustedMarketPrice) / 10000;
      if (electricityDiscount !== undefined) {
         adjustedAnnualRevenue = (selfUseAmount * adjustedAveragePrice * electricityDiscount + gridAmount * adjustedMarketPrice) / 10000;
      }
    } else {
      const selfUseAmount = annualGenerationKWh * (selfUseRatio / 100);
      const gridAmount = annualGenerationKWh * ((100 - selfUseRatio) / 100);
      
      adjustedAnnualRevenue = (selfUseAmount * adjustedAveragePrice + gridAmount * adjustedMarketPrice) / 10000;
      if (electricityDiscount !== undefined) {
         adjustedAnnualRevenue = (selfUseAmount * adjustedAveragePrice * electricityDiscount + gridAmount * adjustedMarketPrice) / 10000;
      }
    }

    // Calculate IRR for this scenario
    const adjustedNetRevenue = adjustedAnnualRevenue - operationCost;
    const adjustedIrr = totalInvestment > 0 ? (adjustedNetRevenue / totalInvestment) * 100 : 0;
    
    sensitivity.push({
      change: change,
      irr: parseFloat(adjustedIrr.toFixed(2))
    });
  }

  return {
    irr: parseFloat(irr.toFixed(2)),
    paybackPeriod: parseFloat(paybackPeriod.toFixed(1)),
    totalRevenue25Years: parseFloat(totalRevenue25Years.toFixed(2)),
    annualGeneration: parseFloat(annualGenerationWanKWh.toFixed(2)),
    electricityMode: electricityMode,
    carbonReduction: parseFloat(annualEmissionReduction.toFixed(2)),
    effectiveSunlightHours: sunlightHours,
    annualEmissionReduction: parseFloat(annualEmissionReduction.toFixed(2)),
    totalGeneration25Years: parseFloat((annualGenerationWanKWh * 25).toFixed(2)),
    charts,
    sensitivity // Add this
  };
};
