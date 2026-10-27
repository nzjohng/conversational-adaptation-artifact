
import React, { createContext, useContext, useMemo, useState } from 'react';
import { executePlan } from '../utils/analysisEngine.js';
import { transactions as demoTransactions } from '../components/TransactionHistory.jsx';

const AnalysisContext = createContext(null);
export const useAnalysis = () => useContext(AnalysisContext);

function inferEnum(rows, field) {
  return Array.from(new Set(rows.map(r => r[field]).filter(Boolean)));
}

function inferSchema(rows) {
  return [
    { name: 'id', type: 'string' },
    { name: 'name', type: 'string' },
    { name: 'merchant', type: 'string' },
    { name: 'category', type: 'enum', values: inferEnum(rows, 'category') },
    { name: 'status', type: 'enum', values: inferEnum(rows, 'status') },
    { name: 'amount', type: 'number' },
    { name: 'date', type: 'date' }
  ];
}

function computeMetadata(rows) {
  const rowCount = rows.length;
  const ds = rows.map(r => new Date(r.date)).filter(d => !isNaN(d));
  const min = ds.length ? new Date(Math.min(...ds)) : null;
  const max = ds.length ? new Date(Math.max(...ds)) : null;
  return {
    rowCount,
    dateRange: {
      start: min ? min.toISOString().slice(0,10) : null,
      end: max ? max.toISOString().slice(0,10) : null
    },
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    currency: 'AUD'
  };
}

export function AnalysisProvider({ children }) {
  const [lastQuestion, setLastQuestion] = useState('');
  const [latestPlan, setLatestPlan] = useState(null);
  const [latestResult, setLatestResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const rows = demoTransactions; // local-only data source
  const schema = useMemo(() => inferSchema(rows), [rows]);
  const metadata = useMemo(() => computeMetadata(rows), [rows]);

  async function runQuestion(question) {
    setError('');
    setLoading(true);
    setLastQuestion(question);
    try {
      const r = await fetch('http://localhost:3002/api/analyze/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, schema, metadata })
      });
      if (!r.ok) {
        const txt = await r.text();
        throw new Error(txt || 'Planner error');
      }
      const { plan } = await r.json();
      setLatestPlan(plan);
      const result = executePlan(plan, rows);
      setLatestResult(result);
      return { plan, result };
    } catch (e) {
      setError(e.message || 'Failed to analyze');
      throw e;
    } finally {
      setLoading(false);
    }
  }

  const value = { lastQuestion, latestPlan, latestResult, loading, error, runQuestion, metadata };
  return <AnalysisContext.Provider value={value}>{children}</AnalysisContext.Provider>;
}
