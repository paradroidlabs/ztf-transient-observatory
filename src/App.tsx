import React, { useState, useEffect, useRef } from 'react';
import { Telescope, RefreshCw, Activity, Filter, Star, Zap, CircleDot, Download, Upload, Terminal, Copy, ExternalLink, Map, BookOpen, Search, Maximize, X } from 'lucide-react';
import * as d3 from 'd3';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ZAxis, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Cell } from 'recharts';

// @ts-ignore
const appId = typeof __app_id !== 'undefined' ? __app_id : '6a2bf3ec-f6be-4fbc-824b-3ddf698cd4d3';

// --- Rigorous Timezone Utilities ---
const formatToEST = (dateObj: Date) => {
    return dateObj.toLocaleString('en-US', { 
        timeZone: 'America/New_York', 
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour12: false, 
        hour: '2-digit', 
        minute:'2-digit', 
        second:'2-digit', 
        timeZoneName: 'short'
    });
};

const mjdToDate = (mjd: number | null) => {
  if (!mjd) return 'Unknown Time';
  const unixTime = (mjd - 40587) * 86400000;
  return formatToEST(new Date(unixTime));
};

const getConsoleTimestamp = () => {
    return new Date().toLocaleTimeString('en-US', { 
        timeZone: 'America/New_York', 
        hour12: false, 
        hour: '2-digit', 
        minute:'2-digit', 
        second:'2-digit', 
        fractionalSecondDigits: 3 
    });
};

// Patched to prevent iOS auto-scroll layout jumps
const copyToClipboard = (text: string) => {
  try {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    // Force off-screen to prevent mobile scroll jumping
    textArea.style.position = 'fixed';
    textArea.style.top = '0';
    textArea.style.left = '0';
    textArea.style.opacity = '0';
    
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
    return true;
  } catch (err) {
    console.error('Fallback copy failed', err);
    return false;
  }
};

const getClassMeta = (className: string | null) => {
  const lowerClass = className?.toLowerCase() || '';
  if (lowerClass.includes('sn') || lowerClass.includes('supernova')) {
    return { label: 'Supernova', color: 'text-purple-400', fill: '#c084fc', bg: 'bg-purple-400/10', icon: Zap, wiki: 'https://en.wikipedia.org/wiki/Supernova' };
  }
  if (lowerClass.includes('agn') || lowerClass.includes('blazar')) {
    return { label: 'Active Galactic Nucleus', color: 'text-orange-400', fill: '#fb923c', bg: 'bg-orange-400/10', icon: CircleDot, wiki: 'https://en.wikipedia.org/wiki/Active_galactic_nucleus' };
  }
  if (lowerClass.includes('cv') || lowerClass.includes('var')) {
    return { label: 'Variable Star', color: 'text-blue-400', fill: '#60a5fa', bg: 'bg-blue-400/10', icon: Star, wiki: 'https://en.wikipedia.org/wiki/Variable_star' };
  }
  return { label: className || 'Unclassified', color: 'text-slate-400', fill: '#94a3b8', bg: 'bg-slate-800', icon: Activity, wiki: 'https://en.wikipedia.org/wiki/Transient_astronomical_event' };
};

// --- Main Application ---
const SkyMap = ({ alerts, getClassMeta, onSelect }: { alerts: any[], getClassMeta: (cls: string | null) => any, onSelect?: (a: any) => void }) => {
  const data = alerts.filter(a => a.meanra != null && a.meandec != null).map(a => ({
    ...a,
    fill: getClassMeta(a.class).fill
  }));

  return (
    <div className="relative w-full h-[280px] bg-slate-950 rounded-lg border border-slate-800 shadow-inner group">
      <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
        <ScatterChart margin={{ top: 25, right: 25, bottom: 25, left: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis 
            dataKey="meanra" 
            type="number" 
            name="RA" 
            domain={['auto', 'auto']} 
            reversed 
            stroke="#475569" 
            tick={{ fill: '#64748b', fontSize: 11 }} 
            label={{ value: 'Right Ascension (°)', position: 'bottom', fill: '#64748b', fontSize: 12, offset: 5 }}
            tickFormatter={(v) => v.toFixed(2)}
          />
          <YAxis 
            dataKey="meandec" 
            type="number" 
            name="Dec" 
            domain={['auto', 'auto']} 
            stroke="#475569" 
            tick={{ fill: '#64748b', fontSize: 11 }} 
            label={{ value: 'Declination (°)', angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 12, offset: 10 }}
            tickFormatter={(v) => v.toFixed(2)}
          />
          <Tooltip 
            cursor={{ strokeDasharray: '3 3' }}
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const data = payload[0].payload;
                return (
                  <div className="bg-slate-900 border border-slate-700 p-3 rounded shadow-xl text-xs font-mono z-[100]">
                    <p className="text-white font-bold text-sm mb-1">{data.oid}</p>
                    <p className="text-slate-400"><span className="text-slate-500">RA:</span> {data.meanra.toFixed(4)}°</p>
                    <p className="text-slate-400"><span className="text-slate-500">Dec:</span> {data.meandec.toFixed(4)}°</p>
                    <p className="text-slate-400"><span className="text-slate-500">Detections:</span> {data.ndet}</p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Scatter data={data} onClick={(e) => onSelect && onSelect(e)}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.fill} className="cursor-pointer hover:opacity-80 transition-opacity drop-shadow-md" />
            ))}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
      {data.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="text-slate-700 font-mono text-sm uppercase tracking-widest">No target data</span>
        </div>
      )}
    </div>
  );
};

const LuminosityChart = ({ alerts, getClassMeta }: { alerts: any[], getClassMeta: (cls: string | null) => any }) => {
  // Aggregate and format data for Recharts
  const data = alerts.map(a => ({
    ...a,
    oid: a.oid,
    mjd: a.firstmjd || 0,
    luminosity: a.ndet || 0,
    duration: a.deltajd || 0,
    fill: getClassMeta(a.class).fill,
  })).filter(d => d.mjd > 0 && d.luminosity > 0);

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 shadow-xl mt-6 backdrop-blur-sm">
      <div className="flex items-center gap-2 mb-4 text-slate-300">
        <Activity className="w-5 h-5 text-pink-400" />
        <h2 className="font-semibold text-lg tracking-tight">Detection Intensity vs Time</h2>
      </div>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
          <ScatterChart margin={{ top: 10, right: 30, bottom: 20, left: -10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis 
                dataKey="mjd" 
                type="number" 
                domain={['auto', 'auto']} 
                tickFormatter={(val) => Math.floor(val).toString()} 
                stroke="#475569" 
                tick={{ fill: '#64748b', fontSize: 11 }} 
                label={{ value: 'First Detection (MJD)', position: 'bottom', fill: '#64748b', fontSize: 12, offset: 5 }}
            />
            <YAxis 
                dataKey="luminosity" 
                type="number" 
                stroke="#475569" 
                tick={{ fill: '#64748b', fontSize: 11 }} 
                label={{ value: 'Detections (Count)', angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 12 }} 
            />
            <ZAxis dataKey="duration" type="number" range={[20, 150]} name="Duration (days)" />
            <Tooltip 
              cursor={{ strokeDasharray: '3 3' }} 
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="bg-slate-900 border border-slate-700 p-3 rounded shadow-xl text-xs font-mono z-[100]">
                      <p className="text-white font-bold text-sm mb-1">{data.oid}</p>
                      <p className="text-slate-400"><span className="text-slate-500">First MJD:</span> {data.mjd.toFixed(2)}</p>
                      <p className="text-slate-400"><span className="text-slate-500">Detections:</span> {data.luminosity}</p>
                      <p className="text-slate-400"><span className="text-slate-500">Duration:</span> {data.duration.toFixed(1)} days</p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Scatter data={data}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} opacity={0.7} className="drop-shadow-md hover:opacity-100 transition-opacity" />
                ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

const AladinComponent = ({ ra, dec }: { ra: number, dec: number }) => {
  const aladinRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let aladinInstance: any;
    if ((window as any).A && aladinRef.current) {
        (window as any).A.init.then(() => {
            if (!aladinRef.current) return;
            aladinInstance = (window as any).A.aladin(aladinRef.current, {
                survey: "P/PanSTARRS/DR1/color", 
                fov: 0.04, 
                target: `${ra} ${dec}`
            });
        });
    }
  }, [ra, dec]);

  return <div ref={aladinRef} className="absolute inset-0 w-full h-full pointer-events-auto" />;
};

const ObjectExplorerModal = ({ alert, onClose, getClassMeta }: any) => {
  const [lc, setLc] = useState<any>(null);
  const [probs, setProbs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!alert) return;
    setLoading(true);
    Promise.all([
      fetch(`/api/alerce/lightcurve/${alert.oid}`).then(res => res.json()),
      fetch(`/api/alerce/probabilities/${alert.oid}`).then(res => res.json())
    ]).then(([lcData, probData]) => {
       setLc(lcData);
       setProbs(probData);
    }).finally(() => setLoading(false));
  }, [alert]);

  const lcClassifierProbs = (probs || []).filter((p: any) => p.classifier_name === 'lc_classifier');
  const uniqueLCProbs = new Map();
  lcClassifierProbs.forEach((p: any) => {
    if (!uniqueLCProbs.has(p.class_name)) {
        uniqueLCProbs.set(p.class_name, p);
    }
  });
  const radarData = Array.from(uniqueLCProbs.values()).map((p: any) => ({
     subject: p.class_name,
     A: p.probability
  }));

  const detections = Array.isArray(lc) ? lc : (lc?.detections || []);
  const gBand = detections.filter((d: any) => d.fid === 1).map((d: any) => ({ ...d, mjd: Math.floor(d.mjd), mag: d.magpsf || d.mag }));
  const rBand = detections.filter((d: any) => d.fid === 2).map((d: any) => ({ ...d, mjd: Math.floor(d.mjd), mag: d.magpsf || d.mag }));

  const meta = getClassMeta(alert?.class);
  const Icon = meta?.icon || Activity;
  
  const [fullscreenImage, setFullscreenImage] = useState(false);

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/90 flex items-center justify-center p-4 backdrop-blur-sm overflow-y-auto">
      <div className="bg-[#0f172a] border border-slate-800 rounded-xl w-full max-w-6xl relative shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-900/50 shrink-0">
           <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold font-mono text-white">{alert.oid}</h2>
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold uppercase ${meta.bg} ${meta.color}`}>
                  <Icon className="w-3.5 h-3.5" />
                  {meta.label}
              </span>
           </div>
           <div className="flex items-center gap-4">
               <a 
                   href={`https://alerce.online/object/${alert.oid}`} 
                   target="_blank" 
                   rel="noreferrer"
                   className="flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 font-medium transition-colors"
               >
                   <ExternalLink className="w-4 h-4" />
                   View in ALeRCE API Explorer
               </a>
               <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors cursor-pointer">
                  <X className="w-5 h-5" />
               </button>
           </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-4 md:p-6 custom-scrollbar">
            {loading ? (
               <div className="flex flex-col justify-center items-center h-96">
                 <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin mb-4" />
                 <p className="text-slate-400">Querying ALeRCE Data Lake...</p>
               </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                 
                 {/* Stats Panel & Radar Chart Column */}
                 <div className="lg:col-span-1 flex flex-col gap-6">
                    {/* Aladin Lite Visualizer Thumbnail */}
                    <div className="bg-slate-900 border border-slate-800 rounded-lg p-5 flex flex-col">
                        <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2">
                            <h3 className="text-slate-300 font-semibold text-sm uppercase tracking-wide">Sky Survey Cutout</h3>
                            <button 
                                onClick={() => setFullscreenImage(true)}
                                className="text-blue-400 hover:text-blue-300 transition-colors"
                                title="Expand Image"
                            >
                                <Maximize className="w-4 h-4" />
                            </button>
                        </div>
                        <div 
                            className="w-full aspect-square bg-slate-950 rounded border border-slate-700 relative overflow-hidden group cursor-pointer"
                            onClick={() => setFullscreenImage(true)}
                        >
                            {alert.meanra && alert.meandec ? (
                                <AladinComponent ra={alert.meanra} dec={alert.meandec} />
                            ) : (
                                <div className="absolute inset-0 flex items-center justify-center text-slate-600 text-xs text-center p-2">Coordinates unavailable</div>
                            )}
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-blue-500/10 transition-colors flex items-center justify-center">
                                <Maximize className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-md" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 rounded-lg p-5">
                       <h3 className="text-slate-300 font-semibold mb-4 border-b border-slate-800 pb-2">Magnitude Stats (g:{gBand.length} r:{rBand.length} p:{lcClassifierProbs.length})</h3>
                       <div className="space-y-3 text-sm">
                          <div className="flex justify-between blur-0">
                             <span className="text-slate-500">Stellar Source</span>
                             <span className="text-slate-300 font-mono">{alert.stellar ? 'true' : 'false'}</span>
                          </div>
                          <div className="flex justify-between">
                             <span className="text-slate-500">Corrected</span>
                             <span className="text-slate-300 font-mono">{alert.corrected ? 'true' : 'false'}</span>
                          </div>
                          <div className="flex justify-between">
                             <span className="text-slate-500">Detections (ndet)</span>
                             <span className="text-slate-300 font-mono">{alert.ndet}</span>
                          </div>
                          <div className="flex justify-between">
                             <span className="text-slate-500">First MJD</span>
                             <span className="text-slate-300 font-mono">{alert.firstmjd?.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                             <span className="text-slate-500">Last MJD</span>
                             <span className="text-slate-300 font-mono">{alert.lastmjd?.toFixed(2)}</span>
                          </div>
                       </div>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 rounded-lg p-5 flex-1 flex flex-col">
                        <h3 className="text-slate-300 font-semibold mb-2">LC Classifier Probabilities</h3>
                        <div className="h-64 sm:h-72 w-full lg:-ml-6 xl:-ml-4 flex-1">
                          {radarData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                                <PolarGrid stroke="#334155" />
                                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                                <PolarRadiusAxis angle={30} domain={[0, 1]} tick={false} axisLine={false} />
                                <Radar name="Probability" dataKey="A" stroke="#ef4444" fill="#ef4444" fillOpacity={0.4} />
                                <Tooltip
                                   cursor={{ fill: 'transparent' }}
                                   contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                                   itemStyle={{ color: '#f8fafc' }}
                                   formatter={(val: number) => val.toFixed(3)}
                                 />
                              </RadarChart>
                            </ResponsiveContainer>
                          ) : (
                             <div className="h-full flex items-center justify-center text-slate-500 text-sm">No LC Classifications</div>
                          )}
                        </div>
                    </div>
                 </div>

                 {/* LightCurve Chart Column */}
                 <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-lg p-5 flex flex-col min-h-[400px]">
                    <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-2">
                        <h3 className="text-slate-300 font-semibold">Difference Magnitude (Light Curve)</h3>
                        <div className="flex gap-4 text-xs font-mono">
                            <span className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-green-500"></div> g band</span>
                            <span className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-red-500"></div> r band</span>
                        </div>
                    </div>
                    
                    <div className="flex-1 w-full relative min-h-[350px]">
                      {(gBand.length > 0 || rBand.length > 0) ? (
                        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                          <ScatterChart margin={{ top: 10, right: 10, bottom: 20, left: 10 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                            <XAxis 
                              type="number" 
                              dataKey="mjd" 
                              name="MJD" 
                              domain={['auto', 'auto']} 
                              tickFormatter={(val) => Math.floor(val).toString()} 
                              stroke="#475569" 
                              tick={{ fill: '#64748b', fontSize: 11 }}
                              label={{ value: 'Modified Julian Date', position: 'bottom', fill: '#64748b', fontSize: 12, offset: 5 }}
                            />
                            <YAxis 
                              type="number" 
                              dataKey="mag" 
                              name="Magnitude" 
                              reversed={true} 
                              domain={['auto', 'auto']} 
                              stroke="#475569" 
                              tick={{ fill: '#64748b', fontSize: 11 }} 
                              label={{ value: 'Difference Magnitude', angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 12 }}
                            />
                            <Tooltip 
                                cursor={{ strokeDasharray: '3 3' }}
                                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#fff' }}
                                itemStyle={{ color: '#fff' }}
                                formatter={(value: number, name: string) => [value.toFixed(2), name === 'g-band' ? 'g band mag' : 'r band mag']}
                            />
                            <Scatter name="g-band" data={gBand} fill="#22c55e" opacity={0.8} />
                            <Scatter name="r-band" data={rBand} fill="#ef4444" opacity={0.8} />
                          </ScatterChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center text-slate-500">
                          Loading photometry...
                        </div>
                      )}
                    </div>
                 </div>
              </div>
            )}
        </div>
        
        {/* Fullscreen Image Overlay */}
        {fullscreenImage && (
            <div className="absolute inset-0 z-50 bg-slate-950 flex flex-col">
                <div className="flex items-center justify-between p-4 bg-slate-900 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                        <Map className="w-5 h-5 text-indigo-400" />
                        <h3 className="text-white font-semibold flex items-center gap-2">Aladin Lite Interactive Viewer <span className="text-slate-500 font-mono text-xs hidden sm:inline">(RA: {alert.meanra?.toFixed(4)}, Dec: {alert.meandec?.toFixed(4)})</span></h3>
                    </div>
                    <button onClick={() => setFullscreenImage(false)} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors cursor-pointer flex items-center gap-2 text-sm font-bold">
                        Close <X className="w-5 h-5" />
                    </button>
                </div>
                <div className="flex-1 w-full bg-black relative">
                    {alert.meanra && alert.meandec && (
                        <AladinComponent ra={alert.meanra} dec={alert.meandec} />
                    )}
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState('ALL');
  const [selectedAlert, setSelectedAlert] = useState<any>(null);
  
  // Telemetry Console State
  const [logs, setLogs] = useState<any[]>([]);
  const consoleRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addLog = (type: string, message: string, payload: any = null) => {
    setLogs(prev => [...prev, {
      id: Date.now() + Math.random(),
      timestamp: getConsoleTimestamp(),
      type,
      message,
      payload
    }].slice(-50)); // Keep last 50 logs
  };

  // Auto-scroll console
  useEffect(() => {
    if (consoleRef.current) {
      consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
    }
  }, [logs]);

  // Load from Local Storage
  useEffect(() => {
    addLog('SYS', 'Establishing local telemetry stream...');
    const stored = localStorage.getItem(`alerce_cache_${appId}`);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setAlerts(parsed);
        addLog('DB_SYNC', `Synchronized ${parsed.length} objects from local cache.`);
      } catch (err) {
        addLog('ERROR', 'Failed to parse local cache');
      }
    }
  }, []);

  // API Polling (Routed through our Express Backend securely)
  const fetchTransients = async () => {
    setLoading(true);
    addLog('NET', 'Polling Backend Relay API for recent transients...');
    
    try {
      // Changed to full-stack API route
      const response = await fetch('/api/alerce');
      if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
      
      const data = await response.json();
      addLog('NET', `Received ${data.items?.length || 0} objects from broker.`, data);
      
      const incoming = data.items || [];
      
      setAlerts(prev => {
        const merged = [...incoming];
        const incomingIds = new Set(incoming.map((i: any) => i.oid));
        for (const p of prev) {
          if (!incomingIds.has(p.oid)) {
            merged.push(p);
          }
        }
        merged.sort((a, b) => (b.lastmjd || 0) - (a.lastmjd || 0));
        const limited = merged.slice(0, 100);
        localStorage.setItem(`alerce_cache_${appId}`, JSON.stringify(limited));
        return limited;
      });
      
      addLog('DB_WRITE', `Committed objects to local storage.`);

    } catch (err: any) {
      setError(err.message);
      addLog('ERROR', 'API Request failed', err.message);
    } finally {
      setLoading(false);
    }
  };

  // I/O Operations
  const exportJSON = () => {
    addLog('IO', 'Executing data dump to local JSON file...');
    const dataStr = JSON.stringify(alerts, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lsst_transients_${new Date().getTime()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    addLog('IO', 'Data dump complete.');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    addLog('IO', `Ingesting file: ${file.name}`);
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const parsedData = JSON.parse(event.target?.result as string);
        if (!Array.isArray(parsedData)) throw new Error("JSON must be an array of objects");
        
        addLog('IO', `Parsed ${parsedData.length} records. Merging into local store...`);

        const ingested = parsedData.filter((item: any) => item?.oid);

        setAlerts(prev => {
          const merged = [...ingested];
          const ingestedIds = new Set(ingested.map((i: any) => i.oid));
          for (const p of prev) {
            if (!ingestedIds.has(p.oid)) {
              merged.push(p);
            }
          }
          merged.sort((a, b) => (b.lastmjd || 0) - (a.lastmjd || 0));
          const limited = merged.slice(0, 100);
          localStorage.setItem(`alerce_cache_${appId}`, JSON.stringify(limited));
          return limited;
        });

        addLog('DB_WRITE', `Ingested ${ingested.length} objects from local file.`);
      } catch (err: any) {
        addLog('ERROR', 'File ingest failed', err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset
  };

  // Derived State
  const filteredAlerts = alerts.filter(alert => {
    if (filter === 'ALL') return true;
    const meta = getClassMeta(alert.class);
    if (filter === 'SN' && meta.label === 'Supernova') return true;
    if (filter === 'AGN' && meta.label === 'Active Galactic Nucleus') return true;
    if (filter === 'VAR' && meta.label === 'Variable Star') return true;
    return false;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-4 md:p-8 font-sans selection:bg-blue-500/30">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header Section */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-white flex items-center gap-3">
              <Telescope className="w-8 h-8 text-blue-500" />
              Observatory Telemetry
            </h1>
            <p className="text-slate-400 mt-1 text-sm md:text-base">
              Synchronized Event Stream & Sky Visualization
            </p>
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
             <input 
                type="file" 
                accept=".json" 
                ref={fileInputRef}
                onChange={handleFileUpload} 
                className="hidden" 
             />
             <button 
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg hover:bg-slate-800 transition-colors text-sm font-medium cursor-pointer"
             >
               <Upload className="w-4 h-4" /> <span className="hidden sm:inline">Import Data</span>
             </button>
             <button 
                onClick={exportJSON}
                disabled={alerts.length === 0}
                className="flex items-center gap-2 px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg hover:bg-slate-800 transition-colors text-sm font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
             >
               <Download className="w-4 h-4" /> <span className="hidden sm:inline">Export JSON</span>
             </button>
            <button 
              onClick={fetchTransients}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600/10 text-blue-400 border border-blue-500/30 rounded-lg hover:bg-blue-600/20 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Poll Broker API
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Column: Visualization & Console */}
            <div className="lg:col-span-1 flex flex-col gap-6 min-h-[500px]">
                
                {/* Robust Sky Map Visualization */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2 text-slate-300">
                            <Map className="w-5 h-5 text-indigo-400" />
                            <h2 className="font-semibold text-lg tracking-tight">Equatorial Sky Map</h2>
                        </div>
                    </div>
                    {/* Architectural Fix: Force physical boundaries to prevent flex-collapse on mobile */}
                    <SkyMap alerts={filteredAlerts} getClassMeta={getClassMeta} onSelect={setSelectedAlert} />
                </div>

                <LuminosityChart alerts={filteredAlerts} getClassMeta={getClassMeta} />

                {/* Live Telemetry Console */}
                <div className="bg-[#0c0c0c] border border-slate-800 rounded-xl overflow-hidden flex flex-col h-[400px] lg:h-auto lg:flex-1 shadow-xl">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800/80 bg-slate-900/80 shrink-0">
                        <div className="flex items-center gap-2">
                            <Terminal className="w-4 h-4 text-green-500" />
                            <span className="text-xs font-mono text-slate-400 font-semibold tracking-wider">TELEMETRY_UPLINK.LOG</span>
                        </div>
                        <button 
                            onClick={() => {
                                const text = logs.map(l => `[${l.timestamp}] [${l.type}] ${l.message}`).join('\n');
                                if(copyToClipboard(text)) addLog('SYS', 'Logs copied to clipboard.');
                            }}
                            className="p-1.5 bg-slate-800 rounded-md text-slate-400 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer"
                            title="Copy to Clipboard"
                        >
                            <Copy className="w-4 h-4" />
                        </button>
                    </div>
                    <div ref={consoleRef} className="flex-1 overflow-y-auto p-4 font-mono text-[11px] sm:text-xs space-y-2 scroll-smooth">
                        {logs.map(log => (
                            <div key={log.id} className="text-slate-300 break-words leading-relaxed group hover:bg-slate-900/50 -mx-2 px-2 py-0.5 rounded transition-colors">
                                <span className="text-slate-500 shrink-0">[{log.timestamp}]</span>{' '}
                                <span className={`font-bold shrink-0 ${
                                    log.type === 'ERROR' ? 'text-red-400' :
                                    log.type === 'NET' ? 'text-blue-400' :
                                    log.type === 'DB_WRITE' ? 'text-emerald-400' :
                                    log.type === 'DB_SYNC' ? 'text-purple-400' :
                                    log.type === 'WARN' ? 'text-yellow-400' :
                                    'text-slate-400'
                                }`}>[{log.type}]</span>{' '}
                                <span>{log.message}</span>
                            </div>
                        ))}
                        {logs.length === 0 && <div className="text-slate-600 animate-pulse mt-1">Awaiting data sequence...</div>}
                    </div>
                </div>

            </div>

            {/* Right Column: Data Grid */}
            <div className="lg:col-span-2 space-y-4 flex flex-col">
                
                {/* Filters */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900 border border-slate-800 p-4 rounded-xl shrink-0 shadow-sm">
                    <div className="flex flex-wrap gap-2 items-center w-full sm:w-auto">
                        <Filter className="w-4 h-4 text-slate-400 mr-2 hidden sm:block" />
                        {['ALL', 'SN', 'AGN', 'VAR'].map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`flex-1 sm:flex-none px-3 py-2.5 sm:py-1.5 rounded-md text-xs sm:text-sm font-bold sm:font-medium transition-all border cursor-pointer ${
                            filter === f 
                                ? 'bg-blue-500/10 border-blue-500/50 text-blue-400 shadow-[0_0_10px_rgba(59,130,246,0.1)]' 
                                : 'bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-800'
                            }`}
                        >
                            {f === 'SN' ? 'Supernovae' : f === 'AGN' ? 'AGN' : f === 'VAR' ? 'Variables' : 'All'}
                        </button>
                        ))}
                    </div>
                    
                    <div className="text-xs sm:text-sm text-slate-500 w-full sm:w-auto text-left sm:text-right font-mono mt-1 sm:mt-0 bg-slate-950 px-3 py-1.5 rounded-md border border-slate-800">
                        Tracking: <span className="text-white font-bold">{filteredAlerts.length}</span> objects
                    </div>
                </div>

                {/* Grid Container - Added content-start to prevent grid-stretch algorithms from warping elements */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-[600px] overflow-y-auto pr-2 content-start pb-10">
                {filteredAlerts.map((alert, index) => {
                    const meta = getClassMeta(alert.class);
                    const Icon = meta.icon;
                    const dateStr = mjdToDate(alert.lastmjd);
                    
                    return (
                    // Engineered fix: min-h-[260px] + shrink-0 definitively prevents Webkit zero-height collapse
                    <div 
                        key={alert.oid || `fallback-${index}`} 
                        className="bg-slate-900 border border-slate-800 rounded-xl hover:border-blue-500/50 transition-all flex flex-col overflow-hidden shadow-lg min-h-[260px] shrink-0 cursor-pointer group/card"
                        onClick={() => setSelectedAlert(alert)}
                    >
                        {/* Card Header */}
                        <div className="p-5 pb-0 shrink-0">
                            <h3 className="font-mono text-xl font-bold text-white tracking-tight break-all">
                                {alert.oid || 'UNKNOWN_OID'}
                            </h3>
                            <div className="flex items-center gap-2 mt-3">
                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider ${meta.bg} ${meta.color}`}>
                                    <Icon className="w-3.5 h-3.5" />
                                    {meta.label}
                                </span>
                            </div>
                        </div>

                        {/* Card Body (Data) */}
                        <div className="p-5 space-y-3.5 text-sm text-slate-400 mb-2 flex-1">
                            <div className="flex justify-between items-center border-b border-slate-800/50 pb-2">
                                <span className="font-medium text-slate-500">Detection Time</span>
                                <span className="text-slate-300 font-mono text-right text-xs bg-slate-950 px-2 py-1 rounded">
                                    {dateStr}
                                </span>
                            </div>
                            <div className="flex justify-between items-center border-b border-slate-800/50 pb-2">
                                <span className="font-medium text-slate-500">Equatorial</span>
                                <span className="text-slate-300 font-mono text-right text-xs">
                                    {alert.meanra ? alert.meanra.toFixed(4) : '---'}° / {alert.meandec ? alert.meandec.toFixed(4) : '---'}°
                                </span>
                            </div>
                            <div className="flex justify-between items-center border-b border-slate-800/50 pb-2">
                                <span className="font-medium text-slate-500">Duration (Δt)</span>
                                <span className="text-slate-300 font-mono text-right text-xs font-semibold">
                                    {alert.deltajd ? `${alert.deltajd.toFixed(1)} days` : '---'}
                                </span>
                            </div>
                            <div className="flex justify-between items-center pb-1">
                                <span className="font-medium text-slate-500">Total Detections</span>
                                <span className="text-slate-300 font-mono text-right text-xs badge px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 font-bold">
                                    {alert.ndet || 0}
                                </span>
                            </div>
                        </div>

                        {/* Explicit Touch-Target Footer (Refactored from nested grid to standard flex) */}
                        <div className="mt-auto bg-slate-950/80 border-t border-slate-800/80 flex w-full divide-x divide-slate-800/80 shrink-0 h-14">
                            <button 
                                onClick={(e) => { e.stopPropagation(); setSelectedAlert(alert); }}
                                className="flex-1 flex flex-col justify-center items-center gap-1 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors group cursor-pointer h-full"
                                title="Explore Data Source"
                            >
                                <Search className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform text-blue-400" />
                                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400">Explore</span>
                            </button>
                            <a 
                                href={`https://alerce.online/object/${alert.oid}`} 
                                target="_blank" 
                                rel="noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="flex-1 flex flex-col justify-center items-center gap-1 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors group cursor-pointer h-full"
                                title="View on ALeRCE API Explorer"
                            >
                                <ExternalLink className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
                                <span className="text-[10px] font-bold uppercase tracking-wider">Web Link</span>
                            </a>
                            <button 
                                onClick={(e) => { e.stopPropagation(); copyToClipboard(JSON.stringify(alert, null, 2)); }}
                                className="flex-1 flex flex-col justify-center items-center gap-1 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors group cursor-pointer h-full"
                                title="Copy Raw JSON Payload"
                            >
                                <Copy className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
                                <span className="text-[10px] font-bold uppercase tracking-wider">JSON</span>
                            </button>
                        </div>
                    </div>
                    );
                })}

                {!loading && filteredAlerts.length === 0 && (
                    <div className="col-span-full flex flex-col items-center justify-center py-20 border-2 border-dashed border-slate-800/60 rounded-xl bg-slate-900/40">
                        <div className="bg-slate-950 p-4 rounded-full mb-5 border border-slate-800">
                          <Telescope className="w-12 h-12 text-slate-700" />
                        </div>
                        <p className="text-slate-300 font-medium text-lg">No telemetry matches parameters.</p>
                        <p className="text-slate-500 text-sm mt-2">Adjust filters or pull new data stream.</p>
                    </div>
                )}
                </div>
            </div>
        </div>
      </div>
      
      {/* Object Explorer Modal Overlay */}
      {selectedAlert && (
         <ObjectExplorerModal 
            alert={selectedAlert} 
            onClose={() => setSelectedAlert(null)}
            getClassMeta={getClassMeta}
         />
      )}
    </div>
  );
}

