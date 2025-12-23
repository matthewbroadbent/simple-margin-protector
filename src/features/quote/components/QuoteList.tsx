import { useEffect } from 'react';
import { useStore } from '../../../lib/store';
import { ShoppingBag, Calendar, ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { cn } from '../../../lib/utils';

export function QuoteList() {
    const navigate = useNavigate();
    const { quotes, fetchQuotes, updateQuoteStatus } = useStore();

    useEffect(() => {
        fetchQuotes();
    }, [fetchQuotes]);

    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-fade-in pb-24 px-4">
            <div className="flex justify-between items-end">
                <div>
                    <h2 className="text-4xl font-extrabold text-mnz-navy tracking-tight">Your Quotes</h2>
                    <p className="text-slate-500 mt-2 text-lg">Manage and track your active proposals.</p>
                </div>
                <Link to="/quote/new" className="btn-coral h-12 px-8 flex items-center gap-2 shadow-coral hover:scale-105 transition-transform">
                    <ShoppingBag className="w-5 h-5" />
                    New Quote
                </Link>
            </div>

            <div className="grid gap-4">
                {quotes.length === 0 ? (
                    <div className="card-premium p-16 text-center space-y-4 bg-white/50 border-dashed border-2">
                        <div className="w-20 h-20 bg-mnz-surface rounded-full flex items-center justify-center mx-auto text-slate-300">
                            <ShoppingBag className="w-10 h-10" />
                        </div>
                        <div className="space-y-1">
                            <h3 className="text-xl font-bold text-mnz-navy">No quotes found</h3>
                            <p className="text-slate-500">Create your first quote to start tracking your margins.</p>
                        </div>
                        <Link to="/quote/new" className="btn-primary inline-flex mt-4">
                            Get Started
                        </Link>
                    </div>
                ) : (
                    quotes.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(quote => (
                        <div
                            key={quote.id}
                            onClick={() => navigate(`/quote/edit/${quote.id}`)}
                            className="card-premium p-6 group hover:ring-2 hover:ring-mnz-blue/20 transition-all bg-white relative overflow-hidden cursor-pointer"
                        >
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                <div className="flex items-start gap-4">
                                    <div className={cn(
                                        "w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 mt-1",
                                        quote.status === 'ACCEPTED' ? "bg-mnz-teal/10 text-mnz-teal" : "bg-mnz-coral/10 text-mnz-coral"
                                    )}>
                                        {quote.status === 'ACCEPTED' ? <CheckCircle2 className="w-6 h-6" /> : <Clock className="w-6 h-6" />}
                                    </div>
                                    <div className="space-y-1">
                                        <h4 className="text-xl font-bold text-mnz-navy group-hover:text-mnz-blue transition-colors">
                                            {quote.clientName || 'Untitled Project'}
                                        </h4>
                                        <div className="flex items-center gap-4 text-sm text-slate-400 font-medium">
                                            <span className="flex items-center gap-1">
                                                <Calendar className="w-4 h-4" />
                                                {new Date(quote.createdAt).toLocaleDateString('en-GB', {
                                                    day: '2-digit',
                                                    month: '2-digit',
                                                    year: '2-digit'
                                                })}
                                            </span>
                                            <span className={cn(
                                                "px-3 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider",
                                                quote.status === 'ACCEPTED' ? "bg-mnz-teal/10 text-mnz-teal" : "bg-mnz-coral/10 text-mnz-coral"
                                            )}>
                                                {quote.status}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between md:justify-end gap-12 bg-mnz-surface/30 md:bg-transparent p-4 md:p-0 rounded-2xl">
                                    {quote.status === 'DRAFT' && (
                                        <button
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                updateQuoteStatus(quote.id, 'ACCEPTED');
                                            }}
                                            className="btn-coral px-6 py-2 h-auto text-sm shadow-sm hover:scale-105 transition-transform"
                                        >
                                            Accept Quote
                                        </button>
                                    )}
                                    <div className="text-left md:text-right">
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Total Price</p>
                                        <p className="text-2xl font-black text-mnz-navy">£{quote.finalQuotedPrice?.toLocaleString()}</p>
                                    </div>
                                    <div className="text-left md:text-right">
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Profitability</p>
                                        <p className={cn(
                                            "text-lg font-bold",
                                            quote.profitDelta >= 0 ? "text-mnz-teal" : "text-mnz-coral"
                                        )}>
                                            {((quote.finalQuotedPrice - (quote.totalMaterialCost + quote.totalLabourCost)) / quote.finalQuotedPrice * 100).toFixed(1)}% GP
                                        </p>
                                    </div>
                                    <div className="hidden md:block">
                                        <div className="w-10 h-10 rounded-full border border-slate-100 flex items-center justify-center group-hover:bg-mnz-navy group-hover:text-white transition-all">
                                            <ArrowRight className="w-5 h-5" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
