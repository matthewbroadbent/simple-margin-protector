import { useStore } from '../lib/store';
import type { QuoteItem, CalculationResult } from '../types';

export function useQuoteCalculator() {
    const { hourlyRate } = useStore();

    const calculateTotals = (items: QuoteItem[], targetGpPercent: number): CalculationResult => {
        const totalLabourHours = items.reduce((sum, item) => sum + item.labourHours, 0);
        const totalMaterialCost = items.reduce((sum, item) => sum + item.materialCost, 0);

        const totalLabourCost = totalLabourHours * hourlyRate;
        const totalBaseCost = totalLabourCost + totalMaterialCost;

        // Formula: Price = Cost / (1 - GP%)
        // If GP is 100% (1.0), this would be infinity, so clamp it.
        const validGp = Math.min(Math.max(targetGpPercent, 0), 99) / 100;
        const minSellingPrice = totalBaseCost / (1 - validGp);

        return {
            totalLabourCost,
            totalMaterialCost,
            totalBaseCost,
            minSellingPrice,
            grossProfitValue: minSellingPrice - totalBaseCost,
            actualGpPercent: validGp * 100
        };
    };

    return {
        calculateTotals,
        hourlyRate
    };
}
