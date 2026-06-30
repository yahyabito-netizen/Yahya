import { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

interface TrafficChartProps {
  isConnected: boolean;
  isConnecting: boolean;
  activeProtocol: string;
}

interface DataPoint {
  time: string;
  download: number; // in Mbps
  upload: number;   // in Mbps
}

export default function TrafficChart({ isConnected, isConnecting, activeProtocol }: TrafficChartProps) {
  const [data, setData] = useState<DataPoint[]>([]);

  // Initialize with some mock historic points
  useEffect(() => {
    const points: DataPoint[] = [];
    const now = new Date();
    for (let i = 15; i >= 0; i--) {
      const t = new Date(now.getTime() - i * 1000);
      points.push({
        time: t.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        download: 0,
        upload: 0,
      });
    }
    setData(points);
  }, []);

  // Update real-time bandwidth speeds
  useEffect(() => {
    const interval = setInterval(() => {
      setData((prevData) => {
        const nextData = [...prevData];
        nextData.shift(); // Remove the oldest point

        let dl = 0;
        let ul = 0;

        if (isConnected) {
          // Generate realistic active traffic depending on protocol
          const baseSpeed = activeProtocol === 'WireGuard' ? 45 : activeProtocol.includes('UDP') ? 38 : 28;
          dl = Number((baseSpeed + Math.sin(Date.now() / 3000) * 15 + Math.random() * 8).toFixed(1));
          ul = Number((baseSpeed * 0.4 + Math.cos(Date.now() / 4000) * 5 + Math.random() * 3).toFixed(1));
        } else if (isConnecting) {
          // Connecting spikes
          dl = Number((Math.random() * 4 + 1).toFixed(1));
          ul = Number((Math.random() * 1.5 + 0.5).toFixed(1));
        }

        const now = new Date();
        nextData.push({
          time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          download: dl,
          upload: ul,
        });

        return nextData;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isConnected, isConnecting, activeProtocol]);

  // Current speeds
  const currentDl = data.length > 0 ? data[data.length - 1].download : 0;
  const currentUl = data.length > 0 ? data[data.length - 1].upload : 0;

  return (
    <div id="traffic-chart-container" className="bg-white/5 border border-white/10 rounded-[32px] p-5 backdrop-blur-2xl shadow-2xl shadow-black/40">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4">
        <div>
          <h3 className="text-sm font-bold tracking-wide text-white uppercase">Qulqulka Network-ka</h3>
          <p className="text-[10px] text-white/50 font-semibold font-mono">Qiyaasta xawaaraha dhabta ah (Mbps)</p>
        </div>
        <div className="flex items-center gap-4 font-mono">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-400 animate-pulse"></span>
            <span className="text-xs text-white/60">Soo Degaya:</span>
            <span className="text-sm font-bold text-blue-300 w-16 text-right">{currentDl} MB/s</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-400 animate-pulse"></span>
            <span className="text-xs text-white/60">U Baxaya:</span>
            <span className="text-sm font-bold text-purple-300 w-16 text-right">{currentUl} MB/s</span>
          </div>
        </div>
      </div>

      <div className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorDownload" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#60a5fa" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorUpload" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#c084fc" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#c084fc" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" vertical={false} />
            <XAxis 
              dataKey="time" 
              stroke="rgba(255,255,255,0.3)" 
              fontSize={9} 
              tickLine={false} 
              axisLine={false}
              dy={10}
            />
            <YAxis 
              stroke="rgba(255,255,255,0.3)" 
              fontSize={9} 
              tickLine={false} 
              axisLine={false} 
              dx={-5}
            />
            <Tooltip
              contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '16px', backdropFilter: 'blur(10px)' }}
              labelStyle={{ color: 'rgba(255,255,255,0.6)', fontSize: '10px', fontFamily: 'monospace' }}
              itemStyle={{ fontSize: '12px', padding: '2px 0', color: '#fff' }}
            />
            <Area 
              type="monotone" 
              dataKey="download" 
              stroke="#60a5fa" 
              strokeWidth={2}
              fillOpacity={1} 
              fill="url(#colorDownload)" 
              name="Soo degeysa"
              isAnimationActive={false}
            />
            <Area 
              type="monotone" 
              dataKey="upload" 
              stroke="#c084fc" 
              strokeWidth={2}
              fillOpacity={1} 
              fill="url(#colorUpload)" 
              name="U baxeysa"
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
