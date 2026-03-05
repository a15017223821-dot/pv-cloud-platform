import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useStore } from '../store/useStore';
import { PROVINCES, LOCATIONS } from '../utils/locations';
import { Project, InstallationType, ProjectStatus, BusinessModel, ElectricityMode } from '../types';

const ProjectNew: React.FC = () => {
  const navigate = useNavigate();
  const { addProject } = useStore();

  const [formData, setFormData] = useState<Partial<Project>>({
    name: '',
    province: '',
    city: '',
    capacity: undefined,
    installationType: '承重式',
    status: '商务',
    businessModel: '业主自投',
    electricityMode: '自发自用余电上网',
    selfUseRatio: 80,
    electricityDiscount: 0.85,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    if (name === 'province') {
        setFormData(prev => ({
            ...prev,
            province: value,
            city: '' // Reset city when province changes
        }));
    } else {
        setFormData((prev) => ({
        ...prev,
        [name]: name === 'capacity' || name === 'selfUseRatio' || name === 'electricityDiscount' 
            ? parseFloat(value) 
            : value,
        }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.province || !formData.capacity) {
      alert('请填写必填项');
      return;
    }

    const newProject: Project = {
      id: crypto.randomUUID(),
      name: formData.name,
      province: formData.province,
      city: formData.city || '',
      capacity: formData.capacity,
      installationType: formData.installationType as InstallationType,
      status: formData.status as ProjectStatus,
      businessModel: formData.businessModel as BusinessModel,
      electricityMode: formData.electricityMode as ElectricityMode,
      selfUseRatio: formData.selfUseRatio || 0,
      electricityDiscount: formData.businessModel === '第三方投资' ? formData.electricityDiscount : undefined,
      images: [],
      files: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    addProject(newProject);
    alert('保存成功！');
    navigate('/');
  };

  return (
    <div className="p-4 bg-gray-50 min-h-screen pb-20">
      <div className="flex items-center mb-6">
        <button onClick={() => navigate(-1)} className="mr-3">
          <ArrowLeft size={24} className="text-gray-600" />
        </button>
        <h1 className="text-xl font-bold text-gray-800">新建项目</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-white p-4 rounded-lg shadow-sm space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">项目名称 <span className="text-red-500">*</span></label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
              placeholder="请输入项目名称"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">所在省份 <span className="text-red-500">*</span></label>
              <select
                name="province"
                value={formData.province}
                onChange={handleChange}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                required
              >
                <option value="">请选择省份</option>
                {PROVINCES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">所在城市</label>
              <select
                name="city"
                value={formData.city}
                onChange={handleChange}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                disabled={!formData.province}
              >
                <option value="">请选择城市</option>
                {formData.province && LOCATIONS[formData.province]?.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">项目容量 (kW) <span className="text-red-500">*</span></label>
            <input
              type="number"
              name="capacity"
              value={formData.capacity || ''}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
              placeholder="0.00"
              step="0.01"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">安装方式</label>
            <select
              name="installationType"
              value={formData.installationType}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
            >
              <option value="承重式">承重式</option>
              <option value="BIPV">BIPV</option>
              <option value="彩钢瓦">彩钢瓦</option>
              <option value="地面集中式">地面集中式</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">当前进度</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
            >
              <option value="商务">商务</option>
              <option value="备案">备案</option>
              <option value="设计">设计</option>
              <option value="采购">采购</option>
              <option value="实施">实施</option>
              <option value="交付">交付</option>
              <option value="运维">运维</option>
            </select>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-sm space-y-4">
          <h3 className="font-semibold text-gray-800 border-b pb-2">商业模式与收益</h3>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">商业模式</label>
            <select
              name="businessModel"
              value={formData.businessModel}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
            >
              <option value="业主自投">业主自投</option>
              <option value="第三方投资">第三方投资</option>
            </select>
          </div>

          {formData.businessModel === '第三方投资' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">电费折扣 (0-1)</label>
              <input
                type="number"
                name="electricityDiscount"
                value={formData.electricityDiscount || ''}
                onChange={handleChange}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                placeholder="0.85"
                step="0.01"
                max="1"
                min="0"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">电价模式</label>
            <select
              name="electricityMode"
              value={formData.electricityMode}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
            >
              <option value="自发自用余电上网">自发自用余电上网</option>
              <option value="自发自用">自发自用</option>
              <option value="全额上网">全额上网</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">自用比例 (%)</label>
            <input
              type="number"
              name="selfUseRatio"
              value={formData.selfUseRatio || ''}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
              placeholder="80"
              min="0"
              max="100"
            />
          </div>
        </div>

        <div className="flex gap-4 pt-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex-1 py-3 border border-gray-300 rounded-lg text-gray-600 bg-white font-medium hover:bg-gray-50"
          >
            取消
          </button>
          <button
            type="submit"
            className="flex-1 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 shadow-md"
          >
            保存
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProjectNew;
