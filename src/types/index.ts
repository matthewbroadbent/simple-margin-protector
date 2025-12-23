export interface Contact {
    id: string;
    name: string;
    contactPerson?: string;
    email?: string;
}

export interface QuoteItem {
    id: string; // uuid
    heading: string;
    labourHours: number;
    materialCost: number;
}

export interface Quote {
    id: string;
    clientId: string;
    clientName?: string;
    status: 'DRAFT' | 'SENT' | 'ACCEPTED' | 'REJECTED';
    items: QuoteItem[];
    targetGpPercent: number;

    // Calculated values
    totalLabourHours: number;
    totalLabourCost: number;
    totalMaterialCost: number;
    minSellingPrice: number;

    // User input
    finalQuotedPrice: number;
    profitDelta: number;

    createdAt: string;
}

export interface CalculationResult {
    totalLabourCost: number;
    totalMaterialCost: number;
    totalBaseCost: number;
    minSellingPrice: number;
    grossProfitValue: number;
    actualGpPercent: number;
}
