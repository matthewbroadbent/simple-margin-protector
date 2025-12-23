import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AppState {
    // Quote Data
    quotes: any[];
    fetchQuotes: () => Promise<void>;
    addQuote: (quote: any) => Promise<void>;
    updateQuote: (quote: any) => Promise<void>;
    updateQuoteStatus: (id: string, status: string) => Promise<void>;

    // Master Data
    hourlyRate: number;
    setHourlyRate: (rate: number) => void;
    overheadTarget: number;
    setOverheadTarget: (target: number) => void;

    // Growth Data
    growthTargetRevenue: number;
    setGrowthTargetRevenue: (target: number) => void;
    growthTargetGp: number;
    setGrowthTargetGp: (target: number) => void;
}

export const useStore = create<AppState>()(
    persist(
        (set) => ({
            quotes: [],

            fetchQuotes: async () => {
                try {
                    const res = await fetch('/api/quotes');
                    const json = await res.json();
                    if (json.data) set({ quotes: json.data });
                } catch (err) {
                    console.error("Failed to fetch quotes", err);
                }
            },

            addQuote: async (quote) => {
                // Optimistic update
                set((state) => ({ quotes: [...state.quotes, quote] }));

                try {
                    await fetch('/api/quotes', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(quote)
                    });
                } catch (err) {
                    console.error("Failed to persist quote", err);
                }
            },

            updateQuote: async (quote) => {
                // Optimistic update
                set((state) => ({
                    quotes: state.quotes.map(q => q.id === quote.id ? quote : q)
                }));

                try {
                    await fetch(`/api/quotes/${quote.id}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(quote)
                    });
                } catch (err) {
                    console.error("Failed to update quote", err);
                }
            },

            updateQuoteStatus: async (id, status) => {
                // Optimistic update
                set((state) => ({
                    quotes: state.quotes.map(q => q.id === id ? { ...q, status } : q)
                }));

                try {
                    await fetch(`/api/quotes/${id}`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ status })
                    });
                } catch (err) {
                    console.error("Failed to update quote status", err);
                }
            },

            hourlyRate: 65, // Default Safe Rate
            setHourlyRate: (rate) => set({ hourlyRate: rate }),

            overheadTarget: 50000,
            setOverheadTarget: (target) => set({ overheadTarget: target }),

            growthTargetRevenue: 250000,
            setGrowthTargetRevenue: (target) => set({ growthTargetRevenue: target }),

            growthTargetGp: 30, // 30%
            setGrowthTargetGp: (target) => set({ growthTargetGp: target }),
        }),
        {
            name: 'smp-storage', // unique name
        }
    )
);
