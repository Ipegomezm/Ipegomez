/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, 
  ChevronRight, 
  Plus, 
  Trash2, 
  Settings2, 
  Table, 
  BarChart2, 
  ListTodo, 
  Scale,
  BrainCircuit,
  Loader2,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PersonalValue, DecisionContext, AnalysisResult, AnalysisType } from './types';
import { analyzeDecision } from './services/aiService';

const DEFAULT_VALUES: PersonalValue[] = [
  { id: '1', name: 'Time Efficiency', importance: 8 },
  { id: '2', name: 'Cost', importance: 6 },
  { id: '3', name: 'Happiness', importance: 9 },
];

export default function App() {
  const [problem, setProblem] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [values, setValues] = useState<PersonalValue[]>(DEFAULT_VALUES);
  const [showSettings, setShowSettings] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [analysisType, setAnalysisType] = useState<AnalysisType>('pros-cons');

  const handleAddOption = () => setOptions([...options, '']);
  const handleRemoveOption = (index: number) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  const handleUpdateOption = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleAddValue = () => {
    setValues([...values, { id: Math.random().toString(36).substr(2, 9), name: '', importance: 5 }]);
  };

  const handleUpdateValue = (id: string, updates: Partial<PersonalValue>) => {
    setValues(values.map(v => v.id === id ? { ...v, ...updates } : v));
  };

  const handleRemoveValue = (id: string) => {
    setValues(values.filter(v => v.id !== id));
  };

  const runAnalysis = async (type: AnalysisType = analysisType) => {
    if (!problem.trim()) return;
    const activeOptions = options.filter(o => o.trim() !== '');
    if (activeOptions.length < 2) return;

    setIsAnalyzing(true);
    setAnalysisType(type);
    try {
      const data = await analyzeDecision({ problem, options: activeOptions, values }, type);
      setResult(data);
    } catch (error) {
      console.error(error);
      alert('Analysis failed. Check console for details.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] font-sans text-[#1A1A1A] Selection:bg-[#1A1A1A]/10">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-md border-b border-[#E5E5E5] z-50 flex items-center justify-between px-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#1A1A1A] rounded-lg flex items-center justify-center">
            <Scale className="w-5 h-5 text-white" />
          </div>
          <h1 className="font-semibold text-lg tracking-tight">The Tiebreaker</h1>
        </div>
        <button 
          onClick={() => setShowSettings(!showSettings)}
          className="p-2 hover:bg-[#F0F0F0] rounded-full transition-colors flex items-center gap-2 text-sm font-medium"
        >
          <Settings2 className="w-4 h-4" />
          <span className="hidden sm:inline">Values & Preferences</span>
        </button>
      </header>

      <main className="pt-24 pb-20 px-6 max-w-3xl mx-auto">
        {/* Step 1: The Problem */}
        <section className="mb-12">
          <label className="text-[10px] uppercase tracking-widest font-bold text-[#8E8E8E] mb-2 block">
            01. The Dilemma
          </label>
          <textarea
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
            placeholder="What decision are you trying to make?"
            className="w-full bg-white border border-[#E5E5E5] rounded-2xl p-6 text-xl font-medium focus:outline-none focus:ring-2 focus:ring-[#1A1A1A]/5 transition-shadow min-h-[120px] resize-none shadow-sm"
          />
        </section>

        {/* Step 2: Options */}
        <section className="mb-12">
          <label className="text-[10px] uppercase tracking-widest font-bold text-[#8E8E8E] mb-2 block">
            02. The Candidates
          </label>
          <div className="space-y-3">
            {options.map((option, index) => (
              <motion.div 
                layout
                key={index}
                className="flex items-center gap-3"
              >
                <div className="flex-1 relative">
                  <input
                    value={option}
                    onChange={(e) => handleUpdateOption(index, e.target.value)}
                    placeholder={`Option ${index + 1}`}
                    className="w-full bg-white border border-[#E5E5E5] rounded-xl px-4 py-3 focus:outline-none focus:border-[#1A1A1A] transition-colors"
                  />
                  {options.length > 2 && (
                    <button 
                      onClick={() => handleRemoveOption(index)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-[#8E8E8E] hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
            <button 
              onClick={handleAddOption}
              className="w-full py-4 border-2 border-dashed border-[#E5E5E5] rounded-xl text-[#8E8E8E] hover:text-[#1A1A1A] hover:border-[#1A1A1A] transition-all flex items-center justify-center gap-2 text-sm font-medium"
            >
              <Plus className="w-4 h-4" /> Add Another Option
            </button>
          </div>
        </section>

        {/* Analysis Type Selection & Run */}
        <div className="sticky bottom-6 flex flex-wrap items-center justify-center gap-3">
          <div className="bg-white border border-[#E5E5E5] p-1.5 rounded-2xl shadow-xl flex items-center gap-1">
            <AnalysisToggle 
              active={analysisType === 'pros-cons'} 
              onClick={() => setAnalysisType('pros-cons')} 
              icon={<ListTodo className="w-4 h-4" />}
              label="Pros & Cons"
            />
            <AnalysisToggle 
              active={analysisType === 'swot'} 
              onClick={() => setAnalysisType('swot')} 
              icon={<BarChart2 className="w-4 h-4" />}
              label="SWOT"
            />
            <AnalysisToggle 
              active={analysisType === 'comparison'} 
              onClick={() => setAnalysisType('comparison')} 
              icon={<Table className="w-4 h-4" />}
              label="Comparison"
            />
            <div className="w-[1px] h-6 bg-[#E5E5E5] mx-1" />
            <button
              onClick={() => runAnalysis()}
              disabled={isAnalyzing || !problem || options.filter(o => o).length < 2}
              className="bg-[#1A1A1A] text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:pointer-events-none shadow-lg shadow-[#1A1A1A]/20"
            >
              {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <BrainCircuit className="w-4 h-4" />}
              Analyze Decision
            </button>
          </div>
        </div>

        {/* Results Area */}
        <AnimatePresence mode="wait">
          {result && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mt-16 space-y-12 pb-20"
            >
              <div className="bg-white rounded-3xl p-8 border border-[#E5E5E5] shadow-sm">
                <h3 className="text-sm font-bold uppercase tracking-widest text-[#8E8E8E] mb-6 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  The Verdict
                </h3>
                <p className="text-lg leading-relaxed text-[#4A4A4A]">
                  {result.summary}
                </p>
              </div>

              {analysisType === 'pros-cons' && result.prosCons && (
                <div className="grid gap-6">
                  {result.prosCons.map((item, idx) => (
                    <div key={idx} className="bg-white rounded-2xl p-6 border border-[#E5E5E5]">
                      <h4 className="font-bold text-lg mb-4 text-[#1A1A1A]">{item.option}</h4>
                      <div className="grid sm:grid-cols-2 gap-6">
                        <div>
                          <p className="text-[10px] font-bold uppercase text-green-600 mb-3 tracking-widest">Pros</p>
                          <ul className="space-y-2">
                            {item.pros.map((p, i) => (
                              <li key={i} className="text-sm text-[#4A4A4A] flex items-start gap-2">
                                <Plus className="w-3.5 h-3.5 mt-0.5 text-green-500 flex-shrink-0" />
                                {p}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase text-red-600 mb-3 tracking-widest">Cons</p>
                          <ul className="space-y-2">
                            {item.cons.map((c, i) => (
                              <li key={i} className="text-sm text-[#4A4A4A] flex items-start gap-2">
                                <Trash2 className="w-3.5 h-3.5 mt-0.5 text-red-400 flex-shrink-0" />
                                {c}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {analysisType === 'swot' && result.swot && (
                <div className="grid grid-cols-2 gap-4 bg-white p-4 rounded-3xl border border-[#E5E5E5]">
                  <SWOTCell label="Strengths" items={result.swot.strengths} color="bg-blue-50 text-blue-700" />
                  <SWOTCell label="Weaknesses" items={result.swot.weaknesses} color="bg-orange-50 text-orange-700" />
                  <SWOTCell label="Opportunities" items={result.swot.opportunities} color="bg-green-50 text-green-700" />
                  <SWOTCell label="Threats" items={result.swot.threats} color="bg-red-50 text-red-700" />
                </div>
              )}

              {analysisType === 'comparison' && result.comparisonTable && (
                <div className="bg-white px-4 border border-[#E5E5E5] rounded-3xl shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr>
                          <th className="py-6 px-4 text-[10px] font-bold uppercase text-[#8E8E8E] tracking-widest border-b border-[#F5F5F5]">Criterion</th>
                          {result.comparisonTable.rows.map((row, i) => (
                            <th key={i} className="py-6 px-4 text-[10px] font-bold uppercase text-[#1A1A1A] tracking-widest border-b border-[#F5F5F5]">{row.option}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {result.comparisonTable.criteria.map((criterion, i) => (
                          <tr key={i} className="group">
                            <td className="py-4 px-4 font-semibold text-sm border-b border-[#F5F5F5]">{criterion}</td>
                            {result.comparisonTable!.rows.map((row, j) => (
                              <td key={j} className="py-4 px-4 text-sm text-[#4A4A4A] border-b border-[#F5F5F5]">{row.values[i]}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Settings Overlay */}
      <AnimatePresence>
        {showSettings && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSettings(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-white z-[101] shadow-2xl p-8 overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-bold">Personal Values</h2>
                <button onClick={() => setShowSettings(false)} className="p-2 hover:bg-[#F5F5F5] rounded-full">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-sm text-[#8E8E8E] mb-6 leading-relaxed">
                Add your core values and weight them by importance (1-10). These will be used to calibrate your analysis.
              </p>
              
              <div className="space-y-4 mb-8">
                {values.map((v) => (
                  <div key={v.id} className="p-4 bg-[#F5F5F5] rounded-2xl space-y-4">
                    <div className="flex items-center gap-3">
                      <input 
                        value={v.name}
                        onChange={(e) => handleUpdateValue(v.id, { name: e.target.value })}
                        placeholder="Value name (e.g. Family Time)"
                        className="flex-1 bg-transparent border-none font-semibold focus:ring-0 text-sm p-0"
                      />
                      <button onClick={() => handleRemoveValue(v.id)} className="p-1.5 text-[#8E8E8E] hover:text-red-500">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-bold uppercase text-[#8E8E8E]">
                        <span>Importance</span>
                        <span>{v.importance}/10</span>
                      </div>
                      <input 
                        type="range" min="1" max="10" step="1"
                        value={v.importance}
                        onChange={(e) => handleUpdateValue(v.id, { importance: parseInt(e.target.value) })}
                        className="w-full accent-[#1A1A1A] h-1.5 bg-[#E5E5E5] rounded-full appearance-none"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <button 
                onClick={handleAddValue}
                className="w-full py-4 border-2 border-dashed border-[#E5E5E5] rounded-xl text-[#8E8E8E] hover:text-[#1A1A1A] hover:border-[#1A1A1A] transition-all flex items-center justify-center gap-2 text-sm font-medium"
              >
                <Plus className="w-4 h-4" /> Add Custom Value
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function AnalysisToggle({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`px-4 py-2 rounded-xl flex items-center gap-2 text-xs font-semibold transition-all ${
        active 
          ? 'bg-[#1A1A1A] text-white' 
          : 'bg-transparent text-[#8E8E8E] hover:bg-[#F5F5F5] hover:text-[#1A1A1A]'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function SWOTCell({ label, items, color }: { label: string, items: string[], color: string }) {
  return (
    <div className={`p-5 rounded-2xl ${color}`}>
      <h5 className="text-[10px] font-bold uppercase tracking-widest mb-3 opacity-60">{label}</h5>
      <ul className="space-y-1.5">
        {items.map((it, i) => (
          <li key={i} className="text-xs font-medium leading-tight opacity-90">• {it}</li>
        ))}
      </ul>
    </div>
  );
}
