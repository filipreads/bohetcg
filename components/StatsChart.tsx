import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { PricePoint } from '../types';

interface StatsChartProps {
  data: PricePoint[];
}

const StatsChart: React.FC<StatsChartProps> = ({ data }) => {
  return (
    <div className="w-full h-64 bg-gray-900/50 rounded-lg p-4 border border-gray-700">
      <h3 className="text-gold font-serif mb-4 text-sm uppercase tracking-widest">Historie ceny (Kč)</h3>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{
            top: 10,
            right: 30,
            left: 0,
            bottom: 0,
          }}
        >
          <defs>
            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#D4AF37" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis dataKey="date" stroke="#9CA3AF" tick={{fontSize: 12}} />
          <YAxis stroke="#9CA3AF" tick={{fontSize: 12}} />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1a0b2e', borderColor: '#D4AF37', color: '#fff' }}
            itemStyle={{ color: '#D4AF37' }}
          />
          <Area type="monotone" dataKey="price" stroke="#D4AF37" fillOpacity={1} fill="url(#colorPrice)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default StatsChart;