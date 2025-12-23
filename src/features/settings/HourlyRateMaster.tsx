import { useState } from 'react';
import { useStore } from '../../lib/store';
import { Lock, Save, AlertTriangle, PoundSterling, Unlock } from 'lucide-react';
import { cn } from '../../lib/utils';

export function HourlyRateMaster() {
    const { hourlyRate, setHourlyRate, overheadTarget, setOverheadTarget } = useStore();

    const [isUnlocked, setIsUnlocked] = useState(false);
    const [rateInput, setRateInput] = useState(hourlyRate);
    const [overheadInput, setOverheadInput] = useState(overheadTarget);

    const handleSave = () => {
        setHourlyRate(Number(rateInput));
        setOverheadTarget(Number(overheadInput));
        setIsUnlocked(false);
    };

    return (
        <div className="space-y-8 animate-fade-in max-w-4xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Configuration</h2>
                    <p className="text-slate-500 mt-1">Manage the core financial levers of your business.</p>
                </div>
                <button
                    onClick={() => setIsUnlocked(!isUnlocked)}
                    className={cn(
                        "text-sm font-semibold flex items-center gap-2 px-4 py-2 rounded-lg transition-all border shadow-sm",
                        isUnlocked
                            ? "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100"
                            : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                    )}
                >
                    {isUnlocked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                    {isUnlocked ? 'Unlocked for Editing' : 'Settings Locked'}
                </button>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                {/* Card 1: Hourly Rate */}
                <div className="card-premium p-8 relative overflow-hidden group">
                    <div className="absolute -right-6 -top-6 p-4 opacity-5 group-hover:opacity-10 transition-opacity duration-500">
                        <PoundSterling className="w-32 h-32 text-slate-900" />
                    </div>

                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600 border border-emerald-100">
                                <PoundSterling className="w-6 h-6" />
                            </div>
                            <h3 className="text-lg font-bold text-slate-900">Burdened Hourly Rate</h3>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                                    Your "Secret Sauce" Rate
                                </label>
                                <div className="relative group/input">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-medium text-lg transition-colors group-focus-within/input:text-emerald-500">£</span>
                                    <input
                                        type="number"
                                        value={rateInput}
                                        onChange={(e) => setRateInput(Number(e.target.value))}
                                        disabled={!isUnlocked}
                                        className={cn(
                                            "w-full bg-slate-50 border border-slate-200 rounded-xl py-4 pl-10 pr-4 text-2xl font-bold text-slate-900 transition-all outline-none",
                                            isUnlocked
                                                ? "focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 bg-white shadow-sm"
                                                : "opacity-60 cursor-not-allowed"
                                        )}
                                    />
                                </div>
                                <p className="text-sm text-slate-500 mt-3 leading-relaxed">
                                    This rate must recover all annual overheads plus your target base salary before any profit is added.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Card 2: Annual Overheads */}
                <div className="card-premium p-8 relative overflow-hidden">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-3 bg-blue-50 rounded-xl text-blue-600 border border-blue-100">
                            <AlertTriangle className="w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-900">Total Fixed Costs</h3>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                                Annual Overhead Target
                            </label>
                            <div className="relative group/input">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-medium text-lg transition-colors group-focus-within/input:text-blue-500">£</span>
                                <input
                                    type="number"
                                    value={overheadInput}
                                    onChange={(e) => setOverheadInput(Number(e.target.value))}
                                    disabled={!isUnlocked}
                                    className={cn(
                                        "w-full bg-slate-50 border border-slate-200 rounded-xl py-4 pl-10 pr-4 text-2xl font-bold text-slate-900 transition-all outline-none",
                                        isUnlocked
                                            ? "focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white shadow-sm"
                                            : "opacity-60 cursor-not-allowed"
                                    )}
                                />
                            </div>
                        </div>

                        {isUnlocked && (
                            <div className="bg-amber-50/50 border border-amber-200/60 rounded-xl p-4 flex gap-3 text-amber-800 text-sm animate-fade-in">
                                <AlertTriangle className="w-5 h-5 shrink-0 text-amber-500" />
                                <p className="font-medium">Warning: Modifying this value will instantly affect the minimum selling price of all future quotes.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {isUnlocked && (
                <div className="flex justify-end pt-4 animate-slide-up">
                    <button
                        onClick={handleSave}
                        className="btn-primary transform hover:scale-105 shadow-xl shadow-emerald-500/10 bg-emerald-600 hover:bg-emerald-700 text-white border-0 px-8 py-3 h-auto text-base"
                    >
                        <Save className="w-5 h-5 mr-2" />
                        Save Changes
                    </button>
                </div>
            )}
        </div>
    );
}
