import { useStore } from '../../../lib/store';
import { useMemo, useEffect, useState } from 'react';
import { Target, TrendingUp, AlertTriangle, ArrowRight, Building2, ShoppingBag, Settings2, Check, X } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { Link } from 'react-router-dom';

export function GrowthDashboard() {
    const {
        growthTargetRevenue,
        growthTargetGp,
        overheadTarget,
        setGrowthTargetRevenue,
        setGrowthTargetGp,
        setOverheadTarget,
        quotes,
        fetchQuotes
    } = useStore();

    const [isEditing, setIsEditing] = useState(false);
    const [editRevenue, setEditRevenue] = useState(growthTargetRevenue);
    const [editGp, setEditGp] = useState(growthTargetGp);
    const [editOverhead, setEditOverhead] = useState(overheadTarget);

    useEffect(() => {
        fetchQuotes();
    }, [fetchQuotes]);

    const metrics = useMemo(() => {
        const activeQuotes = quotes.filter(q => q.status === 'ACCEPTED');

        // Revenue YTD
        const currentRevenue = activeQuotes.reduce((sum, q) => sum + (q.finalQuotedPrice || 0), 0);
        const progressRevenue = Math.min((currentRevenue / growthTargetRevenue) * 100, 100);

        // GP Performance
        const totalGP = activeQuotes.reduce((sum, q) => {
            const cost = q.totalMaterialCost + q.totalLabourCost;
            return sum + (q.finalQuotedPrice - cost);
        }, 0);

        const currentGpPercent = currentRevenue > 0 ? (totalGP / currentRevenue) * 100 : 0;

        // Overhead Recovery
        const recoveredOverhead = activeQuotes.reduce((sum, q) => sum + (q.totalLabourCost || 0), 0);
        const overheadProgress = Math.min((recoveredOverhead / overheadTarget) * 100, 100);

        return {
            currentRevenue,
            progressRevenue,
            currentGpPercent,
            recoveredOverhead,
            overheadProgress
        };
    }, [quotes, growthTargetRevenue, overheadTarget]);

    const needsAttention = metrics.currentGpPercent < growthTargetGp && metrics.currentRevenue > 0;

    const handleSave = () => {
        setGrowthTargetRevenue(editRevenue);
        setGrowthTargetGp(editGp);
        setOverheadTarget(editOverhead);
        setIsEditing(false);
    };

    const handleCancel = () => {
        setEditRevenue(growthTargetRevenue);
        setEditGp(growthTargetGp);
        setEditOverhead(overheadTarget);
        setIsEditing(false);
    };

    return (
        <div className="max-w-6xl mx-auto space-y-12 animate-fade-in pb-24 px-4">

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-2">
                    <h2 className="text-4xl font-extrabold text-mnz-navy tracking-tight">Growth Dashboard</h2>
                    <p className="text-slate-500 text-lg">Real-time performance against your {new Date().getFullYear()} objectives.</p>
                </div>
                <div className="flex items-center gap-3">
                    {!isEditing ? (
                        <button
                            onClick={() => setIsEditing(true)}
                            className="btn-secondary h-12 px-6 flex items-center gap-2 group border-slate-200"
                        >
                            <Settings2 className="w-5 h-5 text-slate-400 group-hover:rotate-90 transition-transform duration-500" />
                            Edit Goals
                        </button>
                    ) : (
                        <div className="flex items-center gap-2 animate-fade-in">
                            <button
                                onClick={handleSave}
                                className="btn-primary h-12 px-6 bg-mnz-teal hover:bg-mnz-teal/90 shadow-md flex items-center gap-2"
                            >
                                <Check className="w-5 h-5" /> Save
                            </button>
                            <button
                                onClick={handleCancel}
                                className="btn-secondary h-12 px-4 flex items-center gap-2 border-slate-200"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                    )}
                    {!isEditing && (
                        <div className="px-5 py-2 bg-mnz-teal/10 text-mnz-teal rounded-full text-sm font-bold border border-mnz-teal/20 shadow-sm uppercase tracking-wider">
                            Target GP: {growthTargetGp}%
                        </div>
                    )}
                </div>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">

                {/* Card 1: Revenue Target */}
                <div className="card-premium p-8 relative overflow-hidden group bg-white">
                    <div className="flex justify-between items-start mb-8">
                        <div className="flex-1 mr-4">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest leading-none mb-3">Revenue Goal</p>
                            {isEditing ? (
                                <div className="space-y-2">
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-mnz-navy font-bold">£</span>
                                        <input
                                            type="number"
                                            value={editRevenue}
                                            onChange={(e) => setEditRevenue(Number(e.target.value))}
                                            className="input-primary h-12 w-full pl-8 font-black text-xl text-mnz-navy bg-mnz-surface"
                                        />
                                    </div>
                                </div>
                            ) : (
                                <h3 className="text-3xl font-black text-mnz-navy tracking-tight">
                                    £{metrics.currentRevenue.toLocaleString()}
                                    <span className="text-base font-bold text-slate-300 ml-2">/ {growthTargetRevenue.toLocaleString()}</span>
                                </h3>
                            )}
                        </div>
                        <div className="p-4 bg-mnz-blue/10 text-mnz-blue rounded-2xl group-hover:scale-110 transition-transform flex-shrink-0">
                            <Target className="w-7 h-7" />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="h-4 w-full bg-mnz-surface rounded-full overflow-hidden">
                            <div
                                className="h-full bg-mnz-blue rounded-full transition-all duration-1000 ease-out shadow-lg"
                                style={{ width: `${metrics.progressRevenue}%` }}
                            />
                        </div>
                        <p className="text-sm font-bold text-mnz-blue">{metrics.progressRevenue.toFixed(1)}% Achieved</p>
                    </div>
                </div>

                {/* Card 2: Margin Health */}
                <div className="card-premium p-8 group bg-white">
                    <div className="flex justify-between items-start mb-8">
                        <div className="flex-1 mr-4">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest leading-none mb-3">Net Margin Target</p>
                            {isEditing ? (
                                <div className="space-y-2">
                                    <div className="relative">
                                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-mnz-navy font-bold">%</span>
                                        <input
                                            type="number"
                                            value={editGp}
                                            onChange={(e) => setEditGp(Number(e.target.value))}
                                            className="input-primary h-12 w-full pr-8 font-black text-xl text-mnz-navy bg-mnz-surface"
                                        />
                                    </div>
                                </div>
                            ) : (
                                <h3 className={cn(
                                    "text-4xl font-black tracking-tight",
                                    metrics.currentGpPercent >= growthTargetGp ? "text-mnz-teal" : "text-mnz-coral"
                                )}>
                                    {metrics.currentGpPercent.toFixed(1)}%
                                </h3>
                            )}
                        </div>
                        <div className={cn(
                            "p-4 rounded-2xl transition-all group-hover:scale-110 flex-shrink-0",
                            metrics.currentGpPercent >= growthTargetGp ? "bg-mnz-teal/10 text-mnz-teal" : "bg-mnz-coral/10 text-mnz-coral"
                        )}>
                            <TrendingUp className="w-7 h-7" />
                        </div>
                    </div>
                    <p className="text-sm font-medium text-slate-500 leading-relaxed">
                        Performance across all <span className="text-mnz-navy font-bold">accepted</span> jobs.
                    </p>
                </div>

                {/* Card 3: Overhead Recovery */}
                <div className="card-premium p-8 group bg-white">
                    <div className="flex justify-between items-start mb-8">
                        <div className="flex-1 mr-4">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest leading-none mb-3">Overhead Goal</p>
                            {isEditing ? (
                                <div className="space-y-2">
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-mnz-navy font-bold">£</span>
                                        <input
                                            type="number"
                                            value={editOverhead}
                                            onChange={(e) => setEditOverhead(Number(e.target.value))}
                                            className="input-primary h-12 w-full pl-8 font-black text-xl text-mnz-navy bg-mnz-surface"
                                        />
                                    </div>
                                </div>
                            ) : (
                                <h3 className="text-3xl font-black text-mnz-navy tracking-tight">
                                    £{metrics.recoveredOverhead.toLocaleString()}
                                </h3>
                            )}
                        </div>
                        <div className="p-4 bg-mnz-navy/5 text-mnz-navy rounded-2xl group-hover:scale-110 transition-transform flex-shrink-0">
                            <Building2 className="w-7 h-7" />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="h-4 w-full bg-mnz-surface rounded-full overflow-hidden">
                            <div
                                className="h-full bg-mnz-navy rounded-full transition-all duration-1000 ease-out shadow-lg"
                                style={{ width: `${metrics.overheadProgress}%` }}
                            />
                        </div>
                        <p className="text-sm font-bold text-mnz-navy">of £{overheadTarget.toLocaleString()} Fixed Costs</p>
                    </div>
                </div>
            </div>

            {/* Accountant Call to Action */}
            {needsAttention && (
                <div className="bg-mnz-navy rounded-[2.5rem] p-10 flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-mnz-blue/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
                    <div className="flex gap-6 relative z-10">
                        <div className="p-5 bg-mnz-coral rounded-3xl shadow-xl h-fit text-white">
                            <AlertTriangle className="w-10 h-10" />
                        </div>
                        <div className="space-y-2">
                            <h3 className="text-2xl font-bold text-white tracking-tight">Margin Slippage Detected</h3>
                            <p className="text-slate-300 max-w-xl text-lg leading-relaxed">
                                Your current margin <span className="text-mnz-coral font-black">{metrics.currentGpPercent.toFixed(1)}%</span> is tracking below your {growthTargetGp}% target.
                                We recommend a rate review to protect your bottom line.
                            </p>
                        </div>
                    </div>
                    <button className="btn-coral h-14 px-10 text-lg shadow-coral relative z-10 whitespace-nowrap">
                        Book Rate Review
                    </button>
                </div>
            )}

            {/* Recent Successes */}
            <div className="space-y-6">
                <div className="flex justify-between items-end">
                    <h3 className="text-2xl font-bold text-mnz-navy flex items-center gap-3">
                        <span className="w-3 h-3 rounded-full bg-mnz-teal shadow-[0_0_12px_rgba(147,233,190,0.6)] animate-pulse"></span>
                        Recent Wins
                    </h3>
                    <Link to="/quotes" className="text-mnz-blue font-bold hover:underline flex items-center gap-1 group">
                        View All Quotes <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </Link>
                </div>

                <div className="card-premium overflow-hidden bg-white border-0">
                    {quotes.filter(q => q.status === 'ACCEPTED').length === 0 ? (
                        <div className="p-20 text-center space-y-4">
                            <div className="w-20 h-20 bg-mnz-surface rounded-full flex items-center justify-center mx-auto text-slate-300">
                                <ShoppingBag className="w-10 h-10" />
                            </div>
                            <div className="space-y-1">
                                <p className="text-lg font-bold text-mnz-navy">No wins yet</p>
                                <p className="text-slate-500">Quotes marked as 'ACCEPTED' will appear here.</p>
                            </div>
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-50">
                            {quotes.filter(q => q.status === 'ACCEPTED').slice(0, 5).map(quote => (
                                <Link key={quote.id} to={`/quotes`} className="p-6 flex justify-between items-center hover:bg-mnz-surface/50 transition-all group">
                                    <div className="flex items-center gap-5">
                                        <div className="w-12 h-12 bg-mnz-teal/10 text-mnz-teal rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                            <TrendingUp className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <p className="text-xl font-bold text-mnz-navy">{quote.clientName || 'Unknown Client'}</p>
                                            <p className="text-sm font-bold text-slate-400 mt-1 uppercase tracking-widest">{new Date(quote.createdAt).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-2xl font-black text-mnz-navy">£{quote.finalQuotedPrice?.toLocaleString()}</p>
                                        <p className="text-sm font-bold text-mnz-teal mt-1">
                                            {((quote.finalQuotedPrice - (quote.totalMaterialCost + quote.totalLabourCost)) / quote.finalQuotedPrice * 100).toFixed(1)}% GP
                                        </p>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
