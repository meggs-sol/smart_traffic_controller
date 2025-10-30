import React, { useState, useEffect, useMemo } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { AlertCircle, Activity, Clock, Zap, TrendingDown, AlertTriangle, Ambulance, CheckCircle, Info, Settings, Play } from 'lucide-react';

// ----- Fuzzy Logic Engine (kept compact and deterministic) -----
class FuzzyLogicEngine {
  static calculateGreenTime(density, emergencyCount, laneDistance, hour, vehicleCount) {
    if (emergencyCount > 0) {
      const baseClearanceTime = 15;
      const vehicleFactor = Math.ceil(vehicleCount / 8);
      const densityFactor = Math.ceil(density * 10);
      const clearanceTime = baseClearanceTime + vehicleFactor + densityFactor;

      return {
        time: Math.min(clearanceTime, 45),
        reason: `Emergency clearance — estimated ${clearanceTime}s`,
        priority: 'EMERGENCY',
        clearancePhase: true
      };
    }

    const densityLevel = this.fuzzifyDensity(density);
    const distanceLevel = this.fuzzifyDistance(laneDistance);
    const trafficLevel = this.fuzzifyTimeOfDay(hour);

    let baseTime = 15;
    if (densityLevel === 'very_high' && trafficLevel === 'rush_hour') baseTime = 38;
    else if (densityLevel === 'very_high') baseTime = 32;
    else if (densityLevel === 'high' && trafficLevel === 'rush_hour') baseTime = 28;
    else if (densityLevel === 'high') baseTime = 24;
    else if (densityLevel === 'medium') baseTime = 18;
    else if (densityLevel === 'low') baseTime = 12;
    else baseTime = 8;

    if (distanceLevel === 'long') baseTime *= 1.12;
    else if (distanceLevel === 'short') baseTime *= 0.9;

    const reason = `Density: ${densityLevel.replace('_', ' ')}, Period: ${trafficLevel.replace('_', ' ')}`;
    return { time: Math.round(baseTime), reason, priority: 'NORMAL', clearancePhase: false };
  }

  static fuzzifyDensity(d) {
    if (d > 0.8) return 'very_high';
    if (d > 0.6) return 'high';
    if (d > 0.4) return 'medium';
    if (d > 0.2) return 'low';
    return 'very_low';
  }
  static fuzzifyDistance(d) {
    if (d > 150) return 'long';
    if (d > 100) return 'medium';
    return 'short';
  }
  static fuzzifyTimeOfDay(h) {
    if ((h >= 7 && h <= 9) || (h >= 17 && h <= 19)) return 'rush_hour';
    if (h >= 22 || h <= 5) return 'night';
    return 'normal';
  }
}

// ----- Utilities -----
const LANES = ['A', 'B', 'C', 'D'];
const generateTrafficData = (lane, hour, forceEmergency = false) => {
  const isRushHour = (hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19);
  const baseMultiplier = isRushHour ? 1.5 : 1.0;
  const vehicleCount = Math.floor(Math.random() * 40 * baseMultiplier) + 8;
  const laneDistance = 80 + Math.random() * 120;
  const density = Math.min(vehicleCount / (laneDistance / 10), 1);
  const emergencyCount = forceEmergency ? 1 : (Math.random() > 0.985 ? 1 : 0);

  return {
    lane,
    vehicleCount,
    laneDistance: Math.round(laneDistance),
    density: parseFloat(density.toFixed(2)),
    emergencyCount,
    timestamp: Date.now()
  };
};

// ----- Small presentational components -----
const ComparisonChart = ({ data }) => (
  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
    <h3 className="text-lg font-semibold text-gray-800 mb-3">Performance comparison</h3>
    <div style={{ height: 240 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ left: 0, right: 0, top: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
          <XAxis dataKey="metric" tick={{ fill: '#6B7280' }} />
          <YAxis tick={{ fill: '#6B7280' }} />
          <Tooltip wrapperStyle={{ borderRadius: 8 }} />
          <Legend />
          <Bar dataKey="traditional" name="Traditional" radius={[6,6,0,0]} />
          <Bar dataKey="fuzzy" name="Fuzzy" radius={[6,6,0,0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  </div>
);

const InfoPanel = ({ systemMetrics, historicalData }) => (
  <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
    <div className="flex flex-col md:flex-row gap-6">
      <div className="flex-1">
        <div className="flex items-start gap-4">
          <Info className="text-sky-600" size={26} />
          <div>
            <h3 className="text-lg font-semibold text-gray-900">How it works</h3>
            <p className="text-sm text-gray-600 mt-1">Adaptive fuzzy logic adjusts green time per lane and elevates emergency clearance. Live simulation uses synthetic data and updates every 5s.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 text-sm text-gray-700">
          <div className="flex items-start gap-3">
            <CheckCircle className="text-green-600" size={18} />
            <div>
              <div className="font-medium">Fuzzy decisions</div>
              <div className="text-xs">Calculates dynamic 8–45s green windows</div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Ambulance className="text-rose-600" size={18} />
            <div>
              <div className="font-medium">Emergency priority</div>
              <div className="text-xs">Immediate green for emergency lanes with clearance estimate</div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Zap className="text-amber-500" size={18} />
            <div>
              <div className="font-medium">Clearance protocol</div>
              <div className="text-xs">Extends green to safely evacuate queue</div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Activity className="text-violet-600" size={18} />
            <div>
              <div className="font-medium">Continuous adaptation</div>
              <div className="text-xs">Re-evaluates every cycle to keep flow optimal</div>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full md:w-64 bg-slate-50 p-4 rounded-xl border border-slate-100">
        <div className="flex items-center justify-between mb-3">
          <div className="text-sm font-semibold text-slate-700">System Efficiency</div>
          <div className="text-2xl font-bold text-slate-900">{systemMetrics.efficiency}%</div>
        </div>
        <div className="text-xs text-slate-500">Emergencies: {systemMetrics.totalEmergencies} • Cleared: {systemMetrics.emergenciesCleared}</div>
      </div>
    </div>

    <div className="mt-4">
      <ComparisonChart data={historicalData} />
    </div>
  </section>
);

const TrafficLane = ({ lane, data, signal, greenTime, fuzzyDecision, isActive, clearanceProgress }) => {
  const densityPct = Math.round((data.density || 0) * 100);
  const densityColor = data.density > 0.8 ? 'bg-rose-500' : data.density > 0.6 ? 'bg-orange-500' : data.density > 0.4 ? 'bg-yellow-400' : 'bg-emerald-500';

  return (
    <article className={`bg-white rounded-xl p-5 shadow-sm border ${isActive ? 'ring-2 ring-sky-200 border-sky-100' : 'border-gray-100'}`} aria-live="polite">
      <div className="flex justify-between items-center mb-3">
        <div>
          <h4 className="text-lg font-semibold text-gray-800">Lane {lane}</h4>
          <div className="text-xs text-gray-500">{new Date(data.timestamp).toLocaleTimeString()}</div>
        </div>

        <div className={`px-3 py-1 rounded-full text-sm font-semibold ${signal === 'GREEN' ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'}`}>
          {signal}
        </div>
      </div>

      {data.emergencyCount > 0 && (
        <div className="bg-rose-50 border border-rose-100 rounded-md p-3 mb-3">
          <div className="flex items-center gap-2">
            <Ambulance className="text-rose-600" size={18} />
            <div className="text-sm font-semibold text-rose-700">Emergency vehicle detected</div>
          </div>

          {fuzzyDecision?.clearancePhase && (
            <div className="mt-2 text-xs text-rose-700">
              <div>{fuzzyDecision.reason}</div>
              <div className="mt-2">
                <div className="w-full bg-rose-200 rounded-full h-2 overflow-hidden">
                  <div className="h-full bg-rose-600 transition-all" style={{ width: `${clearanceProgress ?? 0}%` }} />
                </div>
                <div className="text-right text-xxs text-rose-600 mt-1">{Math.round(clearanceProgress ?? 0)}% cleared</div>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 mb-3">
        <div className="p-3 rounded-md bg-slate-50 border border-slate-100">
          <div className="text-xs text-gray-500">Vehicles</div>
          <div className="text-xl font-bold text-slate-800">{data.vehicleCount}</div>
        </div>
        <div className="p-3 rounded-md bg-slate-50 border border-slate-100">
          <div className="text-xs text-gray-500">Distance</div>
          <div className="text-xl font-bold text-slate-800">{data.laneDistance} m</div>
        </div>
      </div>

      <div className="mb-3">
        <div className="flex justify-between text-xs text-gray-600 mb-2">
          <div>Density</div>
          <div className="font-medium">{densityPct}%</div>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
          <div className={`${densityColor} h-full`} style={{ width: `${densityPct}%` }} />
        </div>
      </div>

      <div className={`p-3 rounded-md border ${fuzzyDecision?.priority === 'EMERGENCY' ? 'bg-rose-50 border-rose-200' : 'bg-emerald-50 border-emerald-200'}`}>
        <div className="flex items-center justify-between mb-1">
          <div className="text-sm font-semibold text-gray-800">{fuzzyDecision?.priority === 'EMERGENCY' ? 'Clearance time' : 'Optimized green time'}</div>
          <div className="text-sm text-gray-500">{fuzzyDecision?.priority === 'EMERGENCY' ? 'Emergency' : 'Normal'}</div>
        </div>
        <div className="text-2xl font-bold text-gray-900">{greenTime}s</div>
        {fuzzyDecision?.reason && <div className="text-xs text-gray-600 mt-1">{fuzzyDecision.reason}</div>}
      </div>
    </article>
  );
};

const MetricsPanel = ({ metrics }) => {
  const improvement = Math.round(((metrics.traditional.avgWaitTime - metrics.fuzzy.avgWaitTime) / metrics.traditional.avgWaitTime) * 100);
  const fuelSavings = Math.round(((metrics.traditional.fuelConsumption - metrics.fuzzy.fuelConsumption) / metrics.traditional.fuelConsumption) * 100);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-500 p-2 rounded-md">
            <Clock className="text-white" size={20} />
          </div>
          <div>
            <div className="text-xs text-gray-500">Wait time reduction</div>
            <div className="text-lg font-semibold">{improvement}%</div>
          </div>
        </div>
        <div className="text-xs text-gray-500 mt-2">Fuzzy: {metrics.fuzzy.avgWaitTime}s • Traditional: {metrics.traditional.avgWaitTime}s</div>
      </div>

      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-blue-500 p-2 rounded-md">
            <TrendingDown className="text-white" size={20} />
          </div>
          <div>
            <div className="text-xs text-gray-500">Fuel savings</div>
            <div className="text-lg font-semibold">{fuelSavings}%</div>
          </div>
        </div>
        <div className="text-xs text-gray-500 mt-2">From {metrics.traditional.fuelConsumption}L to {metrics.fuzzy.fuelConsumption}L</div>
      </div>

      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-violet-500 p-2 rounded-md">
            <Activity className="text-white" size={20} />
          </div>
          <div>
            <div className="text-xs text-gray-500">Efficiency index</div>
            <div className="text-lg font-semibold">{metrics.fuzzy.efficiency}</div>
          </div>
        </div>
        <div className="text-xs text-gray-500 mt-2">Traditional: {metrics.traditional.efficiency}</div>
      </div>
    </div>
  );
};

// ----- Main App -----
export default function App() {
  const [currentHour, setCurrentHour] = useState(8);
  const [lanes, setLanes] = useState(() => {
    const init = {};
    LANES.forEach(l => (init[l] = generateTrafficData(l, 8)));
    return init;
  });

  const [activeLane, setActiveLane] = useState('A');
  const [signals, setSignals] = useState({ A: 'GREEN', B: 'RED', C: 'RED', D: 'RED' });
  const [greenTimes, setGreenTimes] = useState({ A: 20, B: 15, C: 15, D: 15 });
  const [fuzzyDecisions, setFuzzyDecisions] = useState({});
  const [countdown, setCountdown] = useState(20);
  const [clearanceProgress, setClearanceProgress] = useState({});
  const [emergencyHandled, setEmergencyHandled] = useState({});

  const [systemMetrics, setSystemMetrics] = useState({ totalEmergencies: 0, avgDelay: 0, efficiency: 88, emergenciesCleared: 0 });

  const historicalData = useMemo(() => [
    { metric: 'Avg Wait (s)', traditional: 45, fuzzy: 28 },
    { metric: 'Throughput (v/min)', traditional: 12, fuzzy: 18 },
    { metric: 'Fuel (L/hr)', traditional: 85, fuzzy: 52 },
    { metric: 'Efficiency', traditional: 65, fuzzy: 88 }
  ], []);

  const comparisonMetrics = useMemo(() => ({
    traditional: { avgWaitTime: 45, fuelConsumption: 85, throughput: 12, efficiency: 65 },
    fuzzy: { avgWaitTime: 28, fuelConsumption: 52, throughput: 18, efficiency: 88 }
  }), []);

  // Refresh synthetic traffic every 5s
  useEffect(() => {
    const id = setInterval(() => {
      setLanes(prev => {
        const next = {};
        LANES.forEach(l => {
          next[l] = emergencyHandled[l] ? generateTrafficData(l, currentHour, false) : generateTrafficData(l, currentHour);
        });
        return next;
      });
    }, 5000);
    return () => clearInterval(id);
  }, [currentHour, emergencyHandled]);

  // Compute fuzzy decisions whenever lanes or hour change
  useEffect(() => {
    const decisions = {};
    const times = {};
    LANES.forEach(l => {
      const d = lanes[l] || generateTrafficData(l, currentHour);
      const decision = FuzzyLogicEngine.calculateGreenTime(d.density, d.emergencyCount, d.laneDistance, currentHour, d.vehicleCount);
      decisions[l] = decision;
      times[l] = decision.time;
    });

    setFuzzyDecisions(decisions);
    setGreenTimes(times);

    const totalEmergencies = Object.values(lanes).reduce((s, v) => s + (v?.emergencyCount || 0), 0);
    const avgDensity = Object.values(lanes).reduce((s, v) => s + (v?.density || 0), 0) / LANES.length;

    setSystemMetrics(prev => ({
      totalEmergencies,
      avgDelay: Math.round(28 + (avgDensity * 20)),
      efficiency: Math.max(50, Math.round(88 - (avgDensity * 10))),
      emergenciesCleared: prev.emergenciesCleared
    }));
  }, [lanes, currentHour]);

  // If emergency detected, switch to it
  useEffect(() => {
    const emergencyLane = LANES.find(l => lanes[l]?.emergencyCount > 0 && !emergencyHandled[l]);
    if (emergencyLane && activeLane !== emergencyLane) {
      setActiveLane(emergencyLane);
      setSignals(LANES.reduce((s, l) => ({ ...s, [l]: l === emergencyLane ? 'GREEN' : 'RED' }), {}));
      setCountdown(prev => (greenTimes[emergencyLane] ?? 20));
      setClearanceProgress({ [emergencyLane]: 0 });
    }
  }, [lanes, emergencyHandled, activeLane, greenTimes]);

  // Update clearance progress when countdown changes
  useEffect(() => {
    if (fuzzyDecisions[activeLane]?.priority === 'EMERGENCY') {
      const maxTime = greenTimes[activeLane] || 1;
      const elapsed = maxTime - countdown;
      const pct = Math.min(100, Math.round((elapsed / maxTime) * 100));
      setClearanceProgress({ [activeLane]: pct });
    }
  }, [countdown, activeLane, greenTimes, fuzzyDecisions]);

  // Main countdown / cycle
  useEffect(() => {
    const tick = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          // If emergency was active, mark handled
          if (fuzzyDecisions[activeLane]?.priority === 'EMERGENCY') {
            setEmergencyHandled(prev => ({ ...prev, [activeLane]: true }));
            setSystemMetrics(prev => ({ ...prev, emergenciesCleared: prev.emergenciesCleared + 1 }));
            setClearanceProgress({});

            // release the handled flag after a short cooldown
            setTimeout(() => {
              setEmergencyHandled(prev => {
                const copy = { ...prev };
                delete copy[activeLane];
                return copy;
              });
            }, 10000);
          }

          const order = LANES;
          const next = order[(order.indexOf(activeLane) + 1) % order.length];
          const emergencyLane = order.find(l => lanes[l]?.emergencyCount > 0 && !emergencyHandled[l]);
          const target = emergencyLane || next;

          setActiveLane(target);
          setSignals(order.reduce((s, l) => ({ ...s, [l]: l === target ? 'GREEN' : 'RED' }), {}));

          return greenTimes[target] ?? 12;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(tick);
  }, [activeLane, greenTimes, lanes, fuzzyDecisions, emergencyHandled]);

  // Helper to trigger a forced emergency on a lane (development/demo)
  const triggerEmergency = (lane) => {
    setLanes(prev => ({ ...prev, [lane]: { ...(prev[lane] || {}), emergencyCount: 1, timestamp: Date.now() } }));
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <header className="max-w-7xl mx-auto mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Smart Traffic Control</h1>
          <p className="text-sm text-slate-600">Fuzzy logic intersection controller — emergency-aware, production-ready UI mock</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-sm text-slate-700">Hour</div>
          <input aria-label="Simulation hour" type="range" min={0} max={23} value={currentHour} onChange={(e) => setCurrentHour(Number(e.target.value))} className="w-40" />
          <div className="text-sm font-medium text-slate-800">{currentHour}:00</div>

          <button onClick={() => triggerEmergency('A')} className="ml-2 inline-flex items-center gap-2 bg-rose-600 text-white px-3 py-2 rounded-md text-sm">
            <Ambulance size={16} /> Trigger A
          </button>

          <div className="p-2 bg-white rounded-md border border-gray-100 shadow-sm">
            <div className="text-xs text-slate-500">Status</div>
            <div className="text-sm font-semibold text-slate-800 flex items-center gap-2"><Activity size={14} /> Running</div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto space-y-6">
        <InfoPanel systemMetrics={systemMetrics} historicalData={historicalData} />

        <MetricsPanel metrics={comparisonMetrics} />

        <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {LANES.map(l => (
            <TrafficLane
              key={l}
              lane={l}
              data={lanes[l] || generateTrafficData(l, currentHour)}
              signal={signals[l]}
              greenTime={greenTimes[l]}
              fuzzyDecision={fuzzyDecisions[l]}
              isActive={activeLane === l}
              clearanceProgress={clearanceProgress[l]}
            />
          ))}
        </section>

        <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="bg-rose-500 p-2 rounded-md"><AlertCircle className="text-white" size={18} /></div>
              <div>
                <div className="text-xs text-gray-500">Active emergencies</div>
                <div className="text-lg font-semibold text-rose-700">{systemMetrics.totalEmergencies}</div>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="bg-emerald-500 p-2 rounded-md"><CheckCircle className="text-white" size={18} /></div>
              <div>
                <div className="text-xs text-gray-500">Emergencies cleared</div>
                <div className="text-lg font-semibold text-emerald-700">{systemMetrics.emergenciesCleared}</div>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="bg-yellow-500 p-2 rounded-md"><Clock className="text-white" size={18} /></div>
              <div>
                <div className="text-xs text-gray-500">Avg delay</div>
                <div className="text-lg font-semibold text-yellow-700">{systemMetrics.avgDelay}s</div>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="bg-violet-500 p-2 rounded-md"><Zap className="text-white" size={18} /></div>
              <div>
                <div className="text-xs text-gray-500">Efficiency</div>
                <div className="text-lg font-semibold text-violet-700">{systemMetrics.efficiency}%</div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
