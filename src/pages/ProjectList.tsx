import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Filter } from 'lucide-react';
import { useStore } from '../store/useStore';

const ProjectList: React.FC = () => {
  const navigate = useNavigate();
  const { projects, fetchProjects, isLoading } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    fetchProjects();
  }, []);

  const filteredProjects = projects.filter((project) => {
    const matchesSearch = 
      (project.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (project.province || '').includes(searchTerm) ||
      (project.city || '').includes(searchTerm);
    
    const matchesStatus = statusFilter ? project.status === statusFilter : true;

    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case '商务': return 'bg-blue-100 text-blue-700';
      case '备案': return 'bg-purple-100 text-purple-700';
      case '设计': return 'bg-yellow-100 text-yellow-700';
      case '采购': return 'bg-orange-100 text-orange-700';
      case '实施': return 'bg-indigo-100 text-indigo-700';
      case '交付': return 'bg-green-100 text-green-700';
      case '运维': return 'bg-teal-100 text-teal-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="p-4 space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-bold text-gray-800">项目看板</h1>
        <button
          onClick={() => navigate('/project/new')}
          className="bg-green-600 text-white p-2 rounded-full shadow-lg hover:bg-green-700 transition-colors"
        >
          <Plus size={24} />
        </button>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="搜索项目..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
          />
        </div>
        <div className="relative">
            <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="appearance-none p-2 pl-3 pr-8 border border-gray-300 rounded-lg bg-white text-gray-600 hover:bg-gray-50 outline-none focus:ring-2 focus:ring-green-500 h-full"
            >
                <option value="">全部状态</option>
                <option value="商务">商务</option>
                <option value="备案">备案</option>
                <option value="设计">设计</option>
                <option value="采购">采购</option>
                <option value="实施">实施</option>
                <option value="交付">交付</option>
                <option value="运维">运维</option>
            </select>
            <Filter size={16} className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
        </div>
      </div>

      <div className="space-y-3">
        {filteredProjects.length === 0 ? (
          <div className="text-center py-10 text-gray-400">
            <p>暂无项目，点击右上角新建</p>
          </div>
        ) : (
          filteredProjects.map((project) => (
            <div
              key={project.id}
              className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => navigate(`/project/${project.id}`)}
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold text-gray-800">{project.name}</h3>
                <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getStatusColor(project.status)}`}>
                  {project.status}
                </span>
              </div>
              <p className="text-sm text-gray-500">
                {project.province} · {project.city} | {project.capacity}kW | {project.installationType}
              </p>
              <div className="mt-3 flex justify-between text-xs text-gray-400">
                <span>{new Date(project.createdAt).toLocaleDateString()}</span>
                <span>{project.businessModel}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ProjectList;
