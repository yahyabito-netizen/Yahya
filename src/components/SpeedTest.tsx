import { useState, useEffect } from 'react';
import { Play, RotateCcw, Zap, ArrowDownCircle, ArrowUpCircle, Wifi, Activity } from 'lucide-react';
import { motion } from 'motion/react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { SpeedTestData, VpnServer } from '../types';

interface SpeedTestProps {
  isConnected: boolean;
  activeProtocol: string;
  activeServer: VpnServer | null;
}

interface LatencyHistoryPoint {
  time: string;
  latency: number;
}

export default function SpeedTest({ isConnected, activeProtocol, activeServer }: SpeedTestProps) {
  const [testState, setTestState] = useState<SpeedTestData>({
    download: 0,
    upload: 0,
    ping: 0,
    status: 'idle',
  });

  const [currentValue, setCurrentValue] = useState(0);
  const [jitter, setJitter] = useState(0);
  const [packetLoss, setPacketLoss] = useState(0);
  
  // Real-time historical latency state
  const [latencyHistory, setLatencyHistory] = useState<LatencyHistoryPoint[]>([]);

  // Initialize or update latency history when server changes
  useEffect(() => {
    if (!activeServer) {
      setLatencyHistory([]);
      return;
    }

    // Seed historical data points to look authentic
    const seedPoints: LatencyHistoryPoint[] = [];
    const now = Date.now();
    const baseLatency = activeServer.latency;

    for (let i = 9; i >= 0; i--) {
      const timeStr = new Date(now - i * 3000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      // Add slight fluctuation around base server latency
      const randOffset = Math.floor(Math.random() * 8 - 4);
      seedPoints.push({
        time: timeStr,
        latency: Math.max(8, baseLatency + randOffset),
      });
    }
    setLatencyHistory(seedPoints);
  }, [activeServer?.id]);

  // Continuously simulate real-time latency ping stream while connected
  useEffect(() => {
    if (!isConnected || !activeServer) return;

    const interval = setInterval(() => {
      setLatencyHistory((prev) => {
        const next = [...prev];
        next.shift(); // Remove oldest

        const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const randOffset = Math.floor(Math.random() * 6 - 3);
        const liveLatency = Math.max(8, activeServer.latency + randOffset);

        next.push({
          time: timeStr,
          latency: liveLatency,
        });

        // Sync the latest ping with the current SpeedTest ping value if not actively running speedtest
        if (testState.status === 'idle' || testState.status === 'completed') {
          setTestState((prevTest) => ({
            ...prevTest,
            ping: liveLatency,
          }));
          setJitter(Math.floor(Math.random() * 3 + 1));
        }

        return next;
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [isConnected, activeServer?.id, activeServer?.latency, testState.status]);

  const startTest = () => {
    if (!isConnected) return;
    
    setTestState({ download: 0, upload: 0, ping: 0, status: 'testing_ping' });
    setCurrentValue(0);
    setJitter(0);
    setPacketLoss(0);
  };

  useEffect(() => {
    let timer: NodeJS.Timeout;
    
    if (testState.status === 'testing_ping') {
      let duration = 0;
      const interval = setInterval(() => {
        duration += 100;
        const simulatedPing = Math.floor(Math.random() * 10 + (activeServer?.latency || 30));
        setTestState(prev => ({ ...prev, ping: simulatedPing }));
        setJitter(Math.floor(Math.random() * 4 + 1));
        setPacketLoss(Math.random() > 0.95 ? 0.1 : 0);

        if (duration >= 1500) {
          clearInterval(interval);
          setTestState(prev => ({ ...prev, status: 'testing_download' }));
          setCurrentValue(0);
        }
      }, 100);
    } 
    
    else if (testState.status === 'testing_download') {
      const maxDl = activeProtocol === 'WireGuard' ? 284.5 : activeProtocol.includes('UDP') ? 210.2 : 142.8;
      let progress = 0;
      
      const interval = setInterval(() => {
        progress += 0.05;
        // Accelerate/fluctuate up to max download speed
        const currentSpeed = (Math.sin(progress * Math.PI / 2) * maxDl + (Math.random() * 15 - 7.5));
        const finalSpeed = Math.max(0, Number(currentSpeed.toFixed(1)));
        setCurrentValue(finalSpeed);

        if (progress >= 1.0) {
          clearInterval(interval);
          setTestState(prev => ({ ...prev, download: finalSpeed, status: 'testing_upload' }));
          setCurrentValue(0);
        }
      }, 100);
    } 
    
    else if (testState.status === 'testing_upload') {
      const maxUl = activeProtocol === 'WireGuard' ? 114.2 : activeProtocol.includes('UDP') ? 85.6 : 54.3;
      let progress = 0;
      
      const interval = setInterval(() => {
        progress += 0.05;
        const currentSpeed = (Math.sin(progress * Math.PI / 2) * maxUl + (Math.random() * 8 - 4));
        const finalSpeed = Math.max(0, Number(currentSpeed.toFixed(1)));
        setCurrentValue(finalSpeed);

        if (progress >= 1.0) {
          clearInterval(interval);
          setTestState(prev => ({ ...prev, upload: finalSpeed, status: 'completed' }));
          setCurrentValue(0);
        }
      }, 100);
    }

    return () => clearInterval(timer);
  }, [testState.status, activeProtocol, activeServer]);

  // Compute gauge rotation or percentage
  const maxScaleValue = testState.status === 'testing_download' ? 300 : 150;
  const fillPercentage = Math.min(100, (currentValue / maxScaleValue) * 100);

  // Latest historical latency value
  const latestLatency = latencyHistory.length > 0 ? latencyHistory[latencyHistory.length - 1].latency : (activeServer?.latency || 0);

  return (
    <div id="speed-test-card" className="bg-white/5 border border-white/10 rounded-[32px] p-6 backdrop-blur-2xl flex flex-col h-full justify-between shadow-2xl shadow-black/40">
      <div>
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-sm font-bold tracking-wide text-white uppercase">Tijaabada Xawaaraha</h3>
            <p className="text-[10px] text-white/50 font-medium">Cabbir xawaaraha VPN-ka ee hadda</p>
          </div>
          <Zap className={`w-5 h-5 ${isConnected ? 'text-blue-400' : 'text-white/20'}`} />
        </div>

        {!isConnected ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/30 mb-4 shadow-inner">
              <Wifi className="w-8 h-8" />
            </div>
            <p className="text-white/70 font-semibold mb-1">VPN-ku Ma Xirna</p>
            <p className="text-[11px] text-white/40 max-w-[200px]">Marka hore ku xir server si aad u tijaabiso xawaaraha.</p>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            {/* Speedometer Gauge & Latency Stream Side-by-Side on Desktop or stacked */}
            <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-4 items-center mb-4">
              
              {/* Left Column: Gauge */}
              <div className="md:col-span-6 flex flex-col items-center justify-center">
                <div className="relative w-36 h-36 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      stroke="rgba(255,255,255,0.08)"
                      strokeWidth="6"
                      fill="transparent"
                      strokeDasharray="210 280"
                      strokeLinecap="round"
                      className="transform rotate-[135deg] origin-center"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      stroke={testState.status === 'testing_upload' ? '#c084fc' : '#60a5fa'}
                      strokeWidth="6"
                      fill="transparent"
                      strokeDasharray={`${(fillPercentage / 100) * 210} 280`}
                      strokeLinecap="round"
                      className="transform rotate-[135deg] origin-center transition-all duration-100 ease-out"
                    />
                  </svg>

                  {/* Central Speed Value */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-2xl font-extrabold tracking-tight text-white font-mono">
                      {testState.status === 'idle' || testState.status === 'testing_ping' 
                        ? testState.download || '0' 
                        : currentValue}
                    </span>
                    <span className="text-[9px] font-semibold text-white/50 uppercase tracking-widest mt-0.5">
                      {testState.status === 'testing_upload' ? 'Upload Mbps' : 'Download Mbps'}
                    </span>
                    <span className="text-[8px] font-mono text-blue-300 bg-blue-500/10 px-1.5 py-0.5 rounded-full mt-1.5 border border-blue-500/20">
                      {testState.status === 'idle' && 'Diyaar'}
                      {testState.status === 'testing_ping' && 'Pinging...'}
                      {testState.status === 'testing_download' && 'Soo degidda...'}
                      {testState.status === 'testing_upload' && 'U bixidda...'}
                      {testState.status === 'completed' && 'Dhammaystirmay'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Column: Historical Latency Chart */}
              <div className="md:col-span-6 flex flex-col h-full justify-between">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-bold text-white/50 uppercase tracking-wider flex items-center gap-1">
                    <Activity className="w-3.5 h-3.5 text-purple-400" />
                    <span>Taariikhda Latency-ga</span>
                  </span>
                  <span className="text-[10px] font-mono font-bold text-purple-300">{latestLatency}ms</span>
                </div>
                
                {/* Historical Line Chart */}
                <div className="h-28 w-full bg-white/[0.02] border border-white/5 rounded-2xl p-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={latencyHistory} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                      <CartesianGrid stroke="rgba(255,255,255,0.03)" vertical={false} strokeDasharray="3 3" />
                      <XAxis dataKey="time" hide />
                      <YAxis 
                        stroke="rgba(255,255,255,0.3)" 
                        fontSize={8} 
                        tickLine={false} 
                        axisLine={false}
                        domain={['dataMin - 5', 'dataMax + 5']}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'rgba(15, 23, 42, 0.95)',
                          borderColor: 'rgba(255,255,255,0.1)',
                          borderRadius: '12px',
                          fontSize: '9px',
                          color: '#fff',
                          backdropFilter: 'blur(5px)'
                        }}
                        labelStyle={{ color: 'rgba(255,255,255,0.4)', fontSize: '8px' }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="latency" 
                        stroke="#a78bfa" 
                        strokeWidth={2}
                        dot={{ r: 2, fill: '#c084fc', strokeWidth: 0 }}
                        activeDot={{ r: 4, fill: '#fff' }}
                        isAnimationActive={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>

            {/* Speeds Grid */}
            <div className="grid grid-cols-3 gap-3 w-full text-center border-t border-white/5 pt-5">
              <div className="bg-white/5 border border-white/5 rounded-xl p-2.5">
                <div className="flex items-center justify-center gap-1 text-white/40 mb-1">
                  <Wifi className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-bold tracking-wide uppercase">Ping</span>
                </div>
                <p className="text-sm font-bold text-white font-mono">
                  {testState.ping || latestLatency ? `${testState.ping || latestLatency}ms` : '-'}
                </p>
                <p className="text-[8px] text-white/40 font-mono">Jitter: {jitter || '0'}ms</p>
              </div>

              <div className="bg-white/5 border border-white/5 rounded-xl p-2.5">
                <div className="flex items-center justify-center gap-1 text-blue-300 mb-1">
                  <ArrowDownCircle className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-bold tracking-wide uppercase">Soo Deg</span>
                </div>
                <p className="text-sm font-bold text-blue-300 font-mono">
                  {testState.download ? `${testState.download}M` : '-'}
                </p>
                <p className="text-[8px] text-white/40 font-mono">Loss: {packetLoss ? `${packetLoss}%` : '0%'}</p>
              </div>

              <div className="bg-white/5 border border-white/5 rounded-xl p-2.5">
                <div className="flex items-center justify-center gap-1 text-purple-300 mb-1">
                  <ArrowUpCircle className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-bold tracking-wide uppercase">U Bax</span>
                </div>
                <p className="text-sm font-bold text-purple-300 font-mono">
                  {testState.upload ? `${testState.upload}M` : '-'}
                </p>
                <p className="text-[8px] text-white/40 font-mono">Secured Port</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {isConnected && (
        <div className="mt-5">
          <button
            id="run-speedtest-btn"
            onClick={startTest}
            disabled={testState.status !== 'idle' && testState.status !== 'completed'}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:bg-white/5 disabled:text-white/20 font-semibold text-sm text-white shadow-lg shadow-blue-500/20 active:scale-95 transition-all cursor-pointer border border-white/10"
          >
            {testState.status === 'idle' || testState.status === 'completed' ? (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>Tijaabi Xawaaraha (Speedtest)</span>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-blue-500 rounded-full animate-spin"></span>
                <span>Waa la tijaabinayaa...</span>
              </div>
            )}
          </button>
        </div>
      )}
    </div>
  );
}

