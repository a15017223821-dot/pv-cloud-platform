import React from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Calculator, BookOpen, Newspaper, User } from 'lucide-react';
import clsx from 'clsx';

const Layout: React.FC = () => {
  const location = useLocation();

  const navItems = [
    { path: '/', label: '项目看板', icon: LayoutDashboard },
    { path: '/calculator', label: '测算工具', icon: Calculator },
    { path: '/knowledge', label: '知识库', icon: BookOpen },
    { path: '/news', label: '资讯', icon: Newspaper },
    { path: '/profile', label: '我的', icon: User },
  ];

  return (
    <div className="flex flex-col h-screen bg-gray-50 md:flex-row">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-100">
          <h1 className="text-2xl font-bold text-green-600 flex items-center gap-2">
            <span>☀</span> 光伏助手
          </h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={clsx(
                  'flex items-center p-3 rounded-lg transition-colors',
                  isActive
                    ? 'bg-green-50 text-green-700 font-medium'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                )}
              >
                <item.icon size={20} className="mr-3" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
        <div className="p-4 border-t border-gray-100 text-xs text-gray-400 text-center">
          © 2024 光伏收益测算 v1.0
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-16 md:pb-0">
        <Outlet />
      </main>

      {/* Bottom Navigation for Mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around items-center p-2 z-50 safe-area-bottom shadow-[0_-1px_3px_rgba(0,0,0,0.05)]">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={clsx(
                'flex flex-col items-center justify-center p-2 w-full rounded-lg transition-colors',
                isActive ? 'text-green-600' : 'text-gray-400 hover:text-gray-600'
              )}
            >
              <item.icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] mt-1 font-medium">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
};

export default Layout;
