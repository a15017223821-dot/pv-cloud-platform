export type InstallationType = '承重式' | 'BIPV' | '彩钢瓦' | '地面集中式';
export type ProjectStatus = '商务' | '备案' | '设计' | '采购' | '实施' | '交付' | '运维';
export type BusinessModel = '第三方投资' | '业主自投';
export type ElectricityMode = '自发自用' | '自发自用余电上网';

export interface ProjectImage {
  id: string;
  projectId: string;
  imageUrl: string;
  uploadDate: string;
}

export interface ProjectFile {
  id: string;
  projectId: string;
  fileName: string;
  fileUrl: string; // For demo, this might be a base64 string or a fake URL
  uploadDate: string;
}

export interface ProjectEquipment {
  componentBrand: string;
  componentPower: number;
  inverterBrand: string;
  inverterPower: number;
}

export interface ProjectCostRevenue {
  totalInvestment: number; // 万元
  irr: number; // %
  paybackPeriod: number; // 年
  annualRevenue: number; // 万元
}

export interface Project {
  id: string;
  name: string;
  province: string;
  city: string;
  capacity: number; // kW
  installationType: InstallationType;
  status: ProjectStatus;
  businessModel: BusinessModel;
  electricityDiscount?: number; // 0-1, e.g., 0.85
  electricityMode: ElectricityMode;
  selfUseRatio: number; // 0-100 %
  
  // Details
  images: ProjectImage[];
  files: ProjectFile[];
  equipment?: ProjectEquipment;
  costRevenue?: ProjectCostRevenue;
  
  createdAt: string;
  updatedAt: string;
}

export interface KnowledgeBasePrice {
  id: string;
  brand: string;
  power: number; // W
  pricePerWatt: number; // 元/W
  category: '组件' | '逆变器';
  installationType: InstallationType | '全部'; // Some might be general
}

export interface Policy {
  id: string;
  title: string;
  department: string;
  date: string;
  category: 'national' | 'local' | 'industry';
  summary: string;
  url: string;
}

export interface IndustryNews {
  id: string;
  title: string;
  hot: number;
  date: string;
  url?: string;
}

export interface CostEstimateResult {
  totalCost: number; // 万元
  costPerWatt: number; // 元/W
  capacity: number; // kW
  feasibility: '高' | '中' | '低';
  costBreakdown: {
    name: string;
    amount: number; // 万元
    percentage: number; // %
  }[];
}

export interface RevenueEstimateResult {
  irr: number; // %
  paybackPeriod: number; // 年
  totalRevenue25Years: number; // 万元
  effectiveSunlightHours: number; // h
  annualEmissionReduction: number; // 吨
  annualGeneration: number; // 万kWh
  totalGeneration25Years: number; // 万kWh
  electricityMode: string;
  carbonReduction: number;
  charts: {
    year: number;
    revenue: number;
  }[];
  sensitivity: {
    change: number; // -20, -10, 0, 10, 20
    irr: number;
  }[];
}
