import React, { useState, useEffect } from 'react';
import apiClient from '../api/apiClient';
import { Line, Bar } from 'react-chartjs-2';
import { 
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler 
} from 'chart.js';
import { BarChart3, TrendingUp, Sparkles, Activity, PieChart, Layers } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

const AnalyticsDashboard = () => {
  const [resources, setResources] = useState([]);
  const [selectedRes, setSelectedRes] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async () => {
    try {
      const res = await apiClient.get('/resources');
      setResources(res.data);
      if (res.data.length > 0) handleSelect(res.data[0]);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelect = async (res) => {
    setSelectedRes(res);
    setLoading(true);
    try {
      const history = "12,14,11,18,22,25,28"; // In production, this would come from a usageHistory field
      const predRes = await apiClient.get(`/prediction?history=${history}&resourceId=${res._id}`);
      setPrediction(predRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const lineData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      label: 'Hourly Usage Trend',
      data: [12, 14, 11, 18, 22, 25, 28],
      borderColor: '#6366f1',
      backgroundColor: 'rgba(99, 102, 241, 0.1)',
      fill: true,
      tension: 0.4,
      pointRadius: 4,
    }]
  };

  const barData = {
    labels: resources.map(r => r.location),
    datasets: [
      {
        label: 'Available',
        data: resources.map(r => r.available),
        backgroundColor: '#38bdf8',
        borderRadius: 8,
      },
      {
        label: 'Utilized',
        data: resources.map(r => r.used),
        backgroundColor: '#f43f5e',
        borderRadius: 8,
      }
    ]
  };

  return (
    <div className="space-y-12 pb-20">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-5xl font-black tracking-tighter flex items-center gap-3">
            <BarChart3 className="text-indigo-500" size={44} /> ANALYTICS<span className="text-indigo-400">HUB</span>
          </h1>
          <p className="text-slate-400 mt-2 font-medium">Predictive modeling and comparative resource analysis.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-indigo-500/10 border border-indigo-500/20 rounded-xl">
          <Activity size={16} className="text-indigo-400 animate-pulse" />
          <span className="text-xs font-black text-indigo-400 uppercase tracking-widest">Live Engine Active</span>
        </div>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        <div className="xl:col-span-3 space-y-8">
          {/* Main Trend Chart */}
          <section className="glass-card p-8 rounded-3xl">
            <div className="flex justify-between items-center mb-10">
              <h3 className="text-2xl font-black flex items-center gap-3">
                <TrendingUp size={24} className="text-indigo-400" /> SYSTEM UTILIZATION TRENDS
              </h3>
              <div className="flex gap-2">
                {resources.map(res => (
                  <button 
                    key={res._id}
                    onClick={() => handleSelect(res)}
                    className={`px-4 py-1.5 rounded-lg text-xs font-black transition-all ${
                      selectedRes?._id === res._id 
                      ? 'bg-indigo-600 text-white shadow-lg' 
                      : 'bg-slate-800 text-slate-500 hover:text-white'
                    }`}
                  >
                    {res.type.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
            <div className="h-80 w-full">
              <Line 
                data={lineData} 
                options={{ 
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: {
                    y: { grid: { color: 'rgba(255,255,255,0.05)' } },
                    x: { grid: { display: false } }
                  }
                }} 
              />
            </div>
          </section>

          {/* Comparative Bar Chart */}
          <section className="glass-card p-8 rounded-3xl">
            <h3 className="text-2xl font-black mb-10 flex items-center gap-3">
              <Layers size={24} className="text-sky-400" /> RESOURCE COMPARISON
            </h3>
            <div className="h-80 w-full">
              <Bar 
                data={barData} 
                options={{ 
                  maintainAspectRatio: false,
                  plugins: { legend: { position: 'top', labels: { color: '#94a3b8', font: { weight: 'bold' } } } },
                  scales: {
                    y: { grid: { color: 'rgba(255,255,255,0.05)' }, stacked: false },
                    x: { grid: { display: false }, stacked: false }
                  }
                }} 
              />
            </div>
          </section>
        </div>

        {/* Sidebar Insights */}
        <aside className="space-y-8">
          <section className="glass-card p-8 rounded-3xl bg-indigo-600/10 border-indigo-500/20 relative overflow-hidden group">
            <div className="absolute -top-10 -right-10 opacity-10 group-hover:rotate-12 transition-transform">
              <Sparkles size={160} />
            </div>
            
            <div className="relative z-10">
              <div className="flex items-center gap-2 text-indigo-400 mb-8">
                <Sparkles size={24} />
                <h3 className="text-lg font-black tracking-widest uppercase">AI Demand Forecast</h3>
              </div>
              
              {loading ? (
                <div className="space-y-6">
                  <div className="h-12 bg-slate-800 rounded-2xl animate-pulse"></div>
                  <div className="space-y-2">
                    <div className="h-4 bg-slate-800 rounded animate-pulse w-3/4"></div>
                    <div className="h-4 bg-slate-800 rounded animate-pulse w-1/2"></div>
                  </div>
                </div>
              ) : prediction ? (
                <div className="space-y-8">
                  <div>
                    <p className="text-slate-400 text-xs font-black uppercase mb-2">Projected Next 24h</p>
                    <div className="relative inline-block">
                      <span className="text-6xl font-black text-white tabular-nums">{prediction.prediction.toFixed(1)}</span>
                      <span className="text-indigo-400 font-black ml-2 text-xl italic uppercase">Units</span>
                    </div>
                  </div>
                  
                  <div className="bg-black/40 p-5 rounded-2xl border border-white/5 backdrop-blur-md">
                    <div className="flex items-center gap-2 text-[10px] font-black text-indigo-300 mb-3 tracking-widest">
                      <Activity size={12} /> GEMINI NEURAL ANALYTICS
                    </div>
                    <p className="text-sm text-slate-300 leading-relaxed italic">
                      "{prediction.analysis}"
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-slate-500 text-sm italic py-10 text-center">Infrastructural data required for synthesis.</p>
              )}
            </div>
          </section>

          <section className="glass-card p-8 rounded-3xl border-slate-700/50">
            <h3 className="text-xl font-black mb-6 flex items-center gap-2">
              <PieChart size={20} className="text-slate-400" /> SYSTEM HEALTH
            </h3>
            <div className="space-y-6">
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-[10px] font-black text-slate-500 uppercase">Predictive Accuracy</p>
                  <p className="text-2xl font-bold">98.4%</p>
                </div>
                <div className="w-24 bg-slate-800 h-1.5 rounded-full overflow-hidden mb-1">
                  <div className="h-full bg-emerald-500 w-[98%]" />
                </div>
              </div>
              <div className="flex justify-between items-end border-t border-slate-800 pt-6">
                <div>
                  <p className="text-[10px] font-black text-slate-500 uppercase">Data Throughput</p>
                  <p className="text-2xl font-bold">1.2 GB/s</p>
                </div>
                <div className="w-24 bg-slate-800 h-1.5 rounded-full overflow-hidden mb-1">
                  <div className="h-full bg-indigo-500 w-[70%]" />
                </div>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
