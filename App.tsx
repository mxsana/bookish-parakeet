
import React, { useState, useEffect, useCallback } from 'react';
import { InvoiceData, InvoiceRow, Theme } from './types';
import { THEMES } from './constants';
import { editLogoWithGemini } from './services/geminiService';

// Initial state constant
const INITIAL_DATA: InvoiceData = {
  businessName: 'My Business Name',
  statementTitle: 'Monthly Statement',
  customerName: '',
  customerAddress: '',
  startDate: new Date().toISOString().split('T')[0],
  endDate: new Date().toISOString().split('T')[0],
  itemName: 'Generic Item',
  unitName: 'Units',
  ratePerUnit: 10,
  currencySymbol: 'PKR',
  discount: 0,
  rows: [
    { id: '1', date: new Date().toISOString().split('T')[0], description: 'Initial Entry', quantity: 1, isSpecial: false, note: '' }
  ]
};

const App: React.FC = () => {
  const [data, setData] = useState<InvoiceData>(() => {
    const saved = localStorage.getItem('invoice_data');
    return saved ? JSON.parse(saved) : INITIAL_DATA;
  });
  const [theme, setTheme] = useState<Theme>('blue');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');

  // Persist data
  useEffect(() => {
    localStorage.setItem('invoice_data', JSON.stringify(data));
  }, [data]);

  const handleUpdateField = (field: keyof InvoiceData, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const handleAddRow = () => {
    const newRow: InvoiceRow = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString().split('T')[0],
      description: '',
      quantity: 1,
      isSpecial: false,
      note: ''
    };
    setData(prev => ({ ...prev, rows: [...prev.rows, newRow] }));
  };

  const handleDeleteRow = (id: string) => {
    setData(prev => ({ ...prev, rows: prev.rows.filter(r => r.id !== id) }));
  };

  const handleUpdateRow = (id: string, updates: Partial<InvoiceRow>) => {
    setData(prev => ({
      ...prev,
      rows: prev.rows.map(r => r.id === id ? { ...r, ...updates } : r)
    }));
  };

  const handleReset = () => {
    if (confirm("Reset everything? All current data will be lost.")) {
      setData(INITIAL_DATA);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        handleUpdateField('logoUrl', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAiEdit = async () => {
    if (!data.logoUrl || !aiPrompt) return;
    setIsAiLoading(true);
    try {
      const result = await editLogoWithGemini(data.logoUrl, aiPrompt);
      if (result) {
        handleUpdateField('logoUrl', result);
        setAiPrompt('');
      }
    } catch (err) {
      alert("AI Edit failed. Check your API Key or try again.");
    } finally {
      setIsAiLoading(false);
    }
  };

  const colors = THEMES[theme];

  // Calculations
  const totalQuantity = data.rows.reduce((sum, row) => sum + Number(row.quantity), 0);
  const subtotal = totalQuantity * data.ratePerUnit;
  const grandTotal = subtotal - data.discount;

  return (
    <div className={`min-h-screen p-4 md:p-8 transition-colors duration-300 ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-900'}`}>
      
      {/* Settings Panel - No Print */}
      <div className="max-w-5xl mx-auto mb-8 no-print p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          ⚙️ Application Controls
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Theme Selection</label>
            <div className="flex gap-2">
              {(Object.keys(THEMES) as Theme[]).map(t => (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  className={`w-8 h-8 rounded-full border-2 ${THEMES[t].primary} ${theme === t ? 'border-black dark:border-white' : 'border-transparent'}`}
                  title={t}
                />
              ))}
            </div>
          </div>
          <div className="flex items-end gap-2">
            <button onClick={handlePrint} className={`${colors.primary} text-white px-4 py-2 rounded-lg hover:opacity-90 transition w-full`}>Print / Save PDF</button>
            <button onClick={handleReset} className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition">Reset</button>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
          <label className="block text-sm font-medium mb-2">✨ AI Logo Designer (Nano Banana)</label>
          <div className="flex flex-col md:flex-row gap-4 items-center">
             <input type="file" accept="image/*" onChange={handleLogoUpload} className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100" />
             <input 
               type="text" 
               placeholder="e.g. 'Make it look vintage' or 'Add a blue tint'" 
               className="flex-1 p-2 rounded border dark:bg-gray-700 dark:border-gray-600"
               value={aiPrompt}
               onChange={(e) => setAiPrompt(e.target.value)}
             />
             <button 
                onClick={handleAiEdit}
                disabled={isAiLoading || !data.logoUrl}
                className={`bg-purple-600 text-white px-4 py-2 rounded disabled:opacity-50 flex items-center gap-2`}
             >
                {isAiLoading ? 'Working...' : 'Apply AI Edit'}
             </button>
          </div>
        </div>
      </div>

      {/* Main Invoice Sheet */}
      <div className={`max-w-5xl mx-auto bg-white dark:bg-gray-800 rounded shadow-2xl print-container transition-all overflow-hidden ${theme === 'dark' ? 'border-gray-700' : 'border-white'}`}>
        
        {/* Header Section */}
        <div className={`${colors.header} p-8 text-white flex flex-col md:flex-row justify-between items-start md:items-center`}>
          <div>
            <input
              type="text"
              className="bg-transparent border-b border-white/20 hover:border-white text-3xl font-black outline-none w-full placeholder-white/50"
              value={data.businessName}
              onChange={(e) => handleUpdateField('businessName', e.target.value)}
              placeholder="Business Name"
            />
            <input
              type="text"
              className="bg-transparent border-b border-white/20 hover:border-white text-lg font-medium outline-none mt-2 w-full placeholder-white/50"
              value={data.statementTitle}
              onChange={(e) => handleUpdateField('statementTitle', e.target.value)}
              placeholder="Statement Title"
            />
          </div>
          {data.logoUrl && (
            <div className="mt-4 md:mt-0">
              <img src={data.logoUrl} alt="Logo" className="h-20 w-auto rounded object-contain bg-white/10 p-1" />
            </div>
          )}
        </div>

        <div className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <div className="space-y-4">
              <h3 className={`text-sm font-bold uppercase tracking-wider ${colors.secondary}`}>Bill To:</h3>
              <input
                type="text"
                placeholder="Customer Name"
                className="w-full text-xl font-semibold bg-transparent border-b border-gray-200 dark:border-gray-700 focus:border-blue-500 outline-none p-1"
                value={data.customerName}
                onChange={(e) => handleUpdateField('customerName', e.target.value)}
              />
              <textarea
                placeholder="Address / Contact Details"
                className="w-full h-20 bg-transparent border border-gray-200 dark:border-gray-700 rounded p-2 focus:ring-1 focus:ring-blue-500 outline-none"
                value={data.customerAddress}
                onChange={(e) => handleUpdateField('customerAddress', e.target.value)}
              />
            </div>
            <div className="space-y-4">
              <h3 className={`text-sm font-bold uppercase tracking-wider ${colors.secondary}`}>Details:</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400 block mb-1">From Date</label>
                  <input type="date" className="w-full bg-transparent border-b border-gray-200 dark:border-gray-700 p-1 outline-none" value={data.startDate} onChange={(e) => handleUpdateField('startDate', e.target.value)} />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">To Date</label>
                  <input type="date" className="w-full bg-transparent border-b border-gray-200 dark:border-gray-700 p-1 outline-none" value={data.endDate} onChange={(e) => handleUpdateField('endDate', e.target.value)} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Item / Service</label>
                  <input type="text" placeholder="e.g. Milk" className="w-full bg-transparent border-b border-gray-200 dark:border-gray-700 p-1 outline-none font-bold" value={data.itemName} onChange={(e) => handleUpdateField('itemName', e.target.value)} />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Unit Type</label>
                  <input type="text" placeholder="e.g. kg" className="w-full bg-transparent border-b border-gray-200 dark:border-gray-700 p-1 outline-none" value={data.unitName} onChange={(e) => handleUpdateField('unitName', e.target.value)} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Currency Symbol</label>
                  <input type="text" placeholder="e.g. PKR, $, €" className="w-full bg-transparent border-b border-gray-200 dark:border-gray-700 p-1 outline-none" value={data.currencySymbol} onChange={(e) => handleUpdateField('currencySymbol', e.target.value)} />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Rate per {data.unitName || 'Unit'}</label>
                  <div className="flex items-center">
                    <span className="mr-2 text-gray-500">{data.currencySymbol}</span>
                    <input type="number" step="0.01" className="w-full bg-transparent border-b border-gray-200 dark:border-gray-700 p-1 outline-none font-bold" value={data.ratePerUnit} onChange={(e) => handleUpdateField('ratePerUnit', Number(e.target.value))} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Data Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={`${colors.header} text-white`}>
                  <th className="p-3 text-xs uppercase w-12 text-center">No.</th>
                  <th className="p-3 text-xs uppercase">Date</th>
                  <th className="p-3 text-xs uppercase">Description / Note</th>
                  <th className="p-3 text-xs uppercase text-right">Qty</th>
                  <th className="p-3 text-xs uppercase text-center">{data.unitName}</th>
                  <th className="p-3 text-xs uppercase text-right">Price</th>
                  <th className="p-3 text-xs uppercase w-12 no-print"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {data.rows.map((row, index) => (
                  <tr key={row.id} className={`group ${row.isSpecial ? (theme === 'dark' ? 'bg-blue-900/20' : 'bg-blue-50') : 'hover:bg-gray-50 dark:hover:bg-gray-700/50'}`}>
                    <td className="p-3 text-center text-gray-400 font-mono text-xs">{index + 1}</td>
                    <td className="p-3">
                      <input type="date" className="bg-transparent outline-none w-full" value={row.date} onChange={(e) => handleUpdateRow(row.id, { date: e.target.value })} />
                    </td>
                    <td className="p-3">
                      <input type="text" placeholder="Description" className="bg-transparent outline-none w-full font-medium" value={row.description} onChange={(e) => handleUpdateRow(row.id, { description: e.target.value })} />
                      <input type="text" placeholder="Optional note" className="bg-transparent outline-none w-full text-xs text-gray-500 italic" value={row.note} onChange={(e) => handleUpdateRow(row.id, { note: e.target.value })} />
                    </td>
                    <td className="p-3 text-right">
                      <input type="number" step="0.1" className="bg-transparent outline-none w-20 text-right font-bold" value={row.quantity} onChange={(e) => handleUpdateRow(row.id, { quantity: Number(e.target.value) })} />
                    </td>
                    <td className="p-3 text-center text-gray-400 text-sm">{data.unitName}</td>
                    <td className="p-3 text-right font-semibold">
                      {data.currencySymbol} {(row.quantity * data.ratePerUnit).toFixed(2)}
                    </td>
                    <td className="p-3 no-print">
                      <div className="flex gap-1">
                        <button 
                          onClick={() => handleUpdateRow(row.id, { isSpecial: !row.isSpecial })} 
                          className={`p-1 rounded ${row.isSpecial ? 'text-blue-600 bg-blue-100' : 'text-gray-300 hover:text-blue-500'}`}
                          title="Flag special/adjusted"
                        >
                          ★
                        </button>
                        <button onClick={() => handleDeleteRow(row.id)} className="p-1 text-gray-300 hover:text-red-500">✕</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button onClick={handleAddRow} className={`mt-4 no-print flex items-center gap-2 text-sm font-bold ${colors.secondary} hover:underline`}>
            ＋ Add Entry Row
          </button>

          {/* Summary Section */}
          <div className="mt-12 flex flex-col md:flex-row justify-between items-end gap-8 border-t-2 border-gray-100 dark:border-gray-700 pt-8">
            <div className="w-full md:w-1/2">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="text-gray-500">Total Records:</div>
                <div className="font-bold">{data.rows.length}</div>
                <div className="text-gray-500">Total {data.unitName}:</div>
                <div className="font-bold">{totalQuantity.toFixed(2)}</div>
                <div className="text-gray-500">Rate / {data.unitName}:</div>
                <div className="font-bold">{data.currencySymbol} {data.ratePerUnit.toFixed(2)}</div>
              </div>
            </div>
            <div className="w-full md:w-1/3 space-y-3">
              <div className="flex justify-between text-lg">
                <span className="text-gray-500">Subtotal:</span>
                <span className="font-semibold">{data.currencySymbol} {subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-lg text-red-500">
                <span>Discount:</span>
                <div className="flex items-center gap-2">
                  <span>- {data.currencySymbol}</span>
                  <input type="number" className="w-20 text-right outline-none bg-transparent border-b border-red-200" value={data.discount} onChange={(e) => handleUpdateField('discount', Number(e.target.value))} />
                </div>
              </div>
              <div className={`${colors.primary} text-white p-4 rounded-lg flex justify-between items-center shadow-lg shadow-blue-500/20`}>
                <span className="text-lg font-bold uppercase tracking-widest">Grand Total</span>
                <span className="text-3xl font-black">{data.currencySymbol} {grandTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Footer Info */}
          <div className="mt-16 text-center text-gray-400 text-xs italic">
            <p>Thank you for your business! This is a computer-generated statement.</p>
          </div>
        </div>
      </div>
      
      <footer className="max-w-5xl mx-auto mt-8 text-center text-gray-500 text-sm no-print">
        <p>&copy; {new Date().getFullYear()} {data.businessName}. Built with React & AI.</p>
      </footer>
    </div>
  );
};

export default App;
