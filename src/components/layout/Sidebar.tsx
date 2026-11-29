import React, { useState } from 'react';
import { NavLink } from 'react-router';
import {
  LayoutDashboard,
  School,
  Droplets,
  ClipboardCheck,
  Wrench,
  BarChart3,
  Settings,
  Menu,
  X,
  ChevronLeft,
} from 'lucide-react';
import { JalsetuWordmark, Badge } from '@/components/ui';
import { useAuth } from '@/features/auth';
import type { UserRole } from '@/types';

interface SidebarNavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: string | number;
  badgeColor?: 'forest' | 'mint' | 'peach' | 'butter' | 'red';
  roles?: UserRole[];
}

const ALL_NAV_ITEMS: SidebarNavItem[] = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: <LayoutDashboard size={20} />,
  },
  {
    label: 'Schools',
    href: '/schools',
    icon: <School size={20} />,
    roles: ['org_admin'],
  },
  {
    label: 'Facilities',
    href: '/facilities',
    icon: <Droplets size={20} />,
    roles: ['org_admin', 'school_admin', 'inspector', 'maintenance'],
  },
  {
    label: 'Inspections',
    href: '/inspections',
    icon: <ClipboardCheck size={20} />,
    roles: ['org_admin', 'school_admin', 'inspector'],
    badge: 'Due',
    badgeColor: 'butter',
  },
  {
    label: 'Maintenance',
    href: '/maintenance',
    icon: <Wrench size={20} />,
    roles: ['org_admin', 'school_admin'],
  },
  {
    label: 'Work Orders',
    href: '/work',
    icon: <Wrench size={20} />,
    roles: ['maintenance'],
    badge: 'Active',
    badgeColor: 'butter',
  },
  {
    label: 'Impact & Reports',
    href: '/impact',
    icon: <BarChart3 size={20} />,
    roles: ['org_admin', 'school_admin', 'inspector', 'maintenance'],
  },
];

const BOTTOM_NAV_ITEMS: SidebarNavItem[] = [
  { label: 'Settings', href: '/settings', icon: <Settings size={20} /> },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { user, role } = useAuth();

  // Filter navigation items by active user role
  const visibleNavItems = ALL_NAV_ITEMS.filter((item) => {
    if (!item.roles) return true;
    return item.roles.includes(role);
  });

  const roleBadgeColor: 'forest' | 'peach' | 'butter' | 'mint' =
    role === 'org_admin'
      ? 'forest'
      : role === 'school_admin'
      ? 'peach'
      : role === 'inspector'
      ? 'butter'
      : 'mint';

  return (
    <aside
      className={`
        hidden lg:flex flex-col h-screen sticky top-0
        bg-white/70 backdrop-blur-md
        border-r border-charcoal/8
        transition-all duration-300 ease-[var(--ease-out-soft)]
        ${collapsed ? 'w-[72px]' : 'w-[264px]'}
      `}
    >
      {/* Brand header */}
      <div className={`flex items-center h-16 border-b border-charcoal/8 ${collapsed ? 'justify-center px-2' : 'px-5'}`}>
        {collapsed ? (
          <div className="w-8 h-8 bg-forest rounded-lg flex items-center justify-center">
            <Droplets size={18} className="text-ivory" />
          </div>
        ) : (
          <JalsetuWordmark size="sm" />
        )}
      </div>

      {/* Role Indicator Card */}
      {!collapsed && user && (
        <div className="mx-3 my-3 p-3 bg-ivory/80 rounded-xl border border-charcoal/6">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal/50">
              Active Role
            </span>
            <Badge size="sm" color={roleBadgeColor} dot>
              {role.replace('_', ' ')}
            </Badge>
          </div>
          <p className="text-xs font-semibold text-charcoal truncate">
            {user.schoolName || user.organizationName || 'District WASH Network'}
          </p>
        </div>
      )}

      {/* Navigation List */}
      <nav className="flex-1 py-2 overflow-y-auto" aria-label="Sidebar Navigation">
        <ul className="space-y-1 px-3">
          {visibleNavItems.map((item) => (
            <li key={item.href}>
              <NavLink
                to={item.href}
                className={({ isActive }) => `
                  flex items-center gap-3 px-3 py-2.5 rounded-lg
                  text-sm font-medium
                  transition-all duration-150 ease-[var(--ease-out-soft)]
                  ${isActive
                    ? 'bg-forest text-ivory shadow-xs font-semibold'
                    : 'text-charcoal/70 hover:bg-mint/40 hover:text-charcoal'
                  }
                  ${collapsed ? 'justify-center' : ''}
                `}
                title={collapsed ? item.label : undefined}
              >
                {item.icon}
                {!collapsed && <span>{item.label}</span>}
                {!collapsed && item.badge && (
                  <span className={`ml-auto text-xs font-semibold px-2 py-0.5 rounded-full ${
                    item.badgeColor === 'butter'
                      ? 'bg-butter text-charcoal'
                      : 'bg-mint text-forest-dark'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Bottom Nav and Collapse Toggle */}
      <div className="border-t border-charcoal/8 py-3 px-3 space-y-1">
        {BOTTOM_NAV_ITEMS.map((item) => (
          <NavLink
            key={item.href}
            to={item.href}
            className={({ isActive }) => `
              flex items-center gap-3 px-3 py-2 rounded-lg
              text-sm font-medium
              transition-all duration-150
              ${isActive
                ? 'bg-forest text-ivory'
                : 'text-charcoal/70 hover:bg-mint/40 hover:text-charcoal'
              }
              ${collapsed ? 'justify-center' : ''}
            `}
            title={collapsed ? item.label : undefined}
          >
            {item.icon}
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}

        <button
          onClick={() => setCollapsed(!collapsed)}
          className={`
            flex items-center gap-3 px-3 py-2 rounded-lg w-full
            text-sm font-medium text-charcoal/50 hover:text-charcoal hover:bg-charcoal/5
            transition-all duration-150 cursor-pointer
            ${collapsed ? 'justify-center' : ''}
          `}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <ChevronLeft
            size={18}
            className={`transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`}
          />
          {!collapsed && <span>Collapse Menu</span>}
        </button>
      </div>
    </aside>
  );
}

/* ─── Mobile Navigation ─── */

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const { user, role, switchRole } = useAuth();

  const visibleNavItems = ALL_NAV_ITEMS.filter((item) => {
    if (!item.roles) return true;
    return item.roles.includes(role);
  });

  return (
    <>
      {/* Mobile top bar */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-50 h-14 bg-white/90 backdrop-blur-md border-b border-charcoal/8 flex items-center justify-between px-4">
        <JalsetuWordmark size="sm" />
        <div className="flex items-center gap-2">
          <Badge size="sm" color="forest">
            {role.replace('_', ' ')}
          </Badge>
          <button
            onClick={() => setOpen(!open)}
            className="p-2 rounded-lg hover:bg-mint/40 transition-colors cursor-pointer"
            aria-label={open ? 'Close navigation drawer' : 'Open navigation drawer'}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      {/* Mobile overlay */}
      {open && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-charcoal/30 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Mobile slide-out menu */}
      <nav
        className={`
          lg:hidden fixed top-14 left-0 bottom-0 z-50
          w-72 bg-ivory border-r border-charcoal/8
          transform transition-transform duration-300 ease-[var(--ease-out-soft)]
          ${open ? 'translate-x-0' : '-translate-x-full'}
          overflow-y-auto flex flex-col justify-between
        `}
        aria-label="Mobile Navigation Drawer"
      >
        <div className="p-4 space-y-4">
          {/* Active user role card */}
          {user && (
            <div className="p-3 bg-white/80 rounded-xl border border-charcoal/8">
              <p className="text-xs font-semibold text-charcoal">{user.name}</p>
              <p className="text-[11px] text-charcoal/60 truncate">{user.roleTitle}</p>
              <div className="mt-2 pt-2 border-t border-charcoal/6 flex items-center justify-between">
                <span className="text-[10px] text-charcoal/50">Switch Role:</span>
                <select
                  value={role}
                  onChange={(e) => switchRole(e.target.value as UserRole)}
                  className="text-xs bg-mint/40 border border-charcoal/15 rounded px-2 py-0.5 text-forest font-semibold"
                >
                  <option value="org_admin">Org Admin</option>
                  <option value="school_admin">School Admin</option>
                  <option value="inspector">Inspector</option>
                  <option value="maintenance">Maintenance</option>
                </select>
              </div>
            </div>
          )}

          <ul className="space-y-1">
            {visibleNavItems.map((item) => (
              <li key={item.href}>
                <NavLink
                  to={item.href}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) => `
                    flex items-center gap-3 px-4 py-2.5 rounded-lg
                    text-sm font-medium
                    transition-all duration-150
                    ${isActive
                      ? 'bg-forest text-ivory'
                      : 'text-charcoal/70 hover:bg-mint/40 hover:text-charcoal'
                    }
                  `}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="ml-auto bg-butter text-charcoal text-xs font-semibold px-2 py-0.5 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>

        <div className="border-t border-charcoal/8 p-4 space-y-1">
          {BOTTOM_NAV_ITEMS.map((item) => (
            <NavLink
              key={item.href}
              to={item.href}
              onClick={() => setOpen(false)}
              className={({ isActive }) => `
                flex items-center gap-3 px-4 py-2.5 rounded-lg
                text-sm font-medium
                transition-all duration-150
                ${isActive
                  ? 'bg-forest text-ivory'
                  : 'text-charcoal/70 hover:bg-mint/40 hover:text-charcoal'
                }
              `}
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  );
}
