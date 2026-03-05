import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { User, LogOut, Building2, Mail } from 'lucide-react';

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, fetchCurrentUser, signOut } = useStore();

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  const handleSignOut = async () => {
    if (confirm('确定要退出登录吗？')) {
      await signOut();
      navigate('/auth');
    }
  };

  if (!currentUser) {
    return <div className="p-8 text-center text-gray-500">加载中...</div>;
  }

  return (
    <div className="p-4 space-y-6 pb-20 max-w-md mx-auto">
      <h1 className="text-xl font-bold text-gray-800">个人中心</h1>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6 flex flex-col items-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center text-green-600 mb-4">
          <User size={40} />
        </div>
        <h2 className="text-lg font-bold text-gray-800">{currentUser.email?.split('@')[0]}</h2>
        <p className="text-sm text-gray-500">{currentUser.role === 'admin' ? '管理员' : '普通成员'}</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b flex items-center">
          <Mail className="text-gray-400 mr-3" size={20} />
          <div>
            <p className="text-xs text-gray-500">邮箱账号</p>
            <p className="text-sm font-medium text-gray-800">{currentUser.email}</p>
          </div>
        </div>
        <div className="p-4 flex items-center">
          <Building2 className="text-gray-400 mr-3" size={20} />
          <div>
            <p className="text-xs text-gray-500">所属团队 (公司ID)</p>
            <p className="text-sm font-medium text-gray-800">{currentUser.company_id}</p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <button 
          onClick={handleSignOut}
          className="w-full py-3 bg-white border border-red-200 text-red-600 rounded-lg font-medium hover:bg-red-50 flex items-center justify-center shadow-sm"
        >
          <LogOut size={18} className="mr-2" />
          退出登录
        </button>
      </div>

      <div className="text-center text-xs text-gray-400 mt-8">
        <p>当前版本 v1.1.0</p>
        <p>Powered by Supabase</p>
      </div>
    </div>
  );
};

export default Profile;
