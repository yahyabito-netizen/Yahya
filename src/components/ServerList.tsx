import { useState } from 'react';
import { Search, Globe, RefreshCw, Star, SlidersHorizontal } from 'lucide-react';
import { VpnServer } from '../types';

interface ServerListProps {
  servers: VpnServer[];
  activeServer: VpnServer | null;
  onSelectServer: (server: VpnServer) => void;
  isConnecting: boolean;
  onRefreshPings: () => void;
  isPinging: boolean;
}

export default function ServerList({
  servers,
  activeServer,
  onSelectServer,
  isConnecting,
  onRefreshPings,
  isPinging,
}: ServerListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'recommended' | 'low-latency' | 'low-load'>('all');

  // Filter servers
  const filteredServers = servers.filter((server) => {
    const matchesSearch =
      server.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
      server.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      server.ip.includes(searchQuery);

    if (!matchesSearch) return false;

    if (filterMode === 'recommended') return server.isRecommended;
    if (filterMode === 'low-latency') return server.latency < 70;
    if (filterMode === 'low-load') return server.load < 50;

    return true;
  });

  // Get country flag emoji
  const getFlagEmoji = (countryCode: string) => {
    const codePoints = countryCode
      .toUpperCase()
      .split('')
      .map((char) => 127397 + char.charCodeAt(0));
    return String.fromCodePoint(...codePoints);
  };

  const getLatencyColor = (latency: number) => {
    if (latency < 60) return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
    if (latency < 120) return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
    return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
  };

  const getLoadColor = (load: number) => {
    if (load < 50) return 'bg-emerald-500';
    if (load < 80) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  return (
    <div id="server-list-component" className="bg-white/5 border border-white/10 rounded-[32px] p-5 backdrop-blur-2xl flex flex-col h-full shadow-2xl shadow-black/40">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="text-sm font-bold tracking-wide text-white uppercase flex items-center gap-1.5">
            <Globe className="w-4 h-4 text-blue-400" />
            <span>Dalalka & Server-rada</span>
          </h3>
          <p className="text-[10px] text-white/50 font-medium">Dooro meesha aad rabi lahayd in lagu xiro</p>
        </div>
        <button
          id="refresh-pings-btn"
          onClick={onRefreshPings}
          disabled={isPinging || isConnecting}
          className="p-2 bg-white/5 hover:bg-white/10 disabled:opacity-40 text-white/80 rounded-xl cursor-pointer transition-all flex items-center justify-center border border-white/5 shrink-0"
          title="Refresh server latencies"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isPinging ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Search Input */}
      <div className="relative mb-3.5">
        <Search className="absolute left-3 top-2.5 w-4 h-4 text-white/40" />
        <input
          id="server-search"
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Raadi waddan, magaalo ama IP..."
          className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-white/30 focus:outline-none focus:border-blue-500/50 font-mono transition-all"
        />
      </div>

      {/* Filter Chips */}
      <div className="flex gap-1.5 overflow-x-auto pb-3 mb-2 border-b border-white/5 select-none no-scrollbar">
        <button
          id="filter-all-btn"
          onClick={() => setFilterMode('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-all ${
            filterMode === 'all'
              ? 'bg-blue-500/20 border border-blue-500/40 text-blue-300'
              : 'bg-white/5 border border-transparent text-white/50 hover:text-white hover:bg-white/10'
          }`}
        >
          Dhammaan (All)
        </button>
        <button
          id="filter-recommended-btn"
          onClick={() => setFilterMode('recommended')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-all flex items-center gap-1 ${
            filterMode === 'recommended'
              ? 'bg-blue-500/20 border border-blue-500/40 text-blue-300'
              : 'bg-white/5 border border-transparent text-white/50 hover:text-white hover:bg-white/10'
          }`}
        >
          <Star className="w-3 h-3 fill-current text-amber-400" />
          <span>La Taliyey</span>
        </button>
        <button
          id="filter-low-latency-btn"
          onClick={() => setFilterMode('low-latency')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-all ${
            filterMode === 'low-latency'
              ? 'bg-blue-500/20 border border-blue-500/40 text-blue-300'
              : 'bg-white/5 border border-transparent text-white/50 hover:text-white hover:bg-white/10'
          }`}
        >
          Ugu Dhow (&lt;70ms)
        </button>
        <button
          id="filter-low-load-btn"
          onClick={() => setFilterMode('low-load')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-all ${
            filterMode === 'low-load'
              ? 'bg-blue-500/20 border border-blue-500/40 text-blue-300'
              : 'bg-white/5 border border-transparent text-white/50 hover:text-white hover:bg-white/10'
          }`}
        >
          Fudud (Low Load)
        </button>
      </div>

      {/* Gateway Grid List */}
      <div className="flex-1 overflow-y-auto max-h-[360px] pr-1 space-y-2 mt-2">
        {filteredServers.length === 0 ? (
          <div className="text-center py-12">
            <Globe className="w-8 h-8 text-white/20 mx-auto mb-2" />
            <p className="text-xs text-white/40">Server la helay ma jiro.</p>
          </div>
        ) : (
          filteredServers.map((server) => {
            const isActive = activeServer?.id === server.id;
            return (
              <button
                key={server.id}
                id={`server-btn-${server.id}`}
                onClick={() => !isConnecting && onSelectServer(server)}
                disabled={isConnecting}
                className={`w-full text-left rounded-xl border p-3 cursor-pointer transition-all flex items-center justify-between gap-3 ${
                  isActive
                    ? 'bg-white/10 border-blue-500/50 shadow-md shadow-blue-500/10'
                    : 'bg-white/5 border-white/5 hover:border-white/10 hover:bg-white/10'
                } disabled:opacity-50`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {/* Flag / Icon */}
                  <div className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center shrink-0 shadow-inner">
                    <span className="text-xl leading-none" role="img" aria-label={server.country}>
                      {getFlagEmoji(server.countryCode)}
                    </span>
                  </div>

                  {/* Server Country/IP details */}
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-white truncate">{server.city}, {server.country}</span>
                      {server.isRecommended && (
                        <Star className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" />
                      )}
                    </div>
                    <p className="text-[10px] text-white/45 font-mono mt-0.5">{server.ip}</p>
                  </div>
                </div>

                {/* Performance stats right */}
                <div className="flex items-center gap-3 shrink-0">
                  {/* Server Load Bar */}
                  <div className="text-right flex flex-col justify-center">
                    <span className="text-[9px] text-white/40 font-mono font-medium">Xamuulka: {server.load}%</span>
                    <div className="w-14 h-1 bg-white/10 rounded-full mt-1 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${getLoadColor(server.load)}`}
                        style={{ width: `${server.load}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Server Latency */}
                  <span className={`text-[10px] px-2 py-1 rounded-lg font-bold font-mono border ${getLatencyColor(server.latency)}`}>
                    {server.latency}ms
                  </span>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
