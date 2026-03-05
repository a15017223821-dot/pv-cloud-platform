import React from 'react';
import { TrendingUp, Flame } from 'lucide-react';
import { NEWS_LIST } from '../data/news';

const News: React.FC = () => {
  return (
    <div className="p-4 space-y-4">
      <h1 className="text-xl font-bold text-gray-800">行业资讯</h1>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center">
          <TrendingUp className="text-red-500 mr-2" size={20} />
          <h2 className="font-bold text-gray-800">热搜榜单</h2>
        </div>
        
        <div className="divide-y divide-gray-50">
          {NEWS_LIST.map((item, index) => (
            <div 
              key={item.id} 
              className="p-4 flex items-start hover:bg-gray-50 transition-colors cursor-pointer"
              onClick={() => item.url && window.open(item.url, '_blank')}
            >
              <span className={`
                flex-shrink-0 w-6 h-6 flex items-center justify-center rounded text-sm font-bold mr-3
                ${index < 3 ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-500'}
              `}>
                {index + 1}
              </span>
              <div className="flex-1">
                <h3 className="text-gray-800 font-medium mb-1 line-clamp-2">{item.title}</h3>
                <div className="flex justify-between items-center text-xs text-gray-400">
                  <span>{item.date}</span>
                  <span className="flex items-center text-orange-400">
                    <Flame size={12} className="mr-1" />
                    {item.hot}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default News;
