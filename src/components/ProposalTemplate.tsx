import React, { forwardRef } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { RevenueEstimateResult } from '../types';

interface ProposalTemplateProps {
  data: RevenueEstimateResult;
  province: string;
  city: string;
  capacity: number;
  totalInvestment: number;
  layoutImage?: string; // Base64 image from LayoutDesigner
}

const ProposalTemplate = forwardRef<HTMLDivElement, ProposalTemplateProps>(({ 
  data, province, city, capacity, totalInvestment, layoutImage 
}, ref) => {
  const today = new Date().toLocaleDateString();

  return (
    <div ref={ref} className="bg-white p-8 w-[794px] min-h-[1123px] mx-auto shadow-lg text-gray-800" style={{ position: 'absolute', left: '-9999px', top: 0 }}>
      {/* Header */}
      <div className="border-b-4 border-green-600 pb-4 mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">分布式光伏项目建议书</h1>
          <p className="text-gray-500 mt-2">为您量身定制的绿色能源解决方案</p>
        </div>
        <div className="text-right text-sm text-gray-500">
          <p>生成日期: {today}</p>
          <p>光伏测算云平台</p>
        </div>
      </div>

      {/* Project Overview */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-green-700 mb-4 border-l-4 border-green-700 pl-3">1. 项目概况</h2>
        <div className="grid grid-cols-2 gap-6 bg-gray-50 p-6 rounded-lg">
          <div>
            <span className="block text-sm text-gray-500">项目地点</span>
            <span className="text-lg font-medium">{province} {city}</span>
          </div>
          <div>
            <span className="block text-sm text-gray-500">装机容量</span>
            <span className="text-lg font-medium">{capacity} kW</span>
          </div>
          <div>
            <span className="block text-sm text-gray-500">总投资估算</span>
            <span className="text-lg font-medium text-orange-600">{totalInvestment} 万元</span>
          </div>
          <div>
            <span className="block text-sm text-gray-500">并网模式</span>
            <span className="text-lg font-medium">{data.electricityMode}</span>
          </div>
        </div>
      </div>

      {/* Layout Design (Optional) */}
      {layoutImage && (
        <div className="mb-8">
          <h2 className="text-xl font-bold text-green-700 mb-4 border-l-4 border-green-700 pl-3">2. 排布设计方案</h2>
          <div className="border rounded-lg p-2 flex justify-center bg-gray-50">
            <img src={layoutImage} alt="Layout Design" className="max-w-full h-auto max-h-[300px]" />
          </div>
        </div>
      )}

      {/* Economic Analysis */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-green-700 mb-4 border-l-4 border-green-700 pl-3">3. 收益分析</h2>
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-green-50 p-4 rounded text-center">
            <span className="block text-sm text-gray-600">全投资内部收益率 (IRR)</span>
            <span className="text-2xl font-bold text-green-700">{data.irr}%</span>
          </div>
          <div className="bg-blue-50 p-4 rounded text-center">
            <span className="block text-sm text-gray-600">静态投资回收期</span>
            <span className="text-2xl font-bold text-blue-700">{data.paybackPeriod} 年</span>
          </div>
          <div className="bg-orange-50 p-4 rounded text-center">
            <span className="block text-sm text-gray-600">25年总收益</span>
            <span className="text-2xl font-bold text-orange-700">{data.totalRevenue25Years} 万元</span>
          </div>
          <div className="bg-purple-50 p-4 rounded text-center">
            <span className="block text-sm text-gray-600">首年发电量</span>
            <span className="text-2xl font-bold text-purple-700">{data.annualGeneration} 万度</span>
          </div>
        </div>
        
        {/* Chart Snapshot Placeholder - In real PDF generation, we capture the DOM, so this chart will be rendered */}
        <div className="h-[250px] w-full border rounded p-4">
           <h4 className="text-sm font-medium text-gray-500 mb-2 text-center">25年累计收益趋势预测</h4>
           <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.charts}>
                    <defs>
                        <linearGradient id="colorRevenuePDF" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#16a34a" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#16a34a" stopOpacity={0}/>
                        </linearGradient>
                    </defs>
                    <XAxis dataKey="year" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis fontSize={10} tickLine={false} axisLine={false} />
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                    <Area type="monotone" dataKey="revenue" stroke="#16a34a" fillOpacity={1} fill="url(#colorRevenuePDF)" />
                </AreaChart>
            </ResponsiveContainer>
        </div>
      </div>

      {/* Environmental Impact */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-green-700 mb-4 border-l-4 border-green-700 pl-3">4. 环保效益 (年均)</h2>
        <div className="flex justify-around items-center bg-gray-50 p-6 rounded-lg">
           <div className="text-center">
             <span className="text-3xl mb-2 block">🌲</span>
             <span className="block text-sm text-gray-500">减少二氧化碳排放</span>
             <span className="text-lg font-bold text-gray-800">{data.carbonReduction} 吨</span>
           </div>
           <div className="text-center">
             <span className="text-3xl mb-2 block">xB7</span>
             <span className="block text-sm text-gray-500">节约标准煤</span>
             <span className="text-lg font-bold text-gray-800">{(data.annualGeneration * 10000 * 0.328 / 1000).toFixed(2)} 吨</span>
           </div>
           <div className="text-center">
             <span className="text-3xl mb-2 block">💡</span>
             <span className="block text-sm text-gray-500">等效植树造林</span>
             <span className="text-lg font-bold text-gray-800">{(data.carbonReduction * 5.5).toFixed(0)} 棵</span>
           </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-12 text-center text-xs text-gray-400 border-t pt-4">
        <p>本报告仅供参考，具体收益以实际并网数据为准。</p>
        <p>© 2024 光伏测算云平台</p>
      </div>
    </div>
  );
});

ProposalTemplate.displayName = 'ProposalTemplate';

export default ProposalTemplate;
