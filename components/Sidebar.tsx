'use client';
import { LayoutDashboard, FileText, Users, Settings, HelpCircle, ChevronRight, Layers, BarChart2, Shield, BookOpen, Sliders } from 'lucide-react';
import { useState } from 'react';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', active: false },
  { icon: FileText, label: 'Explorer', active: false },
  { icon: BarChart2, label: 'Reports', active: false },
  { icon: Users, label: 'Users', active: false },
  { icon: Layers, label: 'Workflows', active: false },
  { icon: Shield, label: 'Rule Studio', active: true },
  { icon: Settings, label: 'Settings', active: false },
  { icon: BookOpen, label: 'Docs', active: false },
];

export default function Sidebar() {
  const [active, setActive] = useState(5);
  return (
    <div className="fixed left-0 top-0 h-full w-14 bg-jumio-sidebar flex flex-col items-center py-3 gap-1 z-50 border-r border-gray-800">
      {/* Logo */}
      <div className="w-10 h-10 flex items-center justify-center mb-3">
        <div className="w-8 h-8 rounded-lg bg-jumio-green flex items-center justify-center">
          <span className="text-white font-bold text-sm">J</span>
        </div>
      </div>
      {/* Nav */}
      {navItems.map((item, i) => (
        <button
          key={i}
          onClick={() => setActive(i)}
          title={item.label}
          className={`sidebar-icon ${active === i ? 'active' : ''}`}
        >
          <item.icon size={18} />
        </button>
      ))}
      <div className="mt-auto flex flex-col gap-1 pb-2">
        <button title="Help" className="sidebar-icon">
          <HelpCircle size={18} />
        </button>
        <div className="w-8 h-8 rounded-full bg-jumio-green flex items-center justify-center mx-1">
          <span className="text-white font-bold text-xs">G</span>
        </div>
      </div>
    </div>
  );
}
