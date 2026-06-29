import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  LayoutDashboard,
  Briefcase,
  ClipboardList,
  FileText,
  UserCog,
  Building2,
  FilePlus,
  Users,
  UserCheck,
  PieChart,
  ShieldCheck
} from 'lucide-react';

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  if (!user) return null;

  const role = user.role;

  const getLinks = () => {
    switch (role) {
      case 'STUDENT':
        return [
          { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { to: '/student/internships', label: 'Browse Jobs', icon: Briefcase },
          { to: '/student/applications', label: 'My Applications', icon: ClipboardList },
          { to: '/student/reports', label: 'Progress Reports', icon: FileText },
          { to: '/student/profile', label: 'Edit Profile', icon: UserCog }
        ];
      case 'RECRUITER':
        return [
          { to: '/recruiter/dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { to: '/recruiter/post-internship', label: 'Post Internship', icon: FilePlus },
          { to: '/recruiter/applications', label: 'Applications', icon: ClipboardList },
          { to: '/recruiter/profile', label: 'Company Profile', icon: Building2 }
        ];
      case 'UNIVERSITY':
        return [
          { to: '/university/dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { to: '/university/students', label: 'Students Directory', icon: Users },
          { to: '/university/recruiters', label: 'Recruiter List', icon: Building2 },
          { to: '/university/reports', label: 'Review Reports', icon: FileText },
          { to: '/university/analytics', label: 'Placements Analytics', icon: PieChart }
        ];
      case 'ADMIN':
        return [
          { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { to: '/admin/users', label: 'Manage Accounts', icon: Users },
          { to: '/admin/approvals', label: 'Pending Approvals', icon: UserCheck },
          { to: '/admin/logs', label: 'System Logs', icon: ShieldCheck }
        ];
      default:
        return [];
    }
  };

  const links = getLinks();

  const sidebarClasses = `
    fixed inset-y-0 left-0 z-30 w-64 transform bg-slate-900 text-slate-300 transition-transform duration-300 ease-in-out md:translate-x-0 md:static md:inset-0
    ${isOpen ? 'translate-x-0' : '-translate-x-full'}
  `;

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div onClick={onClose} className="fixed inset-0 z-20 bg-black/40 md:hidden" />
      )}

      <aside className={sidebarClasses}>
        <div className="flex h-16 items-center justify-center border-b border-slate-800 px-6 font-bold text-white tracking-widest text-lg">
          DASHBOARD PANEL
        </div>
        <nav className="mt-6 space-y-1 px-4">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={onClose}
                className={({ isActive }) => `
                  flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors
                  ${isActive
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/30'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }
                `}
              >
                <Icon className="h-5 w-5" />
                <span>{link.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
