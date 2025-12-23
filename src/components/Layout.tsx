import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, FileText, Settings, Calculator, Activity, ShieldCheck } from 'lucide-react';
import { cn } from '../lib/utils';

export function Layout() {
    const location = useLocation();

    const navItems = [
        { href: '/', icon: LayoutDashboard, label: 'Dashboard' },
        { href: '/quote/new', icon: Calculator, label: 'New Quote' },
        { href: '/quotes', icon: FileText, label: 'Quotes' },
        { href: '/growth', icon: Activity, label: 'Growth' },
        { href: '/settings', icon: Settings, label: 'Settings' },
    ];

    return (
        <div className="min-h-screen bg-slate-50/50 flex flex-col md:flex-row font-sans">
            {/* Sidebar (Desktop) / Bottom Nav (Mobile) */}
            <nav className="z-50 shrink-0 
        fixed bottom-0 w-full md:static md:w-72 md:h-screen
        bg-slate-900 text-slate-400
        border-t md:border-t-0 md:border-r border-slate-800
        flex md:flex-col justify-around md:justify-start 
        p-2 md:p-6 gap-1 md:gap-2
        shadow-2xl md:shadow-none transition-all duration-300
      ">
                {/* Brand */}
                <div className="hidden md:flex items-center gap-3 px-4 py-8 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 shadow-glow">
                        <ShieldCheck className="w-6 h-6 text-emerald-400" />
                    </div>
                    <div>
                        <h1 className="font-bold text-xl text-slate-100 tracking-tight leading-none">SMP</h1>
                        <p className="text-[10px] font-medium text-slate-500 uppercase tracking-wider mt-1">Margin Protector</p>
                    </div>
                </div>

                {/* Nav Items */}
                {navItems.map((item) => {
                    const isActive = location.pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            to={item.href}
                            className={cn(
                                "group flex flex-col md:flex-row items-center md:gap-3 p-2 md:px-4 md:py-3.5 rounded-xl transition-all duration-200 ease-out relative overflow-hidden",
                                isActive
                                    ? "text-white bg-slate-800 shadow-inner"
                                    : "hover:bg-slate-800/40 hover:text-slate-200"
                            )}
                        >
                            {/* Active Indicator Line */}
                            {isActive && (
                                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-emerald-400 rounded-r-full shadow-glow hidden md:block" />
                            )}

                            <item.icon className={cn(
                                "w-6 h-6 md:w-5 md:h-5 transition-transform duration-300 group-hover:scale-110",
                                isActive ? "text-emerald-400" : "text-slate-500 group-hover:text-slate-300"
                            )} />
                            <span className="text-[10px] md:text-sm font-medium mt-1 md:mt-0 z-10">{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            {/* Main Content Area */}
            <main className="flex-1 pb-24 md:pb-0 overflow-y-auto scroll-smooth">
                <div className="p-4 md:p-8 max-w-6xl mx-auto w-full">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
