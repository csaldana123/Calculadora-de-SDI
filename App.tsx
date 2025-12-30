
import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { 
  Droplets, Timer, Settings, 
  CheckCircle, AlertTriangle, Info, Sparkles, TrendingUp,
  Divide, BookOpen
} from 'lucide-react';
import { WaterSDIInputs, WaterSDIResults, InsightResponse } from './types';
import { getWaterSDIClassification, getStatusBg, getStatusColor } from './constants';
import { getWaterInsights } from './services/geminiService';

const App: React.FC = () => {
  const [inputs, setInputs] = useState<WaterSDIInputs>({
    tInitial: 0,
    tFinal: 0,
    tTotal: 15,
  });

  const [insights, setInsights] = useState<InsightResponse | null>(null);
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [hasCalculated, setHasCalculated] = useState(false);

  const results = useMemo((): WaterSDIResults => {
    const { tInitial, tFinal, tTotal } = inputs;
    if (tInitial <= 0 || tFinal <= 0) return { sdiValue: 0, pluggingPercent: 0, classification: 'Excelente', isReliable: true };

    const plugging = (1 - (tInitial / tFinal)) * 100;
    const sdi = plugging / tTotal;

    return {
      sdiValue: sdi,
      pluggingPercent: plugging,
      classification: getWaterSDIClassification(sdi),
      isReliable: plugging < 75
    };
  }, [inputs]);

  const handleCalculate = async () => {
    if (inputs.tInitial <= 0 || inputs.tFinal <= 0) return;
    setHasCalculated(true);
    setLoadingInsights(true);
    try {
      const data = await getWaterInsights(inputs, results);
      setInsights(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingInsights(false);
    }
  };

  const handleReset = () => {
    setInputs({ tInitial: 0, tFinal: 0, tTotal: 15 });
    setInsights(null);
    setHasCalculated(false);
  };

  const isInvalidInput = inputs.tInitial >= inputs.tFinal && inputs.tInitial > 0;

  return (
    <div className="w-full max-w-md bg-white dark:bg-[#101922] min-h-screen relative flex flex-col mx-auto shadow-2xl overflow-x-hidden transition-colors">
      
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/95 dark:bg-[#101922]/95 backdrop-blur-md px-4 pt-10 pb-4 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-lg bg-white p-1 flex items-center justify-center overflow-hidden shadow-sm border border-gray-100">
              <div className="bg-contain bg-center bg-no-repeat w-full h-full" style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuBbeMvoQS-9mO0AF0Fz-O8r47E3SkppLmPy5X9IfP5JcQZp5AyB5ZlTZdDZ9oM_qQaRSBCw7vKgBZMIFVh0RKGqlHxyHq6sFlSprQsO705LHMvu-hVBgAWcO8D9PEcdGoMVOkO5h_k8VztP0F03RRVmcoGBNXhbdRdyvf0ZZH2mbZSqVWhC98gFxQ0RNS0padfkuYZl1gg60s59IZ6Zx2DXh98q3srG3X8D_ALH32bY6Mxjgv7ZIMlZ3mXuAKfunpnn6T7xQqzzxTg")' }}></div>
            </div>
            <div>
              <h1 className="text-xl font-bold leading-tight tracking-tight dark:text-white">Calculadora SDI</h1>
              <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Planta Desaladora SGSCM</p>
            </div>
          </div>
          <button className="p-2 text-slate-400 hover:text-blue-500 transition-colors">
             <Settings size={20} />
          </button>
        </div>
      </header>

      <main className="flex-1 px-4 py-6 flex flex-col gap-8">
        
        {/* Interval Selector */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 px-1 text-slate-500 dark:text-slate-400">
            <Timer size={14} className="text-blue-500" />
            <h3 className="text-[10px] font-bold uppercase tracking-wider">Intervalo de Prueba (T)</h3>
          </div>
          <div className="flex p-1 bg-gray-100 dark:bg-[#1c242d] rounded-xl">
            {[5, 10, 15].map((val) => (
              <button
                key={val}
                onClick={() => setInputs(prev => ({ ...prev, tTotal: val }))}
                className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all duration-200 ${inputs.tTotal === val ? 'bg-white dark:bg-[#2c3642] text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
              >
                {val} min
              </button>
            ))}
          </div>
        </div>

        {/* Formula Section */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 px-1 text-slate-500 dark:text-slate-400">
            <BookOpen size={14} className="text-blue-500" />
            <h3 className="text-[10px] font-bold uppercase tracking-wider">Fundamento Matemático</h3>
          </div>
          <div className="bg-slate-50 dark:bg-[#1c242d] p-4 rounded-2xl border border-slate-100 dark:border-slate-800/50 flex flex-col gap-4">
            <div className="flex items-center justify-center gap-4">
              <div className="text-center">
                <span className="text-xs font-bold text-slate-400 dark:text-slate-500 block mb-1 uppercase tracking-tighter italic">Fórmula SDI</span>
                <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200">
                  <span className="text-lg font-black tracking-tighter">SDI =</span>
                  <div className="flex flex-col items-center">
                    <span className="text-sm font-bold px-2 pb-1 border-b-2 border-slate-300 dark:border-slate-600">
                      [1 - (t₀ / tᶠ)] × 100
                    </span>
                    <span className="text-sm font-bold pt-1 italic text-blue-500">T</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200/50 dark:border-slate-700/30">
              <div className="text-center">
                <p className="text-[9px] font-bold text-slate-400 uppercase">t₀</p>
                <p className="text-[10px] text-slate-600 dark:text-slate-400 font-medium leading-none">T. Inicial</p>
              </div>
              <div className="text-center">
                <p className="text-[9px] font-bold text-slate-400 uppercase">tᶠ</p>
                <p className="text-[10px] text-slate-600 dark:text-slate-400 font-medium leading-none">T. Final</p>
              </div>
              <div className="text-center">
                <p className="text-[9px] font-bold text-slate-400 uppercase">T</p>
                <p className="text-[10px] text-slate-600 dark:text-slate-400 font-medium leading-none">Intervalo</p>
              </div>
            </div>
          </div>
        </div>

        {/* Inputs */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2 px-1 text-slate-500 dark:text-slate-400">
            <TrendingUp size={14} className="text-blue-500" />
            <h3 className="text-[10px] font-bold uppercase tracking-wider">Datos de Campo</h3>
          </div>
          <div className="grid grid-cols-1 gap-5">
            {/* T0 Input */}
            <div className="relative">
              <label className="absolute -top-2.5 left-3 bg-white dark:bg-[#101922] px-2 text-[10px] font-bold text-slate-400 uppercase tracking-tighter z-10">Tiempo Inicial (t₀)</label>
              <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                <span className="text-lg font-bold text-slate-300">t₀</span>
              </div>
              <input
                type="number"
                value={inputs.tInitial || ''}
                onChange={e => setInputs({ ...inputs, tInitial: parseFloat(e.target.value) || 0 })}
                placeholder="Segundos para 500ml"
                className="w-full bg-white dark:bg-[#1c242d] border border-gray-200 dark:border-[#2c3642] rounded-2xl py-4 pl-14 pr-12 text-lg font-bold focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all dark:text-white"
              />
              <span className="absolute inset-y-0 right-0 flex items-center pr-4 text-slate-400 text-xs font-bold uppercase">seg</span>
            </div>

            {/* Tf Input */}
            <div className="relative">
              <label className="absolute -top-2.5 left-3 bg-white dark:bg-[#101922] px-2 text-[10px] font-bold text-slate-400 uppercase tracking-tighter z-10">Tiempo Final (tᶠ)</label>
              <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                <span className="text-lg font-bold text-slate-300">tᶠ</span>
              </div>
              <input
                type="number"
                value={inputs.tFinal || ''}
                onChange={e => setInputs({ ...inputs, tFinal: parseFloat(e.target.value) || 0 })}
                placeholder="Segundos después de T"
                className="w-full bg-white dark:bg-[#1c242d] border border-gray-200 dark:border-[#2c3642] rounded-2xl py-4 pl-14 pr-12 text-lg font-bold focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all dark:text-white"
              />
              <span className="absolute inset-y-0 right-0 flex items-center pr-4 text-slate-400 text-xs font-bold uppercase">seg</span>
            </div>
          </div>

          {isInvalidInput && (
            <p className="text-[10px] text-red-500 font-bold px-1 animate-pulse italic">
              * El tiempo final (tᶠ) debe ser mayor al inicial (t₀).
            </p>
          )}
        </div>

        {/* Result Card */}
        {hasCalculated && (
          <div className="rounded-2xl bg-white dark:bg-[#1c242d] p-6 shadow-sm border border-gray-100 dark:border-[#2c3642] relative overflow-hidden transition-all animate-in fade-in slide-in-from-bottom-2">
            <div className="absolute -right-6 -top-6 w-24 h-24 bg-blue-500/10 rounded-full blur-xl"></div>
            <div className="relative z-10 flex flex-col gap-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Resultado SDI</p>
                  <h2 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">
                    {results.sdiValue.toFixed(2)}
                  </h2>
                </div>
                <div className={`flex h-10 w-10 items-center justify-center rounded-full ${results.sdiValue < 5 ? 'bg-green-500/20 text-green-600' : 'bg-red-500/20 text-red-600'}`}>
                   {results.sdiValue < 5 ? <CheckCircle size={20} /> : <AlertTriangle size={20} />}
                </div>
              </div>
              <div className="h-px w-full bg-gray-100 dark:bg-gray-700 my-1"></div>
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Clasificación</span>
                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-widest ${getStatusBg(results.sdiValue)}`}>
                   {results.classification}
                </span>
              </div>
              {!results.isReliable && (
                <div className="flex items-center gap-2 p-2 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-900/50">
                   <AlertTriangle size={14} className="text-amber-600" />
                   <span className="text-[9px] text-amber-800 dark:text-amber-200 font-bold uppercase">Taponamiento > 75%: Reducir T</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* AI Insights Card */}
        {hasCalculated && insights && (
          <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 p-6 text-white shadow-xl animate-in fade-in slide-in-from-bottom-4 delay-150">
             <div className="flex items-center gap-2 mb-4">
                <Sparkles size={16} />
                <h3 className="text-xs font-bold uppercase tracking-widest">Análisis de Planta (IA)</h3>
             </div>
             <p className="text-xs leading-relaxed mb-6 italic opacity-90">
               "{insights.summary}"
             </p>
             <div className="space-y-3">
               {insights.advice.map((advice, idx) => (
                 <div key={idx} className="flex gap-3 items-start bg-white/10 p-3 rounded-xl backdrop-blur-sm border border-white/5">
                    <div className="size-5 rounded-full bg-white/20 flex items-center justify-center text-[10px] font-bold shrink-0">{idx+1}</div>
                    <p className="text-[10px] leading-relaxed font-medium">{advice}</p>
                 </div>
               ))}
             </div>
             <div className="mt-6 pt-4 border-t border-white/10">
                <p className="text-[9px] font-bold text-white/50 uppercase tracking-tighter">Membranas y Ensuciamiento</p>
                <p className="text-[10px] mt-1 opacity-70 leading-relaxed">{insights.technicalContext}</p>
             </div>
          </div>
        )}

        {hasCalculated && loadingInsights && (
          <div className="flex flex-col items-center justify-center py-10 gap-4 opacity-50">
             <div className="animate-spin size-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
             <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">IA Generando Diagnóstico...</p>
          </div>
        )}

      </main>

      {/* Action Bar */}
      <footer className="sticky bottom-0 z-20 bg-white/95 dark:bg-[#101922]/95 backdrop-blur-lg border-t border-gray-200 dark:border-gray-800 p-4 pb-8">
        <div className="flex gap-3 max-w-sm mx-auto">
          <button 
            onClick={handleReset}
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#2c3642] text-slate-400 hover:text-blue-500 transition-all active:scale-95"
          >
            <RestartAlt size={24} />
          </button>
          <button 
            onClick={handleCalculate}
            disabled={inputs.tInitial <= 0 || inputs.tFinal <= 0 || isInvalidInput}
            className="flex h-14 flex-1 items-center justify-center gap-2 rounded-2xl bg-blue-600 text-white font-black text-sm uppercase tracking-widest shadow-lg shadow-blue-500/25 active:scale-[0.98] transition-all hover:bg-blue-700 disabled:opacity-30 disabled:grayscale"
          >
            <Calculate size={20} />
            Calcular SDI
          </button>
        </div>
      </footer>
    </div>
  );
};

// SVG components replacements for Material Icons style
const RestartAlt = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
);
const Calculate = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="16" x2="16" y1="14" y2="18"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01"/></svg>
);

export default App;
