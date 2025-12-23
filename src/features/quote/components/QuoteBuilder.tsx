import { useState, useEffect } from 'react';
import { useStore } from '../../../lib/store';
import { useQuoteCalculator } from '../../../hooks/useQuoteCalculator';
import type { QuoteItem, Contact, CalculationResult } from '../../../types';
import { Plus, Trash2, ArrowRight, ArrowLeft, TrendingUp, AlertCircle, CheckCircle2, ShoppingCart, UserPlus, Info, X } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { useNavigate, useParams } from 'react-router-dom';

export function QuoteBuilder() {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEdit = !!id;
    const { addQuote, updateQuote, growthTargetGp } = useStore();
    const { calculateTotals, hourlyRate } = useQuoteCalculator();

    // --- State ---
    const [step, setStep] = useState(1);
    const [selectedClient, setSelectedClient] = useState<Contact | null>(null);
    const [items, setItems] = useState<QuoteItem[]>([
        { id: '1', heading: 'General Labour', labourHours: 0, materialCost: 0 }
    ]);
    const [targetGp, setTargetGp] = useState(growthTargetGp);
    const [finalPriceInput, setFinalPriceInput] = useState<number | ''>('');

    const [contacts, setContacts] = useState<Contact[]>([]);
    const [isLoadingContacts, setIsLoadingContacts] = useState(false);

    // New Client State
    const [isClientModalOpen, setIsClientModalOpen] = useState(false);
    const [newClientName, setNewClientName] = useState('');
    const [newClientContact, setNewClientContact] = useState('');
    const [newClientEmail, setNewClientEmail] = useState('');
    const [isCreatingClient, setIsCreatingClient] = useState(false);

    // --- Derived State ---
    const totals: CalculationResult = calculateTotals(items, targetGp);
    const finalPrice = finalPriceInput === '' ? totals.minSellingPrice : Number(finalPriceInput);
    const profitDelta = finalPrice - totals.minSellingPrice;
    const isProfitLoss = profitDelta < -0.01;

    // --- Effects ---
    const fetchContacts = async () => {
        setIsLoadingContacts(true);
        try {
            const res = await fetch('/api/contacts');
            const json = await res.json();
            if (json.data) {
                setContacts(json.data);
                return json.data;
            }
        } catch (err) {
            console.error("Failed to load contacts", err);
        } finally {
            setIsLoadingContacts(false);
        }
        return null;
    };

    const fetchQuote = async () => {
        if (!id) return;
        try {
            const res = await fetch(`/api/quotes/${id}`);
            const json = await res.json();
            if (json.success) {
                const q = json.data;
                setItems(q.items);
                setTargetGp(q.targetGpPercent);
                setFinalPriceInput(q.finalQuotedPrice);
                // We'll need to set the selected client once contacts are loaded
                return q;
            }
        } catch (err) {
            console.error("Failed to load quote", err);
        }
    };

    useEffect(() => {
        const load = async () => {
            // Reset state first to prevent data leak from previous edit sessions
            setStep(1);
            setSelectedClient(null);
            setItems([{ id: '1', heading: 'General Labour', labourHours: 0, materialCost: 0 }]);
            setFinalPriceInput('');
            setTargetGp(growthTargetGp);

            const loadedContacts = await fetchContacts();

            if (id) {
                const quoteData = await fetchQuote();
                if (quoteData && loadedContacts) {
                    const client = loadedContacts.find((c: any) => c.id === quoteData.clientId);
                    if (client) setSelectedClient(client);
                }
            }
        };
        load();
    }, [id]);

    // --- Handlers ---
    const handleCreateClient = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newClientName) return;

        setIsCreatingClient(true);
        try {
            const res = await fetch('/api/contacts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: newClientName,
                    contactPerson: newClientContact,
                    email: newClientEmail
                })
            });
            const json = await res.json();
            if (json.success) {
                const createdClient = json.data;
                await fetchContacts();
                setSelectedClient(createdClient);
                setIsClientModalOpen(false);
                setNewClientName('');
                setNewClientContact('');
                setNewClientEmail('');
            }
        } catch (err) {
            console.error("Failed to create client", err);
            alert("Error creating client");
        } finally {
            setIsCreatingClient(false);
        }
    };
    const addItem = () => {
        setItems([
            ...items,
            { id: Math.random().toString(36).substring(7), heading: '', labourHours: 0, materialCost: 0 }
        ]);
    };

    const removeItem = (id: string) => {
        if (items.length > 1) {
            setItems(items.filter(i => i.id !== id));
        }
    };

    const updateItem = (id: string, field: keyof QuoteItem, value: any) => {
        setItems(items.map(item =>
            item.id === id ? { ...item, [field]: value } : item
        ));
    };

    const handleSave = async () => {
        if (!selectedClient) return alert("Please select a client");

        const quoteData = {
            id: isEdit ? id : Math.random().toString(36).substring(7),
            clientId: selectedClient.id,
            clientName: selectedClient.name,
            status: isEdit ? 'DRAFT' : 'DRAFT',
            items,
            targetGpPercent: targetGp,
            totalLabourHours: items.reduce((s, i) => s + i.labourHours, 0),
            totalLabourCost: totals.totalLabourCost,
            totalMaterialCost: totals.totalMaterialCost,
            minSellingPrice: totals.minSellingPrice,
            finalQuotedPrice: finalPrice,
            profitDelta,
            createdAt: new Date().toISOString() // Let's just update the 'last modified' effectively here, or fetch old if we really cared. 
        };

        if (isEdit) {
            await updateQuote(quoteData);
        } else {
            await addQuote(quoteData);
        }

        navigate('/quotes');
    };

    const nextStep = () => {
        if (step === 1 && !selectedClient) {
            alert("Please pick a client first.");
            return;
        }
        setStep(s => Math.min(s + 1, 3));
    };

    const prevStep = () => setStep(s => Math.max(s - 1, 1));

    return (
        <div className="max-w-4xl mx-auto space-y-12 animate-fade-in pb-24 px-4 pt-4">

            {/* Header / Progress */}
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-4xl font-extrabold text-mnz-navy tracking-tight">
                            {isEdit ? "Refining " + (selectedClient?.name || "Quote") : (
                                <>
                                    {step === 1 && "Who's it for?"}
                                    {step === 2 && "What are we building?"}
                                    {step === 3 && "How much will it cost?"}
                                </>
                            )}
                        </h2>
                        <p className="text-slate-500 mt-2 text-lg">
                            {isEdit ? "Update your costings and review margins." : (
                                <>
                                    {step === 1 && "Start by choosing a client from your list."}
                                    {step === 2 && "Describe the work and materials involved."}
                                    {step === 3 && "Review your margins and set the final price."}
                                </>
                            )}
                        </p>
                    </div>
                </div>

                {/* Progressive Bar */}
                <div className="flex gap-2 h-1.5 w-full bg-slate-200/50 rounded-full overflow-hidden">
                    <div className={cn("step-indicator bg-mnz-blue", step >= 1 ? "w-1/3" : "w-0")} />
                    <div className={cn("step-indicator bg-mnz-blue", step >= 2 ? "w-1/3" : "w-0")} />
                    <div className={cn("step-indicator bg-mnz-blue", step >= 3 ? "w-1/3" : "w-0")} />
                </div>
            </div>

            <div className="min-h-[400px]">
                {/* Step 1: Client Selection */}
                {step === 1 && (
                    <div className="animate-slide-up space-y-6">
                        <div className="card-premium p-8 text-center space-y-6 bg-white/50 border border-white">
                            <div className="w-20 h-20 bg-mnz-blue/10 rounded-3xl flex items-center justify-center mx-auto text-mnz-blue">
                                <UserPlus className="w-10 h-10" />
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-2xl font-bold text-mnz-navy">Select a Client</h3>
                                <button
                                    onClick={() => setIsClientModalOpen(true)}
                                    className="text-mnz-coral font-bold text-sm hover:underline"
                                >
                                    + Add New Client
                                </button>
                            </div>

                            <div className="relative max-w-md mx-auto">
                                {isLoadingContacts ? (
                                    <div className="h-14 flex items-center justify-center text-slate-400 animate-pulse">
                                        Loading your clients...
                                    </div>
                                ) : (
                                    <select
                                        className="input-primary w-full appearance-none bg-no-repeat bg-[right_1.5rem_center] cursor-pointer text-center font-bold text-mnz-navy"
                                        style={{ backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%2314233C' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")` }}
                                        onChange={(e) => setSelectedClient(contacts.find(c => c.id === e.target.value) || null)}
                                        value={selectedClient?.id || ''}
                                    >
                                        <option value="">Choose someone...</option>
                                        {contacts.map(c => (
                                            <option key={c.id} value={c.id}>{c.name}</option>
                                        ))}
                                    </select>
                                )}
                            </div>

                            {selectedClient && (
                                <div className="text-mnz-blue font-medium animate-fade-in flex items-center justify-center gap-2">
                                    <CheckCircle2 className="w-5 h-5" />
                                    Perfect, let's build a quote for {selectedClient.name}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Step 2: Line Items */}
                {step === 2 && (
                    <div className="animate-slide-up space-y-8">
                        <div className="flex items-center justify-between">
                            <h3 className="text-2xl font-bold text-mnz-navy flex items-center gap-3">
                                <ShoppingCart className="w-6 h-6 text-mnz-coral" />
                                Quote Items
                            </h3>
                            <button
                                onClick={addItem}
                                className="btn-secondary h-12 hover:bg-mnz-navy hover:text-white transition-all group px-6"
                            >
                                <Plus className="w-5 h-5 mr-1 group-hover:scale-110 transition-transform" />
                                Add Item
                            </button>
                        </div>

                        <div className="space-y-4">
                            {items.map((item) => (
                                <div key={item.id} className="card-premium grid md:grid-cols-12 gap-6 items-end relative group hover:ring-2 hover:ring-mnz-blue/20">
                                    <div className="md:col-span-6 space-y-2">
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Description</label>
                                        <input
                                            type="text"
                                            placeholder="What's this for?"
                                            className="input-primary"
                                            value={item.heading}
                                            onChange={(e) => updateItem(item.id, 'heading', e.target.value)}
                                        />
                                    </div>
                                    <div className="md:col-span-3 space-y-2">
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Materials (£)</label>
                                        <input
                                            type="number"
                                            placeholder="0.00"
                                            className="input-primary font-bold text-mnz-navy"
                                            value={item.materialCost || ''}
                                            onChange={(e) => updateItem(item.id, 'materialCost', Number(e.target.value))}
                                        />
                                    </div>
                                    <div className="md:col-span-3 space-y-2">
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Labour (Hrs)</label>
                                        <input
                                            type="number"
                                            placeholder="0"
                                            className="input-primary font-bold text-mnz-navy"
                                            value={item.labourHours || ''}
                                            onChange={(e) => updateItem(item.id, 'labourHours', Number(e.target.value))}
                                        />
                                    </div>

                                    {items.length > 1 && (
                                        <button
                                            onClick={() => removeItem(item.id)}
                                            className="absolute -top-3 -right-3 bg-white rounded-full p-2.5 shadow-md border border-slate-100 text-slate-400 hover:text-mnz-coral hover:border-mnz-coral/50 opacity-0 group-hover:opacity-100 transition-all scale-90 hover:scale-100"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>

                        <div className="bg-mnz-blue/5 border border-mnz-blue/10 rounded-3xl p-6 flex flex-wrap justify-between items-center gap-4">
                            <div className="flex gap-8">
                                <div>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Total Materials</p>
                                    <p className="text-2xl font-bold text-mnz-navy">£{totals.totalMaterialCost.toLocaleString('en-GB', { minimumFractionDigits: 2 })}</p>
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Total Labour</p>
                                    <p className="text-2xl font-bold text-mnz-navy">{items.reduce((s, i) => s + i.labourHours, 0)} hrs</p>
                                </div>
                            </div>
                            <div className="text-mnz-blue flex items-center gap-2 font-medium">
                                <Info className="w-4 h-4" />
                                Labour at £{hourlyRate}/hr
                            </div>
                        </div>
                    </div>
                )}

                {/* Step 3: Calculation & Summary */}
                {step === 3 && (
                    <div className="animate-slide-up space-y-8">
                        <div className="grid md:grid-cols-2 gap-8">
                            {/* Margin Slider */}
                            <div className="card-premium space-y-8">
                                <div>
                                    <div className="flex justify-between items-end mb-6">
                                        <h3 className="text-xl font-bold text-mnz-navy">Gross Profit Margin</h3>
                                        <span className="text-4xl font-black text-mnz-teal">{targetGp}%</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="5"
                                        max="90"
                                        step="1"
                                        value={targetGp}
                                        onChange={(e) => setTargetGp(Number(e.target.value))}
                                        className="w-full h-3 bg-mnz-surface rounded-full appearance-none cursor-pointer accent-mnz-teal hover:accent-mnz-teal/80 transition-all border border-slate-100"
                                    />
                                    <div className="flex justify-between mt-3 text-xs font-bold text-slate-400 tracking-widest">
                                        <span>LOW</span>
                                        <span>DYNAMIC PRICING</span>
                                        <span>HIGH</span>
                                    </div>
                                </div>

                                <div className="space-y-4 pt-4 border-t border-slate-50">
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Pricing Strategy</p>
                                    <div className="flex items-center gap-3 p-4 bg-mnz-surface rounded-2xl">
                                        <TrendingUp className="w-6 h-6 text-mnz-blue" />
                                        <p className="text-sm font-medium text-slate-600 leading-relaxed">
                                            Aiming for <span className="text-mnz-navy font-bold">{targetGp}%</span> GP ensures you cover overheads and maintain growth.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Final Price Block */}
                            <div className="bg-mnz-navy rounded-4xl p-10 text-white shadow-2xl shadow-mnz-navy/20 flex flex-col justify-between">
                                <div className="space-y-6">
                                    <div className="space-y-1">
                                        <p className="text-xs font-bold text-slate-400 capitalize tracking-widest">Minimum Recommended Price</p>
                                        <p className="text-5xl font-black tracking-tighter">
                                            £{totals.minSellingPrice.toLocaleString('en-GB', { minimumFractionDigits: 2 })}
                                        </p>
                                    </div>

                                    <div className="space-y-4 bg-white/5 rounded-3xl p-6 border border-white/5">
                                        <label className="text-xs font-bold text-slate-300 uppercase tracking-widest">Your Final Price</label>
                                        <div className="relative">
                                            <span className="absolute left-0 top-1/2 -translate-y-1/2 text-3xl font-bold text-mnz-blue">£</span>
                                            <input
                                                type="number"
                                                value={finalPriceInput}
                                                placeholder={totals.minSellingPrice.toFixed(2)}
                                                onChange={(e) => setFinalPriceInput(e.target.value === '' ? '' : Number(e.target.value))}
                                                className="w-full bg-transparent border-none rounded-none py-2 pl-8 text-4xl font-extrabold text-white placeholder-white/20 focus:ring-0"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Status Badge */}
                                <div className="mt-8 pt-8 border-t border-white/5">
                                    {Math.abs(profitDelta) > 0.01 && (
                                        <div className={cn(
                                            "flex items-center gap-3 animate-fade-in",
                                            isProfitLoss ? "text-mnz-coral" : "text-mnz-teal"
                                        )}>
                                            <AlertCircle className="w-6 h-6 shrink-0" />
                                            <div className="text-sm leading-tight">
                                                {isProfitLoss ? (
                                                    <span>Warning: You're <span className="font-bold">underquoting</span> by £{Math.abs(profitDelta).toFixed(2)}</span>
                                                ) : (
                                                    <span>Great: You're capturing <span className="font-bold">£{Math.abs(profitDelta).toFixed(2)} extra profit</span></span>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Sticky Navigation Footer */}
            <div className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md border-t border-slate-100 p-6 z-50">
                <div className="max-w-4xl mx-auto flex justify-between items-center gap-4">
                    <button
                        onClick={prevStep}
                        disabled={step === 1}
                        className={cn(
                            "btn-secondary h-14 px-10 transition-all",
                            step === 1 ? "opacity-0 pointer-events-none" : "opacity-100"
                        )}
                    >
                        <ArrowLeft className="w-5 h-5 mr-2" /> Back
                    </button>

                    <div className="hidden md:flex flex-col items-center">
                        <span className="text-[10px] font-black text-slate-400 tracking-[0.2em] mb-1 uppercase">Step {step} of 3</span>
                        <div className="text-mnz-navy font-bold text-sm">
                            {step === 1 && "Client Details"}
                            {step === 2 && "Cost Breakdown"}
                            {step === 3 && "Final Review"}
                        </div>
                    </div>

                    {step < 3 ? (
                        <button
                            onClick={nextStep}
                            className="btn-primary h-14 px-12 group shadow-xl shadow-mnz-navy/10"
                        >
                            Next Step <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                        </button>
                    ) : (
                        <button
                            onClick={handleSave}
                            className="btn-coral h-14 px-12 shadow-xl shadow-mnz-coral/20"
                        >
                            {isEdit ? "Update Quote" : "Create Quote"} <CheckCircle2 className="w-5 h-5 ml-2" />
                        </button>
                    )}
                </div>
            </div>
            {/* Client Creation Modal */}
            {isClientModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div
                        className="absolute inset-0 bg-mnz-navy/40 backdrop-blur-sm animate-fade-in"
                        onClick={() => setIsClientModalOpen(false)}
                    />
                    <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md relative z-10 animate-slide-up overflow-hidden">
                        <div className="p-8 space-y-6">
                            <div className="flex justify-between items-center">
                                <h3 className="text-2xl font-bold text-mnz-navy">New Client</h3>
                                <button
                                    onClick={() => setIsClientModalOpen(false)}
                                    className="p-2 hover:bg-mnz-surface rounded-full transition-colors"
                                >
                                    <X className="w-6 h-6 text-slate-400" />
                                </button>
                            </div>

                            <form onSubmit={handleCreateClient} className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Company Name</label>
                                    <input
                                        autoFocus
                                        required
                                        type="text"
                                        className="input-primary"
                                        placeholder="e.g. Acme Corp"
                                        value={newClientName}
                                        onChange={(e) => setNewClientName(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Contact Person</label>
                                    <input
                                        type="text"
                                        className="input-primary"
                                        placeholder="e.g. John Smith"
                                        value={newClientContact}
                                        onChange={(e) => setNewClientContact(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Email Address</label>
                                    <input
                                        type="email"
                                        className="input-primary"
                                        placeholder="e.g. john@acme.com"
                                        value={newClientEmail}
                                        onChange={(e) => setNewClientEmail(e.target.value)}
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={isCreatingClient || !newClientName}
                                    className="w-full btn-primary h-14 bg-mnz-coral hover:shadow-coral active:scale-95 transition-all"
                                >
                                    {isCreatingClient ? "Creating..." : "Create Client"}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
