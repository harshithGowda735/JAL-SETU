import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router';
import { Sidebar, MobileNav } from './Sidebar';
import { Bell, LogOut, Check, ChevronDown, AlertCircle } from 'lucide-react';
import { useAuth } from '@/features/auth';
import { Badge } from '@/components/ui';
import type { UserRole } from '@/types';

export function AppLayout() {
  const { user, role, switchRole, logout } = useAuth();
  const navigate = useNavigate();

  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const roleColors: Record<UserRole, 'forest' | 'peach' | 'butter' | 'mint'> = {
    org_admin: 'forest',
    school_admin: 'peach',
    inspector: 'butter',
    maintenance: 'mint',
  };

  const roleLabels: Record<UserRole, string> = {
    org_admin: 'Organization Admin',
    school_admin: 'School Admin',
    inspector: 'Teacher / Inspector',
    maintenance: 'Maintenance Staff',
  };

  const handleRoleSwitch = (newRole: UserRole) => {
    switchRole(newRole);
    setRoleMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/signin');
  };

  return (
    <div className="flex min-h-screen bg-ivory text-charcoal">
      {/* Desktop sidebar */}
      <Sidebar />

      {/* Mobile nav */}
      <MobileNav />

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar (desktop) */}
        <header className="hidden lg:flex items-center justify-between h-16 px-8 border-b border-charcoal/8 bg-white/60 backdrop-blur-md sticky top-0 z-30">
          
          {/* Left: Organization context & Breadcrumb */}
          <div className="flex items-center gap-3">
            <div>
              <p className="text-xs text-charcoal/45 font-medium uppercase tracking-wider">
                {user?.organizationName || 'JALSETU Multi-school Platform'}
              </p>
              <h2 className="text-sm font-semibold text-charcoal">
                {user?.schoolName ? `${user.schoolName}` : 'District WASH Operations Console'}
              </h2>
            </div>
          </div>

          {/* Right: Interactive Role Switcher & Controls */}
          <div className="flex items-center gap-3">
            
            {/* Live Role Switcher Pill */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setRoleMenuOpen(!roleMenuOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-ivory border border-charcoal/10 hover:border-forest/30 text-xs font-medium transition-all cursor-pointer shadow-2xs"
                title="Switch active role persona"
              >
                <span className="text-charcoal/50 text-[11px]">Role:</span>
                <Badge size="sm" color={roleColors[role]} dot>
                  {roleLabels[role]}
                </Badge>
                <ChevronDown size={14} className="text-charcoal/50" />
              </button>

              {roleMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setRoleMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-[var(--shadow-dropdown)] border border-charcoal/8 p-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                    <div className="px-2 py-1.5 text-[10px] uppercase font-bold text-charcoal/45 tracking-wider border-b border-charcoal/6 mb-1">
                      Simulate Role Experience
                    </div>
                    {(Object.keys(roleLabels) as UserRole[]).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => handleRoleSwitch(r)}
                        className={`w-full flex items-center justify-between px-3 py-2 text-xs rounded-lg text-left transition-colors cursor-pointer ${
                          role === r
                            ? 'bg-mint/40 text-forest font-semibold'
                            : 'text-charcoal/70 hover:bg-charcoal/5'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              r === 'org_admin'
                                ? 'bg-forest'
                                : r === 'school_admin'
                                ? 'bg-peach'
                                : r === 'inspector'
                                ? 'bg-butter'
                                : 'bg-mint-dark'
                            }`}
                          />
                          <span>{roleLabels[r]}</span>
                        </div>
                        {role === r && <Check size={14} className="text-forest" />}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Notifications Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="p-2 rounded-lg hover:bg-mint/40 text-charcoal/60 hover:text-charcoal transition-colors relative cursor-pointer"
                aria-label="Notifications"
              >
                <Bell size={18} />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
              </button>

              {notificationsOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setNotificationsOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-[var(--shadow-dropdown)] border border-charcoal/8 p-3 z-50">
                    <div className="flex items-center justify-between pb-2 border-b border-charcoal/8 mb-2">
                      <span className="text-xs font-semibold text-charcoal">WASH Facility Alerts</span>
                      <span className="text-[10px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded-full font-bold">2 New</span>
                    </div>
                    <div className="space-y-2">
                      <div className="p-2 rounded-lg bg-ivory/60 border border-charcoal/5 text-xs space-y-1">
                        <div className="flex items-center gap-1.5 text-forest font-semibold">
                          <AlertCircle size={13} className="text-butter" />
                          <span>Filter Replacement Due</span>
                        </div>
                        <p className="text-charcoal/65 text-[11px]">
                          Govt. Secondary School — Tap Block B filter exceeded 90 days.
                        </p>
                      </div>
                      <div className="p-2 rounded-lg bg-ivory/60 border border-charcoal/5 text-xs space-y-1">
                        <div className="flex items-center gap-1.5 text-forest font-semibold">
                          <AlertCircle size={13} className="text-red-500" />
                          <span>Leak Reported at Handwash Station</span>
                        </div>
                        <p className="text-charcoal/65 text-[11px]">
                          Inspection ticket #402 flagged leak in junior courtyard.
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* User Profile & Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg hover:bg-mint/30 transition-colors cursor-pointer border border-transparent hover:border-charcoal/8"
              >
                <div className="w-8 h-8 rounded-full bg-forest text-ivory text-xs font-bold flex items-center justify-center">
                  {user?.avatarInitials || 'JS'}
                </div>
                <div className="text-left hidden xl:block">
                  <p className="text-xs font-semibold text-charcoal leading-none">
                    {user?.name || 'Administrator'}
                  </p>
                  <p className="text-[10px] text-charcoal/50 leading-none mt-1">
                    {user?.roleTitle || roleLabels[role]}
                  </p>
                </div>
                <ChevronDown size={14} className="text-charcoal/40" />
              </button>

              {userMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setUserMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-[var(--shadow-dropdown)] border border-charcoal/8 p-2 z-50">
                    <div className="px-3 py-2 border-b border-charcoal/6 mb-1">
                      <p className="text-xs font-semibold text-charcoal">{user?.name}</p>
                      <p className="text-[11px] text-charcoal/50 truncate">{user?.email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/settings');
                      }}
                      className="w-full text-left px-3 py-2 text-xs text-charcoal/70 hover:bg-charcoal/5 rounded-lg transition-colors cursor-pointer"
                    >
                      Account Settings
                    </button>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full text-left px-3 py-2 text-xs text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-2 transition-colors cursor-pointer mt-1"
                    >
                      <LogOut size={14} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </>
              )}
            </div>

          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pt-18 lg:pt-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
