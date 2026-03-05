## 1. Architecture design

```mermaid
graph TD
  A[User Browser] --> B[React Frontend Application]
  B --> C[LocalStorage]
  B --> D[Knowledge Base Data]
  
  subgraph "Frontend Layer"
    B
  end
  
  subgraph "Data Layer"
    C
    D
  end
```

## 2. Technology Description
- Frontend: React@18 + tailwindcss@3 + vite
- Initialization Tool: vite-init
- Backend: None (纯前端应用)
- Data Storage: LocalStorage
- Chart Library: Recharts
- UI Components: HeadlessUI + 自定义组件

## 3. Route definitions

| Route | Purpose |
|-------|---------|
| / | 项目看板首页，显示项目列表 |
| /project/new | 新建项目页面，填写项目基本信息 |
| /project/:id | 项目详情页面，查看和编辑项目详细信息 |
| /calculator/cost | 成本估算工具，输入参数进行成本计算 |
| /calculator/revenue | 收益测算工具，输入参数进行收益分析 |
| /knowledge/price | 知识库-采购价格，查看组件逆变器价格信息 |
| /knowledge/policy | 知识库-政策文件，查看地方政策文件 |
| /news | 行业资讯页面，显示热点资讯榜单 |

## 4. API definitions
本应用为纯前端应用，无后端API接口。数据通过LocalStorage进行本地存储。

## 5. Server architecture diagram
无服务器架构，纯客户端应用。

## 6. Data model

### 6.1 Data model definition

```mermaid
erDiagram
  PROJECT ||--o{ PROJECT_IMAGE : contains
  PROJECT ||--o{ PROJECT_FILE : contains
  PROJECT ||--o{ PROJECT_EQUIPMENT : has
  PROJECT ||--o{ PROJECT_COST : has
  
  PROJECT {
    string id PK
    string name
    string province
    string city
    number capacity
    string installation_type
    string status
    string business_model
    number electricity_discount
    string electricity_mode
    number self_use_ratio
    string created_at
    string updated_at
  }
  
  PROJECT_IMAGE {
    string id PK
    string project_id FK
    string image_url
    string upload_date
  }
  
  PROJECT_FILE {
    string id PK
    string project_id FK
    string file_name
    string file_url
    string upload_date
  }
  
  PROJECT_EQUIPMENT {
    string id PK
    string project_id FK
    string component_brand
    number component_power
    string inverter_brand
    number inverter_power
  }
  
  PROJECT_COST {
    string id PK
    string project_id FK
    number total_investment
    number irr
    number payback_period
    number annual_revenue
  }
```

### 6.2 LocalStorage Data Structure

项目数据存储格式：
```typescript
interface Project {
  id: string;
  name: string;
  province: string;
  city: string;
  capacity: number; // kW
  installation_type: '承重式' | 'BIPV' | '彩钢瓦' | '地面集中式';
  status: '商务' | '备案' | '设计' | '采购' | '实施' | '交付' | '运维';
  business_model: '第三方投资' | '业主自投';
  electricity_discount?: number; // 第三方投资时有效
  electricity_mode: '自发自用' | '自发自用余电上网';
  self_use_ratio: number; // 百分比
  images: ProjectImage[];
  files: ProjectFile[];
  equipment?: ProjectEquipment;
  cost?: ProjectCost;
  created_at: string;
  updated_at: string;
}

interface KnowledgeBasePrice {
  brand: string;
  power: number;
  price_per_watt: number;
  category: '组件' | '逆变器';
  installation_type: string;
}

interface CostEstimateDefaults {
  installation_type: string;
  bracket_cost: number; // 元/W
  cable_cost: number;
  grid_equipment_cost: number;
  labor_cost: number;
  design_fee: number;
  operation_cost: number;
}
```

### 6.3 默认成本数据
```javascript
// 不同安装形式的默认成本参数（元/W）
const COST_DEFAULTS = {
  '承重式': {
    bracket_cost: 0.5,
    cable_cost: 0.3,
    grid_equipment_cost: 0.4,
    labor_cost: 0.6,
    design_fee: 0.1,
    operation_cost: 0.05
  },
  'BIPV': {
    bracket_cost: 1.2,
    cable_cost: 0.4,
    grid_equipment_cost: 0.5,
    labor_cost: 0.8,
    design_fee: 0.15,
    operation_cost: 0.08
  },
  '彩钢瓦': {
    bracket_cost: 0.4,
    cable_cost: 0.25,
    grid_equipment_cost: 0.35,
    labor_cost: 0.5,
    design_fee: 0.08,
    operation_cost: 0.04
  },
  '地面集中式': {
    bracket_cost: 0.8,
    cable_cost: 0.5,
    grid_equipment_cost: 0.6,
    labor_cost: 0.7,
    design_fee: 0.12,
    operation_cost: 0.06
  }
};
```

### 6.4 电价数据
```javascript
// 各省市工商业平均电价和市场化交易电价（元/kWh）
const ELECTRICITY_PRICES = {
  '北京市': { average: 0.8, market: 0.4 },
  '上海市': { average: 0.85, market: 0.45 },
  '广东省': { average: 0.75, market: 0.38 },
  '江苏省': { average: 0.78, market: 0.42 },
  '浙江省': { average: 0.82, market: 0.44 }
  // 其他省市数据...
};
```

### 6.5 知识库初始数据
```javascript
// 组件和逆变器价格数据
const KNOWLEDGE_BASE_PRICES = [
  { brand: '隆基', power: 540, price_per_watt: 1.8, category: '组件', installation_type: '承重式' },
  { brand: '晶科', power: 550, price_per_watt: 1.75, category: '组件', installation_type: '承重式' },
  { brand: '华为', power: 100, price_per_watt: 0.35, category: '逆变器', installation_type: '承重式' },
  { brand: '阳光', power: 110, price_per_watt: 0.32, category: '逆变器', installation_type: '承重式' }
  // 更多品牌和功率数据...
];

// 政策文件链接
const POLICY_FILES = [
  { name: '国家能源局关于光伏发电政策', url: 'https://example.com/policy1.pdf' },
  { name: '某省光伏补贴政策', url: 'https://example.com/policy2.pdf' }
];

// 行业资讯
const INDUSTRY_NEWS = [
  { title: '2024年光伏行业发展趋势分析', hot: 9856 },
  { title: '新型组件技术突破效率记录', hot: 8234 },
  { title: '光伏储能一体化解决方案', hot: 7654 }
];
```