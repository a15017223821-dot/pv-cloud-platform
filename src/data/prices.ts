import { KnowledgeBasePrice } from '../types';

export const COMPONENT_PRICES: KnowledgeBasePrice[] = [
  { id: '1', brand: '隆基', power: 540, pricePerWatt: 1.80, category: '组件', installationType: '全部' },
  { id: '2', brand: '隆基', power: 550, pricePerWatt: 1.82, category: '组件', installationType: '全部' },
  { id: '3', brand: '晶科', power: 545, pricePerWatt: 1.78, category: '组件', installationType: '全部' },
  { id: '4', brand: '晶科', power: 555, pricePerWatt: 1.85, category: '组件', installationType: '全部' },
  { id: '5', brand: '天合', power: 540, pricePerWatt: 1.79, category: '组件', installationType: '全部' },
  { id: '6', brand: '天合', power: 600, pricePerWatt: 1.90, category: '组件', installationType: '全部' },
];

export const INVERTER_PRICES: KnowledgeBasePrice[] = [
  { id: '101', brand: '华为', power: 50, pricePerWatt: 0.35, category: '逆变器', installationType: '全部' },
  { id: '102', brand: '华为', power: 100, pricePerWatt: 0.32, category: '逆变器', installationType: '全部' },
  { id: '103', brand: '阳光电源', power: 50, pricePerWatt: 0.33, category: '逆变器', installationType: '全部' },
  { id: '104', brand: '阳光电源', power: 110, pricePerWatt: 0.30, category: '逆变器', installationType: '全部' },
  { id: '105', brand: '锦浪', power: 50, pricePerWatt: 0.28, category: '逆变器', installationType: '全部' },
  { id: '106', brand: '固德威', power: 50, pricePerWatt: 0.29, category: '逆变器', installationType: '全部' },
];

export const ALL_PRICES = [...COMPONENT_PRICES, ...INVERTER_PRICES];
