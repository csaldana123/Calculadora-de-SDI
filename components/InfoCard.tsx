
import React from 'react';

interface InfoCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon?: React.ReactNode;
  highlight?: boolean;
}

const InfoCard: React.FC<InfoCardProps> = ({ label, value, subtext, icon, highlight }) => {
  return (
    <div className={`p-5 rounded-2xl border transition-all duration-300 ${highlight ? 'bg-indigo-50 border-indigo-200 shadow-sm' : 'bg-white border-slate-100 shadow-sm hover:shadow-md'}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-slate-500 uppercase tracking-wider">{label}</span>
        {icon && <div className="text-indigo-500">{icon}</div>}
      </div>
      <div className={`text-2xl font-bold ${highlight ? 'text-indigo-700' : 'text-slate-800'}`}>
        {value}
      </div>
      {subtext && <p className="mt-1 text-xs text-slate-400">{subtext}</p>}
    </div>
  );
};

export default InfoCard;
