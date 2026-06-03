import React from 'react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const data = [
  { name: 'Pop', value: 85 },
  { name: 'Hip Hop', value: 78 },
  { name: 'R&B', value: 65 },
  { name: 'Electronic', value: 60 },
  { name: 'Rock', value: 55 },
  { name: 'Indie', value: 45 },
  { name: 'Jazz', value: 30 },
];

export function TrendingVisualizer() {
  return (
    <div className="w-full max-w-lg mt-12 bg-zinc-900/30 rounded-2xl p-6 border border-zinc-800/50 shadow-inner">
      <h3 className="text-sm font-medium text-zinc-500 mb-6 flex items-center justify-center tracking-wider uppercase">
        Trending Searches
      </h3>
      <div className="h-48 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#71717a', fontSize: 12 }} dy={10} />
            <Tooltip
              cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
              contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px', color: '#fff' }}
              itemStyle={{ color: '#60a5fa' }}
            />
            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={index === 0 ? '#3b82f6' : '#3f3f46'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
