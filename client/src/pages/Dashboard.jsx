import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Line } from 'react-chartjs-2';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  Title, 
  Tooltip, 
  Legend 
} from 'chart.js';
import { PieChart, TrendingUp, Plus, Activity } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const Dashboard = () => {
  const [resources, setResources] = useState([]);
  const [newResource, setNewResource] = useState({ name: '', type: '', quantity: '' });
  const [aiInsights, setAiInsights] = useState({});

  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/resources', {
        headers: { 'x-auth-token': localStorage.getItem('token') }
      });
      setResources(res.data);
      if (res.data.length > 0) {
        analyzeResource(res.data[0]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const addResource = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/resources', newResource, {
        headers: { 'x-auth-token': localStorage.getItem('token') }
      });
      fetchResources();
      setNewResource({ name: '', type: '', quantity: '' });
    } catch (err) {
      console.error(err);
    }
  };

  const analyzeResource = async (resource) => {
    const history = resource.usageHistory.map(h => h.value);
    if (history.length < 2) return;
    
    try {
      const predRes = await axios.post('http://localhost:8000/predict', { history });
      const analysisRes = await axios.post('http://localhost:8000/analyze', { history });
      setAiInsights(prev => ({ 
        ...prev, 
        [resource._id]: { prediction: predRes.data.prediction, analysis: analysisRes.data.analysis } 
      }));
    } catch (err) {
      console.error(err);
    }
  };

  const chartData = {
    labels: ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5'],
    datasets: [{
      label: 'Resource Usage',
      data: resources[0]?.usageHistory.map(h => h.value) || [10, 20, 15, 30, 25],
      borderColor: '#38bdf8',
      backgroundColor: 'rgba(56, 189, 248, 0.2)',
      tension: 0.4,
      fill: true
    }]
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight">Resource Dashboard</h1>
          <p className="text-slate-400">Manage and predict your resource allocation with AI.</p>
        </div>
        <button 
          onClick={() => document.getElementById('add-modal').classList.toggle('hidden')}
          className="flex items-center gap-2 bg-sky-600 hover:bg-sky-500 text-white px-6 py-3 rounded-xl transition-all"
        >
          <Plus size={20} />
          New Resource
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="glass-card p-6 rounded-2xl">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <TrendingUp className="text-sky-400" />
              Resource Trends
            </h3>
            <div className="h-64">
              <Line data={chartData} options={{ maintainAspectRatio: false }} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {resources.map(res => (
              <div key={res._id} className="glass-card p-6 rounded-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <PieChart size={80} />
                </div>
                <h4 className="text-xl font-bold mb-2">{res.name}</h4>
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-slate-400 text-sm">Target Quantity</p>
                    <p className="text-3xl font-bold text-sky-400">{res.quantity}</p>
                  </div>
                  {aiInsights[res._id] && (
                    <div className="text-right">
                      <p className="text-emerald-400 text-sm font-medium flex items-center gap-1 justify-end">
                        <Activity size={14} /> AI Prediction
                      </p>
                      <p className="text-2xl font-bold text-emerald-400">
                        {aiInsights[res._id].prediction.toFixed(1)}
                      </p>
                    </div>
                  )}
                </div>
                {aiInsights[res._id] && (
                  <p className="mt-4 text-xs text-slate-500 italic bg-white/5 p-2 rounded">
                    "{aiInsights[res._id].analysis}"
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-8">
          <div id="add-modal" className="glass-card p-6 rounded-2xl border-emerald-500/20">
            <h3 className="text-xl font-bold mb-6">Add New Resource</h3>
            <form onSubmit={addResource} className="space-y-4">
              <input 
                placeholder="Name" 
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3"
                value={newResource.name}
                onChange={e => setNewResource({...newResource, name: e.target.value})}
                required
              />
              <input 
                placeholder="Type" 
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3"
                value={newResource.type}
                onChange={e => setNewResource({...newResource, type: e.target.value})}
                required
              />
              <input 
                type="number" 
                placeholder="Initial Quantity" 
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3"
                value={newResource.quantity}
                onChange={e => setNewResource({...newResource, quantity: e.target.value})}
                required
              />
              <button className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-lg font-bold">
                Create Resource
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
