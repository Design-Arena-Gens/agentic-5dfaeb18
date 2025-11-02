'use client';

import { useState, useEffect } from 'react';
import { Trade, TradeLog, AgentStatus } from '@/types';
import {
  Activity,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  XCircle,
  RefreshCw,
  Power,
  PowerOff,
  Download,
  Trash2
} from 'lucide-react';

export default function Home() {
  const [status, setStatus] = useState<AgentStatus | null>(null);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [logs, setLogs] = useState<TradeLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');

  useEffect(() => {
    const auth = localStorage.getItem('authenticated');
    if (auth === 'true') {
      setAuthenticated(true);
      fetchData();
      const interval = setInterval(fetchData, 2000);
      return () => clearInterval(interval);
    } else {
      setLoading(false);
    }
  }, [authenticated]);

  const handleLogin = () => {
    if (password === 'admin123') {
      setAuthenticated(true);
      localStorage.setItem('authenticated', 'true');
      fetchData();
    } else {
      alert('Invalid password');
    }
  };

  const fetchData = async () => {
    try {
      const [statusRes, tradesRes, logsRes] = await Promise.all([
        fetch('/api/agent/status'),
        fetch('/api/agent/trades'),
        fetch('/api/agent/logs')
      ]);

      const statusData = await statusRes.json();
      const tradesData = await tradesRes.json();
      const logsData = await logsRes.json();

      setStatus(statusData);
      setTrades(tradesData);
      setLogs(logsData);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  const toggleAgent = async () => {
    try {
      const endpoint = status?.isActive ? '/api/agent/stop' : '/api/agent/start';
      await fetch(endpoint, { method: 'POST' });
      fetchData();
    } catch (error) {
      console.error('Error toggling agent:', error);
    }
  };

  const toggleMirroring = async () => {
    try {
      await fetch('/api/agent/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: !status?.isActive })
      });
      fetchData();
    } catch (error) {
      console.error('Error toggling mirroring:', error);
    }
  };

  const clearData = async () => {
    if (!confirm('Are you sure you want to clear all trade history and logs?')) {
      return;
    }
    try {
      await fetch('/api/agent/clear', { method: 'POST' });
      fetchData();
    } catch (error) {
      console.error('Error clearing data:', error);
    }
  };

  const exportData = () => {
    const data = { trades, logs, status };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trade-mirror-export-${new Date().toISOString()}.json`;
    a.click();
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="bg-gray-800 p-8 rounded-lg shadow-xl max-w-md w-full">
          <h1 className="text-2xl font-bold text-white mb-6 text-center">
            Trade Mirroring Agent
          </h1>
          <p className="text-gray-400 mb-4 text-center">Enter password to access</p>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
            className="w-full px-4 py-2 bg-gray-700 text-white rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Password"
          />
          <button
            onClick={handleLogin}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition"
          >
            Login
          </button>
          <p className="text-gray-500 text-sm mt-4 text-center">
            Demo password: admin123
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  const formatUptime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
  };

  const successRate = status && status.totalTrades > 0
    ? ((status.successfulTrades / status.totalTrades) * 100).toFixed(1)
    : '0.0';

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
              <Activity className="w-10 h-10 text-blue-500" />
              Trade Mirroring Agent
            </h1>
            <p className="text-gray-400">MoxyAI → Your Trading Platform</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={exportData}
              className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg flex items-center gap-2 transition"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
            <button
              onClick={clearData}
              className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg flex items-center gap-2 transition"
            >
              <Trash2 className="w-4 h-4" />
              Clear
            </button>
            <button
              onClick={toggleAgent}
              className={`${
                status?.isActive ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'
              } px-6 py-2 rounded-lg font-semibold flex items-center gap-2 transition`}
            >
              {status?.isActive ? (
                <>
                  <PowerOff className="w-5 h-5" />
                  Stop Agent
                </>
              ) : (
                <>
                  <Power className="w-5 h-5" />
                  Start Agent
                </>
              )}
            </button>
          </div>
        </div>

        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-gray-800 rounded-lg p-6">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-gray-400 text-sm">Agent Status</h3>
              {status?.isActive ? (
                <Activity className="w-5 h-5 text-green-500 animate-pulse" />
              ) : (
                <AlertCircle className="w-5 h-5 text-gray-500" />
              )}
            </div>
            <p className="text-2xl font-bold">
              {status?.isActive ? 'Active' : 'Stopped'}
            </p>
            <p className="text-gray-500 text-sm mt-1">
              Uptime: {status ? formatUptime(status.uptime) : '0h 0m 0s'}
            </p>
          </div>

          <div className="bg-gray-800 rounded-lg p-6">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-gray-400 text-sm">Total Trades</h3>
              <TrendingUp className="w-5 h-5 text-blue-500" />
            </div>
            <p className="text-2xl font-bold">{status?.totalTrades || 0}</p>
            <p className="text-gray-500 text-sm mt-1">
              Mirrored from MoxyAI
            </p>
          </div>

          <div className="bg-gray-800 rounded-lg p-6">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-gray-400 text-sm">Success Rate</h3>
              <CheckCircle className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-2xl font-bold">{successRate}%</p>
            <p className="text-gray-500 text-sm mt-1">
              {status?.successfulTrades || 0} successful
            </p>
          </div>

          <div className="bg-gray-800 rounded-lg p-6">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-gray-400 text-sm">Failed Trades</h3>
              <XCircle className="w-5 h-5 text-red-500" />
            </div>
            <p className="text-2xl font-bold">{status?.failedTrades || 0}</p>
            <p className="text-gray-500 text-sm mt-1">
              Require attention
            </p>
          </div>
        </div>

        {/* Trades Table */}
        <div className="bg-gray-800 rounded-lg p-6 mb-8">
          <h2 className="text-2xl font-bold mb-4">Recent Trades</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left border-b border-gray-700">
                  <th className="pb-3 text-gray-400">Time</th>
                  <th className="pb-3 text-gray-400">Pair</th>
                  <th className="pb-3 text-gray-400">Direction</th>
                  <th className="pb-3 text-gray-400">Entry</th>
                  <th className="pb-3 text-gray-400">Lot Size</th>
                  <th className="pb-3 text-gray-400">SL/TP</th>
                  <th className="pb-3 text-gray-400">Status</th>
                  <th className="pb-3 text-gray-400">Order ID</th>
                </tr>
              </thead>
              <tbody>
                {trades.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-8 text-gray-500">
                      No trades yet. Waiting for signals from MoxyAI...
                    </td>
                  </tr>
                ) : (
                  trades.slice(0, 20).map((trade) => (
                    <tr key={trade.id} className="border-b border-gray-700">
                      <td className="py-3 text-sm">
                        {new Date(trade.timestamp).toLocaleTimeString()}
                      </td>
                      <td className="py-3 font-semibold">{trade.pair}</td>
                      <td className="py-3">
                        <span
                          className={`px-2 py-1 rounded text-xs font-semibold ${
                            trade.direction === 'BUY'
                              ? 'bg-green-500/20 text-green-400'
                              : 'bg-red-500/20 text-red-400'
                          }`}
                        >
                          {trade.direction}
                        </span>
                      </td>
                      <td className="py-3">{trade.entryPrice.toFixed(5)}</td>
                      <td className="py-3">{trade.lotSize}</td>
                      <td className="py-3 text-sm">
                        <div>{trade.stopLoss.toFixed(5)}</div>
                        <div className="text-gray-500">{trade.takeProfit.toFixed(5)}</div>
                      </td>
                      <td className="py-3">
                        <span
                          className={`px-2 py-1 rounded text-xs font-semibold ${
                            trade.status === 'SUCCESS'
                              ? 'bg-green-500/20 text-green-400'
                              : trade.status === 'FAILED'
                              ? 'bg-red-500/20 text-red-400'
                              : trade.status === 'RETRYING'
                              ? 'bg-yellow-500/20 text-yellow-400'
                              : 'bg-blue-500/20 text-blue-400'
                          }`}
                        >
                          {trade.status}
                        </span>
                      </td>
                      <td className="py-3 text-sm text-gray-400">
                        {trade.platformOrderId || '-'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Logs */}
        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-2xl font-bold mb-4">Activity Log</h2>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {logs.length === 0 ? (
              <p className="text-center py-8 text-gray-500">No activity logs yet</p>
            ) : (
              logs.slice(0, 50).map((log) => (
                <div
                  key={log.id}
                  className={`p-3 rounded-lg flex items-start gap-3 ${
                    log.status === 'SUCCESS' ? 'bg-gray-700/50' : 'bg-red-900/20'
                  }`}
                >
                  {log.status === 'SUCCESS' ? (
                    <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-300">{log.message}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(log.timestamp).toLocaleString()} • {log.tradeId}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
