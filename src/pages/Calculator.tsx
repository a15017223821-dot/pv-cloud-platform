import React, { useState, useEffect } from 'react';
import clsx from 'clsx';
import { AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { calculateCost, calculateRevenue } from '../utils/calculator';
import { COMPONENT_PRICES, INVERTER_PRICES } from '../data/prices';
import { ELECTRICITY_PRICES, SUNLIGHT_HOURS } from '../data/calculator';
import { PROVINCES, LOCATIONS } from '../utils/locations';
import { CostEstimateResult, RevenueEstimateResult, InstallationType, ElectricityMode } from '../types';

// Default costs per watt based on installation type
const DEFAULT_COSTS: Record<InstallationType, {
    bracket: number;
    cable: number;
    grid: number;
    labor: number;
    design: number;
    operation: number;
}> = {
  '承重式': { bracket: 0.5, cable: 0.3, grid: 0.4, labor: 0.6, design: 0.1, operation: 0.05 },
  'BIPV': { bracket: 1.2, cable: 0.4, grid: 0.5, labor: 0.8, design: 0.15, operation: 0.08 },
  '彩钢瓦': { bracket: 0.4, cable: 0.25, grid: 0.35, labor: 0.5, design: 0.08, operation: 0.04 },
  '地面集中式': { bracket: 0.8, cable: 0.5, grid: 0.6, labor: 0.7, design: 0.12, operation: 0.06 }
};

const Calculator: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'cost' | 'revenue'>('cost');

  // --- Cost Estimation State ---
  const [costParams, setCostParams] = useState({
    capacity: 100,
    province: '浙江省',
    city: '',
    installationType: '承重式' as InstallationType,
    
    // Component
    componentBrand: '',
    componentSpecId: '', // ID from prices.ts
    componentPrice: 0,
    
    // Inverter
    inverterBrand: '',
    inverterSpecId: '',
    inverterPrice: 0,
    
    // Other Costs
    otherCosts: {
      bracket: 0.5,
      cable: 0.3,
      grid: 0.4,
      labor: 0.6,
      design: 0.1,
      operation: 0.05
    }
  });
  const [costResult, setCostResult] = useState<CostEstimateResult | null>(null);

  // --- Revenue Calculation State ---
  const [revenueParams, setRevenueParams] = useState({
    province: '浙江省',
    city: '',
    capacity: 100,
    electricityMode: '自发自用余电上网' as ElectricityMode,
    totalInvestment: 35, 
    selfUseRatio: 80,
    electricityDiscount: 0.85,
    customElectricityPrice: 0.80,
    customMarketPrice: 0.41,
    businessModel: '业主自投',
    sunlightHours: 1100
  });
  const [revenueResult, setRevenueResult] = useState<RevenueEstimateResult | null>(null);

  // --- Cost Logic ---

  // Auto-fill defaults when installation type changes
  useEffect(() => {
    const defaults = DEFAULT_COSTS[costParams.installationType];
    setCostParams(prev => ({
      ...prev,
      otherCosts: { ...defaults }
    }));
  }, [costParams.installationType]);

  // Derived lists for dropdowns
  const componentBrands = Array.from(new Set(COMPONENT_PRICES.map(p => p.brand)));
  const inverterBrands = Array.from(new Set(INVERTER_PRICES.map(p => p.brand)));

  const availableComponents = COMPONENT_PRICES.filter(p => p.brand === costParams.componentBrand);
  const availableInverters = INVERTER_PRICES.filter(p => p.brand === costParams.inverterBrand);

  const handleComponentSpecChange = (id: string) => {
    const item = COMPONENT_PRICES.find(p => p.id === id);
    setCostParams(prev => ({
      ...prev,
      componentSpecId: id,
      componentPrice: item ? item.pricePerWatt : 0
    }));
  };

  const handleInverterSpecChange = (id: string) => {
    const item = INVERTER_PRICES.find(p => p.id === id);
    setCostParams(prev => ({
      ...prev,
      inverterSpecId: id,
      inverterPrice: item ? item.pricePerWatt : 0
    }));
  };

  const handleCostCalculate = () => {
    if (!costParams.capacity) {
        alert("请输入项目容量");
        return;
    }
    const result = calculateCost({
      capacity: costParams.capacity,
      installationType: costParams.installationType,
      componentPrice: costParams.componentPrice,
      inverterPrice: costParams.inverterPrice,
      otherCosts: costParams.otherCosts
    });
    setCostResult(result);
  };

  // --- Revenue Logic ---

  useEffect(() => {
    const prices = ELECTRICITY_PRICES[revenueParams.province] || ELECTRICITY_PRICES['default'];
    const hours = SUNLIGHT_HOURS[revenueParams.province] || SUNLIGHT_HOURS['default'];
    setRevenueParams(prev => ({
      ...prev,
      customElectricityPrice: prices.average,
      customMarketPrice: prices.market,
      sunlightHours: hours
    }));
  }, [revenueParams.province]);

  const handleRevenueCalculate = () => {
    if (!revenueParams.capacity || !revenueParams.totalInvestment) {
        alert("请填写容量和总投资");
        return;
    }
    const result = calculateRevenue({
      province: revenueParams.province,
      capacity: revenueParams.capacity,
      electricityMode: revenueParams.electricityMode,
      totalInvestment: revenueParams.totalInvestment,
      selfUseRatio: revenueParams.selfUseRatio,
      electricityDiscount: revenueParams.businessModel === '第三方投资' ? revenueParams.electricityDiscount : undefined,
      customElectricityPrice: revenueParams.customElectricityPrice,
      customMarketPrice: revenueParams.customMarketPrice,
      sunlightHours: revenueParams.sunlightHours
    });
    setRevenueResult(result);
  };

  return (
    <div className="p-4 space-y-4 pb-20">
      <h1 className="text-xl font-bold text-gray-800">测算工具</h1>

      {/* Tabs */}
      <div className="flex rounded-lg bg-gray-100 p-1">
        <button
          onClick={() => setActiveTab('cost')}
          className={clsx(
            'flex-1 py-2 text-sm font-medium rounded-md transition-all',
            activeTab === 'cost' ? 'bg-white shadow text-green-700' : 'text-gray-500 hover:text-gray-700'
          )}
        >
          成本估算
        </button>
        <button
          onClick={() => setActiveTab('revenue')}
          className={clsx(
            'flex-1 py-2 text-sm font-medium rounded-md transition-all',
            activeTab === 'revenue' ? 'bg-white shadow text-green-700' : 'text-gray-500 hover:text-gray-700'
          )}
        >
          收益测算
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
        {activeTab === 'cost' ? (
          <div className="space-y-4 animate-in fade-in duration-300">
            <h2 className="text-lg font-semibold border-b pb-2 text-gray-800">基础参数</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">所在省份</label>
                <select
                    value={costParams.province}
                    onChange={(e) => setCostParams({...costParams, province: e.target.value, city: ''})}
                    className="w-full p-2 border border-gray-300 rounded-md"
                >
                    {PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">所在城市</label>
                <select
                    value={costParams.city}
                    onChange={(e) => setCostParams({...costParams, city: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-md"
                    disabled={!costParams.province}
                >
                    <option value="">请选择城市</option>
                    {costParams.province && LOCATIONS[costParams.province]?.map(c => (
                        <option key={c} value={c}>{c}</option>
                    ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">项目容量 (kW)</label>
                <input
                  type="number"
                  value={costParams.capacity}
                  onChange={(e) => setCostParams({...costParams, capacity: parseFloat(e.target.value)})}
                  className="w-full p-2 border border-gray-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">安装方式</label>
                <select
                  value={costParams.installationType}
                  onChange={(e) => setCostParams({...costParams, installationType: e.target.value as InstallationType})}
                  className="w-full p-2 border border-gray-300 rounded-md"
                >
                  <option value="承重式">承重式</option>
                  <option value="BIPV">BIPV</option>
                  <option value="彩钢瓦">彩钢瓦</option>
                  <option value="地面集中式">地面集中式</option>
                </select>
              </div>
            </div>

            <h2 className="text-lg font-semibold border-b pb-2 text-gray-800 pt-2">主设备选型</h2>
            
            {/* Component Selection */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">组件品牌</label>
                <select
                  value={costParams.componentBrand}
                  onChange={(e) => setCostParams({...costParams, componentBrand: e.target.value, componentSpecId: '', componentPrice: 0})}
                  className="w-full p-2 border border-gray-300 rounded-md"
                >
                  <option value="">请选择品牌</option>
                  {componentBrands.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">组件规格</label>
                <select
                  value={costParams.componentSpecId}
                  onChange={(e) => handleComponentSpecChange(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-md"
                  disabled={!costParams.componentBrand}
                >
                  <option value="">请选择规格</option>
                  {availableComponents.map(p => (
                    <option key={p.id} value={p.id}>{p.power}W</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">组件单价 (元/W)</label>
                <input
                  type="number"
                  step="0.01"
                  value={costParams.componentPrice}
                  onChange={(e) => setCostParams({...costParams, componentPrice: parseFloat(e.target.value)})}
                  className="w-full p-2 border border-gray-300 rounded-md bg-gray-50"
                />
              </div>
            </div>

            {/* Inverter Selection */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">逆变器品牌</label>
                <select
                  value={costParams.inverterBrand}
                  onChange={(e) => setCostParams({...costParams, inverterBrand: e.target.value, inverterSpecId: '', inverterPrice: 0})}
                  className="w-full p-2 border border-gray-300 rounded-md"
                >
                  <option value="">请选择品牌</option>
                  {inverterBrands.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">逆变器规格</label>
                <select
                  value={costParams.inverterSpecId}
                  onChange={(e) => handleInverterSpecChange(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-md"
                  disabled={!costParams.inverterBrand}
                >
                  <option value="">请选择规格</option>
                  {availableInverters.map(p => (
                    <option key={p.id} value={p.id}>{p.power}kW</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">逆变器单价 (元/W)</label>
                <input
                  type="number"
                  step="0.01"
                  value={costParams.inverterPrice}
                  onChange={(e) => setCostParams({...costParams, inverterPrice: parseFloat(e.target.value)})}
                  className="w-full p-2 border border-gray-300 rounded-md bg-gray-50"
                />
              </div>
            </div>

            <h2 className="text-lg font-semibold border-b pb-2 text-gray-800 pt-2">其他成本 (元/W)</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                {[
                    { key: 'bracket', label: '支架' },
                    { key: 'cable', label: '电缆' },
                    { key: 'grid', label: '并网箱/设备' },
                    { key: 'labor', label: '施工劳务' },
                    { key: 'design', label: '设计费' },
                    { key: 'operation', label: '运营费' },
                ].map(({ key, label }) => (
                    <div key={key}>
                        <label className="block text-gray-500 mb-1">{label}</label>
                        <input
                            type="number"
                            step="0.01"
                            value={costParams.otherCosts[key as keyof typeof costParams.otherCosts]}
                            onChange={(e) => setCostParams({
                                ...costParams,
                                otherCosts: { ...costParams.otherCosts, [key]: parseFloat(e.target.value) }
                            })}
                            className="w-full p-2 border border-gray-300 rounded-md"
                        />
                    </div>
                ))}
            </div>

            <button
              onClick={handleCostCalculate}
              className="w-full py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 shadow-md mt-6"
            >
              开始估算
            </button>

            {costResult && (
              <div className="mt-6 bg-gray-50 p-4 rounded-lg border border-gray-200 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <h3 className="text-lg font-bold text-gray-800 mb-3">估算结果</h3>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="bg-white p-3 rounded shadow-sm">
                    <span className="text-gray-500 text-xs block">总投资</span>
                    <span className="text-xl font-bold text-green-600">{costResult.totalCost.toFixed(2)} <span className="text-sm">万元</span></span>
                  </div>
                  <div className="bg-white p-3 rounded shadow-sm">
                    <span className="text-gray-500 text-xs block">单瓦成本</span>
                    <span className="text-xl font-bold text-blue-600">{costResult.costPerWatt.toFixed(2)} <span className="text-sm">元/W</span></span>
                  </div>
                </div>
                
                <div className="mb-2">
                  <span className="text-sm font-medium text-gray-700">可行性评估: </span>
                  <span className={clsx(
                    "font-bold",
                    costResult.feasibility === '高' ? 'text-green-600' : 
                    costResult.feasibility === '中' ? 'text-yellow-600' : 'text-red-600'
                  )}>{costResult.feasibility}</span>
                </div>

                <div className="space-y-2">
                  <h4 className="text-sm font-semibold text-gray-700">成本构成</h4>
                  {costResult.costBreakdown.map((item, index) => (
                    <div key={index} className="flex items-center text-xs">
                      <span className="w-16 text-gray-500">{item.name}</span>
                      <div className="flex-1 h-2 bg-gray-200 rounded-full mx-2 overflow-hidden">
                        <div 
                          className="h-full bg-green-500 rounded-full" 
                          style={{ width: `${item.percentage}%` }}
                        ></div>
                      </div>
                      <span className="w-16 text-right text-gray-700">{item.amount.toFixed(2)}万</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4 animate-in fade-in duration-300">
            <h2 className="text-lg font-semibold border-b pb-2 text-gray-800">收益测算参数</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">省份</label>
                <select
                  value={revenueParams.province}
                  onChange={(e) => setRevenueParams({...revenueParams, province: e.target.value, city: ''})}
                  className="w-full p-2 border border-gray-300 rounded-md"
                >
                  {PROVINCES.map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">城市</label>
                <select
                    value={revenueParams.city}
                    onChange={(e) => setRevenueParams({...revenueParams, city: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-md"
                    disabled={!revenueParams.province}
                >
                    <option value="">请选择城市</option>
                    {revenueParams.province && LOCATIONS[revenueParams.province]?.map(c => (
                        <option key={c} value={c}>{c}</option>
                    ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">项目容量 (kW)</label>
                <input
                  type="number"
                  value={revenueParams.capacity}
                  onChange={(e) => setRevenueParams({...revenueParams, capacity: parseFloat(e.target.value)})}
                  className="w-full p-2 border border-gray-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">总投资 (万元)</label>
                <input
                  type="number"
                  value={revenueParams.totalInvestment}
                  onChange={(e) => setRevenueParams({...revenueParams, totalInvestment: parseFloat(e.target.value)})}
                  className="w-full p-2 border border-gray-300 rounded-md"
                />
              </div>
            </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">商业模式</label>
                    <select
                    value={revenueParams.businessModel}
                    onChange={(e) => setRevenueParams({...revenueParams, businessModel: e.target.value})}
                    className="w-full p-2 border border-gray-300 rounded-md"
                    >
                    <option value="业主自投">业主自投</option>
                    <option value="第三方投资">第三方投资</option>
                    </select>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">电价模式</label>
                    <select
                    value={revenueParams.electricityMode}
                    onChange={(e) => setRevenueParams({...revenueParams, electricityMode: e.target.value as ElectricityMode})}
                    className="w-full p-2 border border-gray-300 rounded-md"
                    >
                    <option value="自发自用余电上网">自发自用余电上网</option>
                    <option value="自发自用">自发自用</option>
                    <option value="全额上网">全额上网</option>
                    </select>
                </div>
             </div>
            
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">工商业电价 (元/kWh)</label>
                <input
                  type="number"
                  step="0.01"
                  value={revenueParams.customElectricityPrice}
                  onChange={(e) => setRevenueParams({...revenueParams, customElectricityPrice: parseFloat(e.target.value)})}
                  className="w-full p-2 border border-gray-300 rounded-md bg-gray-50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">市场化交易电价 (元/kWh)</label>
                <input
                  type="number"
                  step="0.01"
                  value={revenueParams.customMarketPrice}
                  onChange={(e) => setRevenueParams({...revenueParams, customMarketPrice: parseFloat(e.target.value)})}
                  className="w-full p-2 border border-gray-300 rounded-md bg-gray-50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">年利用小时数 (h)</label>
                <input
                  type="number"
                  value={revenueParams.sunlightHours}
                  onChange={(e) => setRevenueParams({...revenueParams, sunlightHours: parseFloat(e.target.value)})}
                  className="w-full p-2 border border-gray-300 rounded-md bg-gray-50"
                />
              </div>
            </div>

            {revenueParams.businessModel === '第三方投资' && (
               <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">电费折扣 (0-1)</label>
                <input
                  type="number"
                  step="0.01"
                  max="1"
                  value={revenueParams.electricityDiscount}
                  onChange={(e) => setRevenueParams({...revenueParams, electricityDiscount: parseFloat(e.target.value)})}
                  className="w-full p-2 border border-gray-300 rounded-md"
                />
              </div>
            )}

            <button
              onClick={handleRevenueCalculate}
              className="w-full py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 shadow-md mt-4"
            >
              开始测算
            </button>

            {revenueResult && (
              <div className="mt-6 bg-gray-50 p-4 rounded-lg border border-gray-200 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <h3 className="text-lg font-bold text-gray-800 mb-3">测算结果</h3>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="bg-white p-3 rounded shadow-sm text-center">
                    <span className="text-gray-500 text-xs block">全投资IRR</span>
                    <span className="text-xl font-bold text-green-600">{revenueResult.irr}%</span>
                  </div>
                  <div className="bg-white p-3 rounded shadow-sm text-center">
                    <span className="text-gray-500 text-xs block">静态回收期</span>
                    <span className="text-xl font-bold text-blue-600">{revenueResult.paybackPeriod} <span className="text-sm">年</span></span>
                  </div>
                  <div className="bg-white p-3 rounded shadow-sm text-center">
                    <span className="text-gray-500 text-xs block">25年总收益</span>
                    <span className="text-lg font-bold text-orange-600">{revenueResult.totalRevenue25Years} <span className="text-xs">万元</span></span>
                  </div>
                  <div className="bg-white p-3 rounded shadow-sm text-center">
                    <span className="text-gray-500 text-xs block">年均发电量</span>
                    <span className="text-lg font-bold text-purple-600">{revenueResult.annualGeneration} <span className="text-xs">万度</span></span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                    <div className="h-64 bg-white p-2 rounded shadow-sm">
                        <h4 className="text-xs text-gray-500 mb-2 text-center">25年收益趋势预测</h4>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={revenueResult.charts}>
                                <defs>
                                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#82ca9d" stopOpacity={0.8}/>
                                        <stop offset="95%" stopColor="#82ca9d" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="year" fontSize={10} tickLine={false} axisLine={false} />
                                <YAxis fontSize={10} tickLine={false} axisLine={false} />
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                                <Tooltip />
                                <Area type="monotone" dataKey="revenue" stroke="#82ca9d" fillOpacity={1} fill="url(#colorRevenue)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="h-64 bg-white p-2 rounded shadow-sm">
                        <h4 className="text-xs text-gray-500 mb-2 text-center">收益敏感性分析 (电价波动对IRR影响)</h4>
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={revenueResult.sensitivity}>
                                <XAxis 
                                    dataKey="change" 
                                    fontSize={10} 
                                    tickFormatter={(val) => `${val > 0 ? '+' : ''}${val}%`}
                                />
                                <YAxis fontSize={10} unit="%" />
                                <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                                <Tooltip formatter={(value: number) => [`${value}%`, 'IRR']} labelFormatter={(label) => `电价变动: ${label}%`} />
                                <ReferenceLine x={0} stroke="#666" strokeDasharray="3 3" />
                                <Line type="monotone" dataKey="irr" stroke="#f59e0b" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                            </LineChart>
                        </ResponsiveContainer>
                        <p className="text-[10px] text-gray-400 text-center mt-1">展示电价上涨/下跌幅度对项目内部收益率的影响</p>
                    </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Calculator;
