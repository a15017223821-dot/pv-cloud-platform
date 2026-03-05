import React, { useState, useEffect, useMemo } from 'react';
import { Search, FileText, DollarSign, Edit, Check, Plus, Filter, X } from 'lucide-react';
import clsx from 'clsx';
import { POLICIES } from '../data/policies';
import { ALL_PRICES } from '../data/prices';
import { useStore } from '../store/useStore';
import { KnowledgeBasePrice, InstallationType } from '../types';
import toast from 'react-hot-toast';

const KnowledgeBase: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'price' | 'policy'>('price');
  const [searchTerm, setSearchTerm] = useState('');
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [tempPrice, setTempPrice] = useState<string>('');
  
  // Filter States
  const [filterBrand, setFilterBrand] = useState('');
  const [filterCategory, setFilterCategory] = useState<'组件' | '逆变器' | ''>('');

  // Add Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newItem, setNewItem] = useState<Omit<KnowledgeBasePrice, 'id'>>({
      brand: '',
      power: 0,
      pricePerWatt: 0,
      category: '组件',
      installationType: '全部'
  });

  const { updatePrice, fetchPrices, customPrices, addPrice } = useStore();
  
  // Calculate merged prices within the component to ensure reactivity
  const allPrices = useMemo(() => {
    // Start with default prices
    const merged = [...ALL_PRICES];
    
    // Check if customPrices contains new items that are NOT in ALL_PRICES
    // For this simple MVP, customPrices are mostly "overrides".
    // But if we added a new item via addPrice, it will be in customPrices but not ALL_PRICES.
    // However, our current getPrices logic in store only merges overrides.
    // We need to merge NEW items too.
    
    // Let's rely on customPrices to contain everything if we want full sync? 
    // No, customPrices only has DB data. ALL_PRICES has hardcoded data.
    
    // Better strategy: 
    // 1. Map ALL_PRICES and apply overrides.
    // 2. Find items in customPrices that did NOT match any ALL_PRICES item (based on brand/power/category).
    // 3. Append them.
    
    const overrides = Array.isArray(customPrices) ? customPrices : [];
    
    const processedDefaults = merged.map((defaultItem) => {
        const override = overrides.find((c) => 
            c &&
            c.brand === defaultItem.brand && 
            c.power === defaultItem.power && 
            c.category === defaultItem.category
        );
        if (override) {
            return { ...defaultItem, pricePerWatt: override.pricePerWatt, id: override.id }; 
        }
        return defaultItem;
    });

    // Find new items
    const newItems = overrides.filter(c => 
        c && !merged.some(d => 
            d.brand === c.brand && 
            d.power === c.power && 
            d.category === c.category
        )
    );

    return [...processedDefaults, ...newItems];
  }, [customPrices]);

  useEffect(() => {
    try {
        fetchPrices();
    } catch (e) {
        console.error("Failed to fetch prices:", e);
    }
  }, []);

  const brands = useMemo(() => Array.from(new Set(allPrices.map(p => p.brand))), [allPrices]);

  const filteredPrices = allPrices.filter(
    (item) => {
      const matchesSearch = item.brand.includes(searchTerm) ||
      item.category.includes(searchTerm) ||
      item.power.toString().includes(searchTerm);
      
      const matchesBrand = filterBrand ? item.brand === filterBrand : true;
      const matchesCategory = filterCategory ? item.category === filterCategory : true;

      return matchesSearch && matchesBrand && matchesCategory;
    }
  );

  const filteredPolicies = POLICIES.filter((item) =>
    item.title.includes(searchTerm)
  );

  const handleEditClick = (item: KnowledgeBasePrice) => {
    setEditingPriceId(item.id);
    setTempPrice(item.pricePerWatt.toString());
  };

  const handleSavePrice = async (item: KnowledgeBasePrice) => {
    const newPriceVal = parseFloat(tempPrice);
    if (!isNaN(newPriceVal) && newPriceVal > 0) {
      await updatePrice(item.id, newPriceVal, item);
      setEditingPriceId(null);
      toast.success('价格更新成功');
    } else {
      toast.error('请输入有效的价格');
    }
  };

  const handleAddPrice = async () => {
      if (!newItem.brand || !newItem.power || !newItem.pricePerWatt) {
          toast.error('请填写完整信息');
          return;
      }
      try {
          await addPrice({ ...newItem, installationType: '全部' });
          setIsAddModalOpen(false);
          toast.success('添加成功');
          setNewItem({ brand: '', power: 0, pricePerWatt: 0, category: '组件', installationType: '全部' });
      } catch (e) {
          toast.error('添加失败');
      }
  };

  return (
    <div className="p-4 space-y-4 pb-20">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-bold text-gray-800">知识库</h1>
        {activeTab === 'price' && (
            <button 
                onClick={() => setIsAddModalOpen(true)}
                className="bg-green-600 text-white px-3 py-1.5 rounded-lg text-sm flex items-center shadow-sm hover:bg-green-700 active:scale-95 transition-all"
            >
                <Plus size={16} className="mr-1" />
                新建
            </button>
        )}
      </div>

      <div className="flex rounded-lg bg-gray-100 p-1">
        <button
          onClick={() => setActiveTab('price')}
          className={clsx(
            'flex-1 py-2 text-sm font-medium rounded-md transition-all flex justify-center items-center',
            activeTab === 'price' ? 'bg-white shadow text-green-700' : 'text-gray-500 hover:text-gray-700'
          )}
        >
          <DollarSign size={16} className="mr-1" />
          采购价格
        </button>
        <button
          onClick={() => setActiveTab('policy')}
          className={clsx(
            'flex-1 py-2 text-sm font-medium rounded-md transition-all flex justify-center items-center',
            activeTab === 'policy' ? 'bg-white shadow text-green-700' : 'text-gray-500 hover:text-gray-700'
          )}
        >
          <FileText size={16} className="mr-1" />
          政策文件
        </button>
      </div>

      <div className="space-y-3">
        <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input
            type="text"
            placeholder={activeTab === 'price' ? "搜索品牌、功率..." : "搜索政策文件..."}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none shadow-sm"
            />
        </div>

        {activeTab === 'price' && (
            <div className="flex gap-2 overflow-x-auto pb-1">
                <select 
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value as any)}
                    className="p-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-green-500 outline-none"
                >
                    <option value="">所有类型</option>
                    <option value="组件">组件</option>
                    <option value="逆变器">逆变器</option>
                </select>
                <select 
                    value={filterBrand}
                    onChange={(e) => setFilterBrand(e.target.value)}
                    className="p-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-green-500 outline-none min-w-[100px]"
                >
                    <option value="">所有品牌</option>
                    {brands.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
            </div>
        )}
      </div>

      <div className="space-y-3">
        {activeTab === 'price' ? (
          filteredPrices.map((item) => (
            <div key={item.id} className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex justify-between items-center transition-all hover:shadow-md">
              <div>
                <h3 className="font-semibold text-gray-800">{item.brand} {item.category}</h3>
                <p className="text-sm text-gray-500">{item.power}{item.category === '逆变器' ? 'kW' : 'W'} | {item.installationType}</p>
              </div>
              <div className="text-right flex items-center">
                {editingPriceId === item.id ? (
                  <div className="flex items-center">
                    <input
                      type="number"
                      step="0.01"
                      value={tempPrice}
                      onChange={(e) => setTempPrice(e.target.value)}
                      className="w-20 p-1 border border-gray-300 rounded text-right mr-2 focus:ring-2 focus:ring-green-500 outline-none"
                      autoFocus
                    />
                    <button onClick={() => handleSavePrice(item)} className="text-green-600 p-1 hover:bg-green-50 rounded">
                      <Check size={20} />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center">
                    <div className="mr-3">
                      <span className="text-lg font-bold text-orange-500">{item.pricePerWatt}</span>
                      <span className="text-xs text-gray-400 ml-1">元/W</span>
                    </div>
                    <button onClick={() => handleEditClick(item)} className="text-gray-400 hover:text-green-600 p-1 hover:bg-gray-100 rounded transition-colors">
                      <Edit size={16} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          filteredPolicies.map((item) => (
            <div key={item.id} className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors" onClick={() => window.open(item.url, '_blank')}>
              <h3 className="font-semibold text-gray-800 mb-1 line-clamp-2">{item.title}</h3>
              <p className="text-xs text-gray-500 mb-2">{item.department} | {item.date}</p>
              <p className="text-xs text-gray-600 line-clamp-2">{item.summary}</p>
            </div>
          ))
        )}
      </div>

      {/* Add Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="flex justify-between items-center p-4 border-b">
                    <h3 className="font-bold text-gray-800">新建设备价格</h3>
                    <button onClick={() => setIsAddModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                        <X size={20} />
                    </button>
                </div>
                <div className="p-4 space-y-4">
                    <div>
                        <label className="block text-sm text-gray-600 mb-1">设备类型</label>
                        <select 
                            value={newItem.category}
                            onChange={(e) => setNewItem({...newItem, category: e.target.value as any})}
                            className="w-full p-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500"
                        >
                            <option value="组件">组件</option>
                            <option value="逆变器">逆变器</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm text-gray-600 mb-1">品牌</label>
                        <input 
                            type="text"
                            value={newItem.brand}
                            onChange={(e) => setNewItem({...newItem, brand: e.target.value})}
                            className="w-full p-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500"
                            placeholder="如: 晶科、华为"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm text-gray-600 mb-1">功率 ({newItem.category === '逆变器' ? 'kW' : 'W'})</label>
                            <input 
                                type="number"
                                value={newItem.power || ''}
                                onChange={(e) => setNewItem({...newItem, power: parseFloat(e.target.value)})}
                                className="w-full p-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-gray-600 mb-1">单价 (元/W)</label>
                            <input 
                                type="number"
                                step="0.01"
                                value={newItem.pricePerWatt || ''}
                                onChange={(e) => setNewItem({...newItem, pricePerWatt: parseFloat(e.target.value)})}
                                className="w-full p-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500"
                            />
                        </div>
                    </div>
                </div>
                <div className="p-4 border-t flex gap-3">
                    <button 
                        onClick={() => setIsAddModalOpen(false)}
                        className="flex-1 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                    >
                        取消
                    </button>
                    <button 
                        onClick={handleAddPrice}
                        className="flex-1 py-2 text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors shadow-sm"
                    >
                        保存
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default KnowledgeBase;
