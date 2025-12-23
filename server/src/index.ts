import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// --- MOCK DATA ---

let MOCK_CONTACTS = [
    { id: '1', name: 'Acme Corp', contactPerson: 'John Doe', email: 'john@acme.com' },
    { id: '2', name: 'BuildRight Ltd', contactPerson: 'Sarah Smith', email: 'sarah@buildright.com' },
    { id: '3', name: 'Hazel\'s Dresses', contactPerson: 'Hazel Robinson', email: 'hazel@dresses.com' },
];

const MOCK_TAX_RATES = [
    { id: '1', name: 'Standard Rate', rate: 20 },
    { id: '2', name: 'Zero Rated', rate: 0 },
    { id: '3', name: 'Reverse Charge', rate: 0 },
];

let MOCK_QUOTES: any[] = [
    {
        id: '123',
        clientId: '1',
        clientName: 'Acme Corp',
        status: 'DRAFT',
        createdAt: new Date().toISOString(),
        items: [{ id: '1', heading: 'Packaging Design', labourHours: 40, materialCost: 500 }],
        targetGpPercent: 30,
        finalQuotedPrice: 78928.57,
        totalMaterialCost: 500,
        totalLabourCost: 2600,
        profitDelta: 75828.57
    },
    {
        id: '456',
        clientId: '3',
        clientName: 'Hazel\'s Dresses',
        status: 'DRAFT',
        createdAt: new Date().toISOString(),
        items: [{ id: '1', heading: 'Silk Wedding Dress', labourHours: 50, materialCost: 1200 }],
        targetGpPercent: 35,
        finalQuotedPrice: 2000,
        totalMaterialCost: 1200,
        totalLabourCost: 3250,
        profitDelta: -2450
    }
];

// --- ROUTES ---

app.get('/health', (req: Request, res: Response) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Integration Stubs (Xero/QB)
app.get('/api/contacts', (req: Request, res: Response) => {
    console.log('[GET] /api/contacts - Returning mock contacts');
    res.json({ data: MOCK_CONTACTS });
});

app.get('/api/quotes', (req: Request, res: Response) => {
    console.log('[GET] /api/quotes - Returning quotes');
    res.json({ data: MOCK_QUOTES });
});

app.get('/api/quotes/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    console.log(`[GET] /api/quotes/${id} - Fetching single quote`);
    const quote = MOCK_QUOTES.find(q => q.id === id);
    if (quote) {
        res.json({ success: true, data: quote });
    } else {
        res.status(404).json({ success: false, message: 'Quote not found' });
    }
});

app.patch('/api/quotes/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const { status } = req.body;
    console.log(`[PATCH] /api/quotes/${id} - Updating status to: ${status}`);

    const quoteIndex = MOCK_QUOTES.findIndex(q => q.id === id);
    if (quoteIndex > -1) {
        MOCK_QUOTES[quoteIndex].status = status;
        res.json({ success: true, data: MOCK_QUOTES[quoteIndex] });
    } else {
        res.status(404).json({ success: false, message: 'Quote not found' });
    }
});

app.put('/api/quotes/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const updatedQuote = req.body;
    console.log(`[PUT] /api/quotes/${id} - Performing full update`);

    const quoteIndex = MOCK_QUOTES.findIndex(q => q.id === id);
    if (quoteIndex > -1) {
        MOCK_QUOTES[quoteIndex] = { ...updatedQuote, id }; // Ensure ID stays same
        res.json({ success: true, data: MOCK_QUOTES[quoteIndex] });
    } else {
        res.status(404).json({ success: false, message: 'Quote not found' });
    }
});

app.post('/api/contacts', (req: Request, res: Response) => {
    const { name, contactPerson, email } = req.body;
    console.log('[POST] /api/contacts - Creating new contact:', name);

    const newContact = {
        id: Math.random().toString(36).substring(7),
        name,
        contactPerson,
        email
    };

    MOCK_CONTACTS.push(newContact);
    res.json({ success: true, data: newContact });
});

app.get('/api/tax-rates', (req: Request, res: Response) => {
    console.log('[GET] /api/tax-rates - Returning mock tax rates');
    res.json({ data: MOCK_TAX_RATES });
});

app.post('/api/quotes', (req: Request, res: Response) => {
    const quote = req.body;
    console.log('[POST] /api/quotes - Received Quote:', quote.id);
    MOCK_QUOTES.push(quote);

    // Simulate processing time
    setTimeout(() => {
        res.json({
            success: true,
            id: quote.id,
            message: 'Quote saved successfully (Stub)'
        });
    }, 500);
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
