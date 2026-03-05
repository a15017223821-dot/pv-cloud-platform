## 1. 架构设计

```mermaid
graph TD
  A[用户浏览器] --> B[React前端应用]
  B --> C[本地计算引擎]
  B --> D[Chart.js图表库]
  
  subgraph "前端层"
    B
    C
    D
  end
```

## 2. 技术描述

- 前端：React@18 + Vite + Chart.js
- 初始化工具：vite-init
- 样式：TailwindCSS + 自定义CSS
- 图表：Chart.js@4
- 导出：html2canvas + jspdf
- 后端：无（纯前端应用）

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 测算主页，参数输入和结果展示 |
| /details | 结果详情页，详细收益分析报告 |

## 4. 核心算法实现

### 4.1 光伏发电量计算
```javascript
// 日发电量 = 系统容量 × 日照小时数 × 系统效率
const dailyGeneration = capacity * sunshineHours * systemEfficiency;

// 年发电量 = 日发电量 × 365 × 衰减系数
const yearlyGeneration = dailyGeneration * 365 * degradationFactor;
```

### 4.2 收益计算
```javascript
// 年收益 = 年发电量 × 上网电价
const yearlyRevenue = yearlyGeneration * feedInTariff;

// 投资回收期 = 安装成本 ÷ 年收益
const paybackPeriod = installationCost / yearlyRevenue;
```

### 4.3 25年长期收益分析
```javascript
// 考虑组件衰减，每年发电量递减0.7%
const calculateLongTermReturns = (yearlyGeneration, yearlyRevenue) => {
  const results = [];
  let currentGeneration = yearlyGeneration;
  let currentRevenue = yearlyRevenue;
  
  for (let year = 1; year <= 25; year++) {
    results.push({
      year,
      generation: currentGeneration,
      revenue: currentRevenue,
      cumulative: results.reduce((sum, r) => sum + r.revenue, 0) + currentRevenue
    });
    
    currentGeneration *= 0.993; // 年衰减0.7%
    currentRevenue = currentGeneration * feedInTariff;
  }
  
  return results;
};
```

## 5. 组件架构

### 5.1 主要组件结构
```
src/
├── components/
│   ├── InputForm.jsx          # 参数输入表单
│   ├── ResultCard.jsx         # 结果展示卡片
│   ├── GenerationChart.jsx    # 发电量图表
│   ├── RevenueChart.jsx       # 收益图表
│   └── DetailReport.jsx       # 详细报告
├── utils/
│   ├── calculations.js        # 计算函数
│   ├── constants.js           # 常量和配置
│   └── formatters.js          # 数据格式化
├── hooks/
│   └── useCalculation.js      # 计算逻辑Hook
└── App.jsx
```

### 5.2 状态管理
使用React的useState和useEffect管理状态，无需外部状态管理库：
- 输入参数状态
- 计算结果状态
- 图表数据状态
- UI显示状态

## 6. 性能优化

### 6.1 计算优化
- 使用useMemo缓存复杂计算结果
- 防抖处理输入参数变化，避免频繁计算
- Web Worker处理大量数据计算（可选）

### 6.2 渲染优化
- React.memo防止不必要的组件重渲染
- 虚拟滚动处理长列表数据
- 图片懒加载和压缩

## 7. 部署方案

### 7.1 静态部署
- 构建输出：npm run build
- 部署平台：GitHub Pages / Vercel / Netlify
- 自定义域名：支持绑定个人域名

### 7.2 PWA支持（可选）
- 添加Service Worker实现离线使用
- Web App Manifest添加到主屏幕
- 本地缓存计算历史记录