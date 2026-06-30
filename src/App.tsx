import { useState, useEffect, useRef } from 'react';
import { 
  Shield, 
  ShieldCheck, 
  ShieldAlert, 
  Power, 
  Terminal, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Clock, 
  Lock, 
  Cpu, 
  Trash2, 
  HelpCircle,
  HelpCircle as QuestionIcon,
  Sparkles,
  RefreshCw,
  Globe
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { VpnServer, VpnProtocol, VpnStatus, ConnectionLog, AiAnalysis } from './types';
import ServerList from './components/ServerList';
import TrafficChart from './components/TrafficChart';
import SpeedTest from './components/SpeedTest';
import AiAdvisor from './components/AiAdvisor';

const INITIAL_SERVERS: VpnServer[] = [
  { id: "som-1", country: "Somalia", city: "Mogadishu", countryCode: "SO", ip: "102.219.124.5", latency: 28, load: 34, isRecommended: true },
  { id: "usa-1", country: "United States", city: "New York", countryCode: "US", ip: "192.241.130.42", latency: 85, load: 52 },
  { id: "usa-2", country: "United States", city: "San Francisco", countryCode: "US", ip: "104.248.60.101", latency: 112, load: 68 },
  { id: "gbr-1", country: "United Kingdom", city: "London", countryCode: "GB", ip: "178.62.24.195", latency: 64, load: 41, isRecommended: true },
  { id: "deu-1", country: "Germany", city: "Frankfurt", countryCode: "DE", ip: "46.101.200.78", latency: 58, load: 72 },
  { id: "jpn-1", country: "Japan", city: "Tokyo", countryCode: "JP", ip: "139.162.115.39", latency: 145, load: 88 },
  { id: "sgp-1", country: "Singapore", city: "Jurong", countryCode: "SG", ip: "128.199.192.15", latency: 120, load: 45 },
  { id: "bra-1", country: "Brazil", city: "São Paulo", countryCode: "BR", ip: "191.235.120.50", latency: 175, load: 29 }
];

export default function App() {
  const [servers, setServers] = useState<VpnServer[]>(INITIAL_SERVERS);
  const [activeServer, setActiveServer] = useState<VpnServer | null>(INITIAL_SERVERS[0]);
  const [activeProtocol, setActiveProtocol] = useState<VpnProtocol>('WireGuard');
  const [vpnStatus, setVpnStatus] = useState<VpnStatus>('disconnected');
  
  const [logs, setLogs] = useState<ConnectionLog[]>([
    { id: "log-1", timestamp: new Date().toLocaleTimeString(), type: "info", message: "Veloce Secure Tunnel Client core engine online." },
    { id: "log-2", timestamp: new Date().toLocaleTimeString(), type: "success", message: "System firewall rules successfully audited and verified." },
    { id: "log-3", timestamp: new Date().toLocaleTimeString(), type: "info", message: "Virtual routing interface TAP loaded. 4 connection protocols ready." }
  ]);
  
  const [aiAnalysis, setAiAnalysis] = useState<AiAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  // Real-time metrics
  const [uptime, setUptime] = useState(0);
  const [packetsIn, setPacketsIn] = useState(0);
  const [packetsOut, setPacketsOut] = useState(0);
  const [isPinging, setIsPinging] = useState(false);
  const [logFilter, setLogFilter] = useState<'all' | 'security' | 'connection'>('all');

  const uptimeTimer = useRef<NodeJS.Timeout | null>(null);
  const packetTimer = useRef<NodeJS.Timeout | null>(null);
  const logsEndRef = useRef<HTMLDivElement | null>(null);

  // Helper: Append logs
  const addLog = (message: string, type: 'info' | 'success' | 'warning' | 'security' = 'info') => {
    setLogs((prev) => [
      ...prev,
      {
        id: `log-${Date.now()}-${Math.random()}`,
        timestamp: new Date().toLocaleTimeString(),
        type,
        message,
      },
    ]);
  };

  // Scroll to bottom of logs
  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  // Handle server ping refresh simulation
  const refreshPings = () => {
    if (isPinging || vpnStatus === 'connecting') return;
    setIsPinging(true);
    addLog("Initiating ICMP Echo requests to all nodes...", "info");

    setTimeout(() => {
      setServers((prevServers) =>
        prevServers.map((srv) => {
          const delta = Math.floor(Math.random() * 12 - 6);
          const newLatency = Math.max(12, srv.latency + delta);
          const loadDelta = Math.floor(Math.random() * 8 - 4);
          const newLoad = Math.min(98, Math.max(10, srv.load + loadDelta));
          return {
            ...srv,
            latency: newLatency,
            load: newLoad,
          };
        })
      );
      setIsPinging(false);
      addLog("Node ping tests finalized. Latencies recalculated.", "success");
    }, 1500);
  };

  // Trigger AI Security Analysis via server endpoint
  const analyzeConnectionSecurity = async (userMessage?: string) => {
    if (!activeServer) return;
    setIsAnalyzing(true);
    if (!userMessage) {
      addLog(`Requesting cryptographic integrity audit for ${activeServer.city} node...`, "security");
    } else {
      addLog(`Sending inquiry to Cyber-Advisor: "${userMessage}"`, "security");
    }

    try {
      const response = await fetch("/api/security/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          activeServer,
          activeProtocol,
          logs,
          userMessage
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to receive compliance analysis from server.");
      }

      const data: AiAnalysis = await response.json();
      setAiAnalysis(data);
      if (!userMessage) {
        addLog(`Security Audit Finished. Configuration score: ${data.securityScore}%. Threat Level: ${data.threatLevel}.`, "success");
      } else {
        addLog(`Cyber-Advisor responded to query successfully.`, "success");
      }
    } catch (err: any) {
      console.error(err);
      addLog("Unable to complete AI cybersecurity audit. Falling back to localized metrics.", "warning");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Connect / Disconnect workflow
  const toggleConnection = () => {
    if (vpnStatus === 'connected' || vpnStatus === 'securing') {
      // Disconnecting
      addLog(`Terminating secure tunnel to ${activeServer?.city} gateway...`, "warning");
      
      if (uptimeTimer.current) clearInterval(uptimeTimer.current);
      if (packetTimer.current) clearInterval(packetTimer.current);
      
      setVpnStatus('disconnected');
      setUptime(0);
      setAiAnalysis(null);
      addLog("Tunnel closed. Default unsecured network interface active.", "info");
    } else {
      if (!activeServer) return;
      
      // Connecting
      setVpnStatus('connecting');
      addLog(`Requesting connection to [${activeServer.city}, ${activeServer.country}] IP: ${activeServer.ip}`, "info");
      
      setTimeout(() => {
        setVpnStatus('securing');
        addLog(`Establishing secure key exchange over ${activeProtocol}. Handshake protocol loaded.`, "info");
        
        setTimeout(() => {
          setVpnStatus('connected');
          addLog(`Tunnel negotiated. Remote virtual IP allocated. Connection ENCRYPTED.`, "success");
          
          // Seed initial packets
          setPacketsIn(Math.floor(Math.random() * 400 + 100));
          setPacketsOut(Math.floor(Math.random() * 200 + 50));
          
          // Auto trigger AI Cybersecurity evaluation
          analyzeConnectionSecurity();
        }, 1200);
      }, 1200);
    }
  };

  // Keep packet counters updating while connected
  useEffect(() => {
    if (vpnStatus === 'connected') {
      uptimeTimer.current = setInterval(() => {
        setUptime((prev) => prev + 1);
      }, 1000);

      packetTimer.current = setInterval(() => {
        setPacketsIn((prev) => prev + Math.floor(Math.random() * 12 + 3));
        setPacketsOut((prev) => prev + Math.floor(Math.random() * 8 + 2));
      }, 1200);
    }

    return () => {
      if (uptimeTimer.current) clearInterval(uptimeTimer.current);
      if (packetTimer.current) clearInterval(packetTimer.current);
    };
  }, [vpnStatus]);

  // Trigger analysis if server or protocol updates while connected
  useEffect(() => {
    if (vpnStatus === 'connected') {
      analyzeConnectionSecurity();
    }
  }, [activeServer, activeProtocol]);

  const formatUptime = (secs: number) => {
    const h = Math.floor(secs / 3600).toString().padStart(2, '0');
    const m = Math.floor((secs % 3600) / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  const getStatusBannerColor = () => {
    switch (vpnStatus) {
      case 'connected': return 'bg-blue-500/10 border-blue-500/20 text-blue-300';
      case 'connecting': return 'bg-amber-500/10 border-amber-500/20 text-amber-400 animate-pulse';
      case 'securing': return 'bg-purple-500/10 border-purple-500/20 text-purple-300 animate-pulse';
      default: return 'bg-white/5 border-white/10 text-white/40';
    }
  };

  const filteredLogs = logs.filter((log) => {
    if (logFilter === 'security') return log.type === 'security' || log.type === 'warning';
    if (logFilter === 'connection') return log.type === 'success' || log.message.includes('tunnel') || log.message.includes('Connect');
    return true;
  });

  return (
    <div className="min-h-screen bg-[#030712] text-white font-sans flex flex-col relative overflow-hidden selection:bg-blue-500/30 selection:text-blue-200">
      {/* Mesh Gradient Background Decoration */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-600/15 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-purple-600/15 rounded-full blur-[120px] pointer-events-none"></div>
      
      {/* Header Bar */}
      <header className="border-b border-white/10 bg-[#030712]/55 backdrop-blur-2xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(59,130,246,0.5)]">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
              </svg>
            </div>
            <div>
              <span className="font-black tracking-tight text-xl text-white block leading-none">
                AXEER <span className="text-blue-400">VPN</span>
              </span>
              <span className="text-[8px] font-bold text-white/40 tracking-widest uppercase mt-0.5 block">Next-Gen Crypto Shield</span>
            </div>
          </div>

          {/* Quick status monitor */}
          <div className="flex items-center gap-4">
            <div className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl border ${getStatusBannerColor()} transition-colors text-xs font-mono font-bold`}>
              <span className={`w-2 h-2 rounded-full ${vpnStatus === 'connected' ? 'bg-blue-400 animate-pulse' : vpnStatus === 'disconnected' ? 'bg-white/20' : 'bg-amber-400 animate-ping'} `}></span>
              <span>
                {vpnStatus === 'connected' && 'XIRIIRKA WAA LABAADBAADIYEY'}
                {vpnStatus === 'connecting' && 'RAADINAYA IP-GA...'}
                {vpnStatus === 'securing' && 'SIRAYNTA HANDSHAKE-KA...'}
                {vpnStatus === 'disconnected' && 'XIRIIRKA MA BADBAADSANA'}
              </span>
            </div>

            {/* Protocol segmented switch */}
            <div className="bg-white/5 border border-white/10 p-1 rounded-xl flex items-center gap-1 select-none">
              {(['WireGuard', 'IKEv2', 'OpenVPN_UDP'] as VpnProtocol[]).map((proto) => (
                <button
                  key={proto}
                  id={`protocol-tab-${proto}`}
                  onClick={() => {
                    if (vpnStatus === 'connecting' || vpnStatus === 'securing') return;
                    setActiveProtocol(proto);
                    addLog(`Modified core tunneling engine protocol context to ${proto}.`, "info");
                  }}
                  disabled={vpnStatus === 'connecting' || vpnStatus === 'securing'}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                    activeProtocol === proto
                      ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30'
                      : 'text-white/60 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {proto === 'OpenVPN_UDP' ? 'OpenVPN' : proto}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Main Dashboard Space */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:py-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left Column: Control Center & Network Stats (5 Grid Cols) */}
        <section className="lg:col-span-5 flex flex-col gap-5">
          
          {/* Main Toggle Guard Card */}
          <div className="bg-white/5 border border-white/10 rounded-[32px] p-6 backdrop-blur-2xl flex flex-col justify-between relative overflow-hidden shadow-2xl shadow-black/40">
            <div className="absolute right-0 top-0 w-32 h-32 bg-blue-500/10 blur-3xl rounded-full pointer-events-none"></div>
            
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-xs font-bold tracking-widest text-white/60 uppercase">Mashiinka Maamulka</h2>
                <p className="text-[10px] text-white/40 font-semibold mt-0.5">Dhowr badbaadada internet-kaaga</p>
              </div>
              <div className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1 rounded-full border border-white/5">
                <Clock className="w-3.5 h-3.5 text-blue-300 font-mono" />
                <span className="text-xs text-white font-mono font-bold">{formatUptime(uptime)}</span>
              </div>
            </div>

            {/* Central Master Switch */}
            <div className="flex flex-col items-center justify-center my-4">
              <div className="relative">
                {/* Glowing Outer Rings */}
                {vpnStatus === 'connected' && (
                  <>
                    <div className="absolute inset-0 bg-blue-500/20 rounded-full scale-150 blur-2xl animate-pulse"></div>
                    <div className="absolute inset-0 bg-blue-500/10 rounded-full scale-[2] blur-3xl"></div>
                  </>
                )}
                {vpnStatus === 'connecting' || vpnStatus === 'securing' ? (
                  <>
                    <div className="absolute inset-0 bg-amber-500/20 rounded-full scale-150 blur-2xl animate-pulse"></div>
                    <div className="absolute inset-0 bg-purple-500/10 rounded-full scale-[2] blur-3xl animate-pulse"></div>
                  </>
                ) : null}
                
                <button
                  id="vpn-master-toggle"
                  onClick={toggleConnection}
                  className={`relative w-44 h-44 rounded-full flex flex-col items-center justify-center border-8 transition-all duration-300 cursor-pointer ${
                    vpnStatus === 'connected' 
                      ? 'bg-blue-500 border-white/10 shadow-[0_0_60px_rgba(59,130,246,0.6)] text-white hover:scale-105' 
                      : vpnStatus === 'disconnected' 
                      ? 'bg-white/5 border-white/10 text-white/50 hover:border-white/20 hover:bg-white/10 hover:text-white shadow-[0_0_20px_rgba(255,255,255,0.05)] hover:scale-105' 
                      : 'bg-amber-500/20 border-white/15 text-amber-300 animate-pulse'
                  }`}
                >
                  <Power className="w-14 h-14 mb-1.5" />
                  <span className="font-black text-xs uppercase tracking-widest">
                    {vpnStatus === 'connected' && 'Ka bixi'}
                    {vpnStatus === 'disconnected' && 'Ku xir'}
                    {(vpnStatus === 'connecting' || vpnStatus === 'securing') && 'Hadda...'}
                  </span>
                </button>
              </div>

              {/* Status Message */}
              <div className="text-center mt-6">
                <h3 className="text-base font-bold text-white tracking-wide">
                  {vpnStatus === 'connected' && 'Waa lagugu xiray'}
                  {vpnStatus === 'connecting' && 'La xiriirinayaa gateway...'}
                  {vpnStatus === 'securing' && 'Waa la siraynayaa...'}
                  {vpnStatus === 'disconnected' && 'Xiriirku ma xirna'}
                </h3>
                <p className="text-xs text-white/50 font-mono mt-1">
                  {vpnStatus === 'connected' && `Uptime: ${formatUptime(uptime)} ayaa socota via ${activeServer?.city}`}
                  {vpnStatus === 'disconnected' && 'IP-gaagu waa bannaanka oo la arki karo'}
                  {(vpnStatus === 'connecting' || vpnStatus === 'securing') && 'Fadlan sug inta la sugayo...'}
                </p>
              </div>
            </div>

            {/* Info Grid (Download/Upload counters) */}
            <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-5 mt-4">
              <div className="bg-white/5 p-4 rounded-3xl border border-white/5">
                <p className="text-white/40 text-[10px] uppercase font-bold mb-1 flex items-center gap-1">
                  <ArrowDownLeft className="w-3.5 h-3.5 text-blue-300" />
                  <span>Xogta la helay</span>
                </p>
                <p className="text-lg font-mono font-bold text-blue-300">
                  {vpnStatus === 'connected' ? `${(packetsIn * 0.12).toFixed(1)} MB` : '45.8 MB/s'}
                </p>
              </div>
              
              <div className="bg-white/5 p-4 rounded-3xl border border-white/5">
                <p className="text-white/40 text-[10px] uppercase font-bold mb-1 flex items-center gap-1">
                  <ArrowUpRight className="w-3.5 h-3.5 text-purple-300" />
                  <span>Xogta la diray</span>
                </p>
                <p className="text-lg font-mono font-bold text-purple-300">
                  {vpnStatus === 'connected' ? `${(packetsOut * 0.08).toFixed(1)} MB` : '12.2 MB/s'}
                </p>
              </div>
            </div>
          </div>

          {/* Real-time bandwidth usage chart */}
          <TrafficChart 
            isConnected={vpnStatus === 'connected'} 
            isConnecting={vpnStatus === 'connecting' || vpnStatus === 'securing'}
            activeProtocol={activeProtocol}
          />
        </section>

        {/* Middle Column: Location Gateway Center (3 Grid Cols) */}
        <section className="lg:col-span-3">
          <ServerList
            servers={servers}
            activeServer={activeServer}
            onSelectServer={(srv) => {
              setActiveServer(srv);
              addLog(`Switched target gateway to ${srv.city} [${srv.ip}].`, "info");
            }}
            isConnecting={vpnStatus === 'connecting' || vpnStatus === 'securing'}
            onRefreshPings={refreshPings}
            isPinging={isPinging}
          />
        </section>

        {/* Right Column: AI cybersecurity Auditor (4 Grid Cols) */}
        <section className="lg:col-span-4 flex flex-col gap-5">
          <AiAdvisor
            activeServer={activeServer}
            activeProtocol={activeProtocol}
            logs={logs}
            aiAnalysis={aiAnalysis}
            onRefreshAnalysis={analyzeConnectionSecurity}
            isLoading={isAnalyzing}
          />
          
          {/* Performance Test gauge widget */}
          <SpeedTest isConnected={vpnStatus === 'connected'} activeProtocol={activeProtocol} activeServer={activeServer} />
        </section>

      </main>

      {/* Bottom Fixed Area: Connection Logger Terminal */}
      <footer className="border-t border-white/10 bg-[#030712]/75 backdrop-blur-2xl py-4 px-6 relative">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-4 items-stretch justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-blue-400" />
                <h3 className="text-xs font-bold text-white/70 uppercase tracking-wider font-mono">Qolka Baarista Console (Diagnostics)</h3>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex gap-1.5 p-0.5 bg-white/5 border border-white/10 rounded-lg">
                  <button
                    id="log-all-btn"
                    onClick={() => setLogFilter('all')}
                    className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded cursor-pointer ${logFilter === 'all' ? 'bg-blue-600 text-white shadow-md' : 'text-white/40 hover:text-white'}`}
                  >
                    Dhammaan
                  </button>
                  <button
                    id="log-security-btn"
                    onClick={() => setLogFilter('security')}
                    className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded cursor-pointer ${logFilter === 'security' ? 'bg-blue-600 text-white shadow-md' : 'text-white/40 hover:text-white'}`}
                  >
                    Amniga
                  </button>
                  <button
                    id="log-connections-btn"
                    onClick={() => setLogFilter('connection')}
                    className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded cursor-pointer ${logFilter === 'connection' ? 'bg-blue-600 text-white shadow-md' : 'text-white/40 hover:text-white'}`}
                  >
                    Tunnels
                  </button>
                </div>
                <button
                  id="clear-logs-btn"
                  onClick={() => {
                    setLogs([
                      { id: "log-seed", timestamp: new Date().toLocaleTimeString(), type: "info", message: "Console cleared. Diagnostics idle." }
                    ]);
                  }}
                  className="p-1.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white/60 hover:text-rose-400 rounded-lg cursor-pointer transition-all"
                  title="Clear Diagnostics Console"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Rolling Terminal list */}
            <div className="bg-black/40 border border-white/5 rounded-2xl p-3 h-28 overflow-y-auto font-mono text-[10px] leading-relaxed space-y-1 w-full shadow-inner">
              {filteredLogs.map((log) => (
                <div key={log.id} className="flex gap-2.5 items-start">
                  <span className="text-white/30 shrink-0 select-none">[{log.timestamp}]</span>
                  <span className={`shrink-0 select-none font-bold ${
                    log.type === 'success' ? 'text-blue-300' : 
                    log.type === 'warning' ? 'text-amber-400' : 
                    log.type === 'security' ? 'text-purple-300' : 
                    'text-white/40'
                  }`}>
                    {log.type.toUpperCase()}:
                  </span>
                  <span className="text-white/80 break-all">{log.message}</span>
                </div>
              ))}
              <div ref={logsEndRef} />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
