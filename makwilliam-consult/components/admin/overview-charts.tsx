"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';

export function OverviewCharts({ 
  weeklyData, 
  statusData 
}: { 
  weeklyData: { name: string; bookings: number }[],
  statusData: { name: string; value: number; color: string }[]
}) {
  return (
    <div className="grid gap-6 md:grid-cols-[2fr_1fr]">
      
      {/* Bar Chart */}
      <div className="card-brand bg-white p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-semibold">Weekly Bookings</h2>
            <p className="text-sm text-muted-foreground">Overview of appointments this week</p>
          </div>
        </div>
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EAEAEA" />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#777777', fontSize: 12 }} 
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#777777', fontSize: 12 }} 
                allowDecimals={false}
              />
              <Tooltip 
                cursor={{ fill: '#F4F4F4' }}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
              />
              <Bar dataKey="bookings" radius={[6, 6, 0, 0]} maxBarSize={40}>
                {weeklyData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.bookings > 0 ? '#C7F33C' : '#F4F4F4'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Donut Chart */}
      <div className="card-brand bg-white p-6">
        <h2 className="text-lg font-semibold mb-2">Appointment Status</h2>
        <p className="text-sm text-muted-foreground mb-6">Overall status breakdown</p>
        
        {statusData.length > 0 ? (
          <>
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            {/* Dynamic Legend */}
            <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 mt-4">
              {statusData.map((entry, index) => (
                <div key={index} className="flex items-center gap-2 text-xs font-medium">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
                  {entry.name} ({entry.value})
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="h-[250px] flex items-center justify-center text-sm text-muted-foreground">
            No appointment data yet.
          </div>
        )}
      </div>

    </div>
  );
}