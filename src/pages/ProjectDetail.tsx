import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Edit, Image as ImageIcon, FileText, Settings, Trash2, Download } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Project } from '../types';

import { supabase } from '../lib/supabase';

const ProjectDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { getProject, updateProject, deleteProject, currentUser } = useStore();
  const project = getProject(id || '');

  const [isUploading, setIsUploading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedEquipment, setEditedEquipment] = useState<Project['equipment']>({
    componentBrand: '',
    componentPower: 0,
    inverterBrand: '',
    inverterPower: 0,
  });
  const [editedCostRevenue, setEditedCostRevenue] = useState<Project['costRevenue']>({
    totalInvestment: 0,
    irr: 0,
    paybackPeriod: 0,
    annualRevenue: 0,
  });

  // Initialize edited state when project loads or edit mode opens
  React.useEffect(() => {
    if (project) {
      setEditedEquipment(project.equipment || {
        componentBrand: '',
        componentPower: 0,
        inverterBrand: '',
        inverterPower: 0,
      });
      setEditedCostRevenue(project.costRevenue || {
        totalInvestment: 0,
        irr: 0,
        paybackPeriod: 0,
        annualRevenue: 0,
      });
    }
  }, [project, isEditing]);

  if (!project) {
    return (
      <div className="p-4 text-center">
        <p className="text-gray-500">项目不存在</p>
        <button onClick={() => navigate('/')} className="mt-4 text-green-600">返回首页</button>
      </div>
    );
  }

  const handleDelete = () => {
    // Show custom modal or native confirm
    if (window.confirm('确定要删除该项目吗？此操作不可恢复。')) {
      deleteProject(project.id);
      navigate('/', { replace: true });
    }
  };

  const handleSaveEdit = () => {
    updateProject(project.id, {
      equipment: editedEquipment,
      costRevenue: editedCostRevenue,
    });
    setIsEditing(false);
  };

  const uploadToStorage = async (file: File, folder: 'images' | 'files') => {
    console.log('Starting upload...', { currentUser, project });
    
    if (!currentUser) {
        alert('上传失败: 未获取到用户信息，请重新登录');
        return null;
    }
    
    if (!project) {
        alert('上传失败: 未获取到项目信息');
        return null;
    }
    
    // Fallback if company_id is missing (shouldn't happen if registered correctly)
    const companyId = currentUser.company_id || currentUser.id;
    
    // Path: {company_id}/{project_id}/{folder}/{timestamp}_{filename}
    // Remove special characters from filename to avoid path issues
    const cleanFileName = file.name.replace(/[^\x00-\x7F]/g, "_"); 
    const path = `${companyId}/${project.id}/${folder}/${Date.now()}_${cleanFileName}`;
    
    console.log('Upload path:', path);
    
    const { data, error } = await supabase.storage
      .from('project-files')
      .upload(path, file);

    if (error) {
      console.error('Upload error details:', error);
      alert('上传失败: ' + error.message);
      return null;
    }

    console.log('Upload success:', data);

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('project-files')
      .getPublicUrl(path);
      
    console.log('Public URL:', publicUrl);

    return publicUrl;
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && project) {
      setIsUploading(true);
      try {
        const publicUrl = await uploadToStorage(file, 'images');
        if (publicUrl) {
          const newImage = {
            id: crypto.randomUUID(),
            projectId: project.id,
            imageUrl: publicUrl,
            uploadDate: new Date().toISOString(),
          };
          await updateProject(project.id, {
            images: [...project.images, newImage],
          });
        }
      } finally {
        setIsUploading(false);
      }
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && project) {
      setIsUploading(true);
      try {
        const publicUrl = await uploadToStorage(file, 'files');
        if (publicUrl) {
          const newFile = {
            id: crypto.randomUUID(),
            projectId: project.id,
            fileName: file.name,
            fileUrl: publicUrl,
            uploadDate: new Date().toISOString(),
          };
          await updateProject(project.id, {
            files: [...project.files, newFile],
          });
        }
      } finally {
        setIsUploading(false);
      }
    }
  };

  const deleteFromStorage = async (publicUrl: string) => {
    try {
      const urlObj = new URL(publicUrl);
      const pathParts = urlObj.pathname.split('/project-files/');
      if (pathParts.length < 2) return;
      const path = decodeURIComponent(pathParts[1]);

      const { error } = await supabase.storage
        .from('project-files')
        .remove([path]);

      if (error) {
        console.error('Storage delete error:', error);
      }
    } catch (e) {
      console.error('Error parsing URL for delete:', e);
    }
  };

  const handleFileDelete = async (fileId: string, type: 'image' | 'file') => {
    if (!window.confirm('确定要删除吗？')) return;

    if (type === 'image') {
      const image = project.images.find(img => img.id === fileId);
      if (image) {
        await deleteFromStorage(image.imageUrl);
        await updateProject(project.id, {
          images: project.images.filter(img => img.id !== fileId)
        });
      }
    } else {
      const file = project.files.find(f => f.id === fileId);
      if (file) {
        await deleteFromStorage(file.fileUrl);
        await updateProject(project.id, {
          files: project.files.filter(f => f.id !== fileId)
        });
      }
    }
  };

  const handleDownload = (url: string, filename: string) => {
    const downloadUrl = `${url}?download=${encodeURIComponent(filename)}`;
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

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
    <div className="bg-gray-50 min-h-screen pb-20">
      <div className="bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <button onClick={() => navigate(-1)} className="mr-3">
              <ArrowLeft size={24} className="text-gray-600" />
            </button>
            <h1 className="text-xl font-bold text-gray-800">项目详情</h1>
          </div>
          <div className="flex gap-2">
            <button className="text-gray-600" onClick={() => {/* Navigate to edit page if implemented */}}>
              <Edit size={20} />
            </button>
            <button className="text-red-500" onClick={handleDelete}>
              <Trash2 size={20} />
            </button>
          </div>
        </div>
        
        <div className="mb-2">
          <h2 className="text-lg font-semibold text-gray-900">{project.name}</h2>
          <p className="text-sm text-gray-500 mt-1">{project.province} · {project.city}</p>
        </div>
        
        <div className="grid grid-cols-2 gap-4 mt-4 text-sm">
          <div>
            <span className="text-gray-400 block">容量</span>
            <span className="font-medium">{project.capacity} kW</span>
          </div>
          <div>
            <span className="text-gray-400 block">安装方式</span>
            <span className="font-medium">{project.installationType}</span>
          </div>
          <div>
            <span className="text-gray-400 block">当前状态</span>
            <span className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full ${getStatusColor(project.status)}`}>
              {project.status}
            </span>
          </div>
          <div>
            <span className="text-gray-400 block">商业模式</span>
            <span className="font-medium">{project.businessModel}</span>
          </div>
        </div>
      </div>

      <div className="mt-3 bg-white p-4 shadow-sm">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-bold text-gray-800 flex items-center">
            <ImageIcon size={18} className="mr-2 text-green-600" />
            项目图片
          </h3>
          <label className="text-xs text-green-600 border border-green-600 px-2 py-1 rounded cursor-pointer">
            上传
            <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
          </label>
        </div>
        {project.images.length > 0 ? (
          <div className="grid grid-cols-3 gap-2">
            {project.images.map((img) => (
              <div key={img.id} className="relative group">
                <img src={img.imageUrl} alt="Project" className="w-full h-20 object-cover rounded" />
                <button 
                  onClick={() => handleFileDelete(img.id, 'image')}
                  className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-80 hover:opacity-100"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="h-20 bg-gray-100 rounded flex items-center justify-center text-gray-400 text-sm">
            暂无图片
          </div>
        )}
      </div>

      <div className="mt-3 bg-white p-4 shadow-sm">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-bold text-gray-800 flex items-center">
            <FileText size={18} className="mr-2 text-green-600" />
            项目文件
          </h3>
          <label className="text-xs text-green-600 border border-green-600 px-2 py-1 rounded cursor-pointer">
            上传
            <input type="file" className="hidden" onChange={handleFileUpload} />
          </label>
        </div>
        {project.files.length > 0 ? (
          <div className="space-y-2">
            {project.files.map((file) => (
              <div 
                key={file.id} 
                className="flex items-center justify-between bg-gray-50 p-2 rounded hover:bg-gray-100"
              >
                <div 
                  className="flex-1 truncate cursor-pointer"
                  onClick={() => window.open(file.fileUrl, '_blank')}
                >
                  <span className="text-sm text-gray-700 block truncate">{file.fileName}</span>
                  <span className="text-xs text-gray-400">{new Date(file.uploadDate).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center ml-2">
                  <button 
                    onClick={() => handleDownload(file.fileUrl, file.fileName)}
                    className="text-gray-400 hover:text-green-600 p-1 mr-1"
                    title="下载"
                  >
                    <Download size={16} />
                  </button>
                  <button 
                    onClick={() => handleFileDelete(file.id, 'file')}
                    className="text-gray-400 hover:text-red-600 p-1"
                    title="删除"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="h-20 bg-gray-100 rounded flex items-center justify-center text-gray-400 text-sm">
            暂无文件
          </div>
        )}
      </div>

      <div className="mt-3 bg-white p-4 shadow-sm mb-4">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-bold text-gray-800 flex items-center">
            <Settings size={18} className="mr-2 text-green-600" />
            设备参数 & 成本收益
          </h3>
          <button 
            onClick={() => isEditing ? handleSaveEdit() : setIsEditing(true)} 
            className={`text-xs border px-2 py-1 rounded ${isEditing ? 'text-white bg-green-600 border-green-600' : 'text-green-600 border-green-600'}`}
          >
            {isEditing ? '保存' : '编辑'}
          </button>
        </div>
        
        {isEditing ? (
          <div className="space-y-4 text-sm">
            <div className="border-b pb-2">
              <h4 className="font-medium mb-2 text-gray-700">设备参数</h4>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-gray-500">组件品牌</label>
                  <input 
                    type="text" 
                    value={editedEquipment?.componentBrand || ''} 
                    onChange={e => setEditedEquipment({...editedEquipment!, componentBrand: e.target.value})}
                    className="w-full border rounded px-2 py-1"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500">组件功率(W)</label>
                  <input 
                    type="number" 
                    value={editedEquipment?.componentPower || 0} 
                    onChange={e => setEditedEquipment({...editedEquipment!, componentPower: Number(e.target.value)})}
                    className="w-full border rounded px-2 py-1"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500">逆变器品牌</label>
                  <input 
                    type="text" 
                    value={editedEquipment?.inverterBrand || ''} 
                    onChange={e => setEditedEquipment({...editedEquipment!, inverterBrand: e.target.value})}
                    className="w-full border rounded px-2 py-1"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500">逆变器功率(kW)</label>
                  <input 
                    type="number" 
                    value={editedEquipment?.inverterPower || 0} 
                    onChange={e => setEditedEquipment({...editedEquipment!, inverterPower: Number(e.target.value)})}
                    className="w-full border rounded px-2 py-1"
                  />
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-2 text-gray-700">成本收益</h4>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-gray-500">总投资(万元)</label>
                  <input 
                    type="number" 
                    value={editedCostRevenue?.totalInvestment || 0} 
                    onChange={e => setEditedCostRevenue({...editedCostRevenue!, totalInvestment: Number(e.target.value)})}
                    className="w-full border rounded px-2 py-1"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500">IRR(%)</label>
                  <input 
                    type="number" 
                    value={editedCostRevenue?.irr || 0} 
                    onChange={e => setEditedCostRevenue({...editedCostRevenue!, irr: Number(e.target.value)})}
                    className="w-full border rounded px-2 py-1"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500">回收周期(年)</label>
                  <input 
                    type="number" 
                    value={editedCostRevenue?.paybackPeriod || 0} 
                    onChange={e => setEditedCostRevenue({...editedCostRevenue!, paybackPeriod: Number(e.target.value)})}
                    className="w-full border rounded px-2 py-1"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500">年收益(万元)</label>
                  <input 
                    type="number" 
                    value={editedCostRevenue?.annualRevenue || 0} 
                    onChange={e => setEditedCostRevenue({...editedCostRevenue!, annualRevenue: Number(e.target.value)})}
                    className="w-full border rounded px-2 py-1"
                  />
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-sm text-gray-500 space-y-2">
            <div>
              <span className="font-medium text-gray-700">设备信息：</span>
              {project.equipment && (project.equipment.componentBrand || project.equipment.inverterBrand) ? (
                <div className="ml-2 mt-1 bg-gray-50 p-2 rounded">
                  <p>组件：{project.equipment.componentBrand} {project.equipment.componentPower}W</p>
                  <p>逆变器：{project.equipment.inverterBrand} {project.equipment.inverterPower}kW</p>
                </div>
              ) : (
                <span className="text-gray-400">未配置</span>
              )}
            </div>
            <div>
              <span className="font-medium text-gray-700">预计收益：</span>
              {project.costRevenue && project.costRevenue.totalInvestment > 0 ? (
                <div className="ml-2 mt-1 bg-gray-50 p-2 rounded grid grid-cols-2 gap-2">
                  <p>总投资：{project.costRevenue.totalInvestment} 万元</p>
                  <p>IRR：{project.costRevenue.irr}%</p>
                  <p>回收期：{project.costRevenue.paybackPeriod} 年</p>
                  <p>年收益：{project.costRevenue.annualRevenue} 万元</p>
                </div>
              ) : (
                <span className="text-gray-400">未测算</span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectDetail;
