import React, { useState } from 'react';
import { Send, ShieldAlert, Sparkles, CheckCircle2, ShieldCheck, AlertCircle, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';
import { VpnServer, VpnProtocol, ConnectionLog, AiAnalysis } from '../types';

interface AiAdvisorProps {
  activeServer: VpnServer | null;
  activeProtocol: VpnProtocol;
  logs: ConnectionLog[];
  aiAnalysis: AiAnalysis | null;
  onRefreshAnalysis: (userQuestion?: string) => Promise<void>;
  isLoading: boolean;
}

export default function AiAdvisor({
  activeServer,
  activeProtocol,
  logs,
  aiAnalysis,
  onRefreshAnalysis,
  isLoading,
}: AiAdvisorProps) {
  const [userQuery, setUserQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userQuery.trim() || isLoading) return;
    onRefreshAnalysis(userQuery.trim());
    setUserQuery('');
  };

  // Threat level colors
  const getThreatColor = (level?: string) => {
    switch (level) {
      case 'High': return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
      case 'Medium': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      default: return 'text-blue-300 bg-blue-500/10 border-blue-500/20';
    }
  };

  // Security score gauge styling
  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-blue-300 border-blue-500/30';
    if (score >= 75) return 'text-purple-300 border-purple-500/30';
    if (score >= 60) return 'text-amber-400 border-amber-500/30';
    return 'text-rose-400 border-rose-500/30';
  };

  return (
    <div id="ai-advisor-workspace" className="bg-white/5 border border-white/10 rounded-[32px] p-6 backdrop-blur-2xl flex flex-col h-full shadow-2xl shadow-black/40">
      <div className="flex justify-between items-center mb-6">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-400 animate-pulse" />
            <h3 className="text-sm font-bold tracking-wide text-white uppercase">La-Taliyaha AI</h3>
          </div>
          <p className="text-[10px] text-white/50 font-semibold">Baarista amniga iyo bedqabka cryptographic</p>
        </div>
        {activeServer && (
          <button
            id="re-audit-btn"
            onClick={() => onRefreshAnalysis()}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 hover:bg-white/10 text-white rounded-lg text-xs font-bold border border-white/5 cursor-pointer transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Baar Amniga</span>
          </button>
        )}
      </div>

      {!activeServer ? (
        <div className="flex flex-col items-center justify-center py-16 text-center my-auto">
          <ShieldAlert className="w-12 h-12 text-white/20 mb-3" />
          <p className="text-sm font-bold text-white/70">La-Taliyaha AI waa Offline</p>
          <p className="text-[11px] text-white/40 max-w-xs mt-1">
            Fadlan marka hore ku xir VPN si uu AI u baaro algorithm-yada sirta, xamuulka server-ka, iyo khataraha suurtogalka ah.
          </p>
        </div>
      ) : (
        <div className="flex-1 flex flex-col justify-between gap-6">
          {isLoading && !aiAnalysis ? (
            <div className="flex flex-col items-center justify-center py-16 my-auto text-center">
              <div className="relative w-16 h-16 mb-4">
                <span className="absolute inset-0 border-4 border-blue-500/20 rounded-full"></span>
                <span className="absolute inset-0 border-4 border-t-blue-400 rounded-full animate-spin"></span>
              </div>
              <p className="text-sm font-semibold text-white">Waa la baarayaa sirta xiriirka...</p>
              <p className="text-[10px] text-white/40 font-mono mt-1">La falanqaynayo xogta iyo handshake headers</p>
            </div>
          ) : (
            <div className="space-y-5 overflow-y-auto max-h-[500px] pr-1">
              {aiAnalysis && (
                <>
                  {/* Status Badges Row */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div className="bg-white/5 border border-white/5 rounded-xl p-3 flex flex-col items-center justify-center text-center">
                      <span className="text-[9px] text-white/40 uppercase tracking-wider font-bold">Dhibcaha Amniga</span>
                      <span className={`text-2xl font-black mt-1 font-mono ${getScoreColor(aiAnalysis.securityScore)}`}>
                        {aiAnalysis.securityScore}%
                      </span>
                    </div>

                    <div className="bg-white/5 border border-white/5 rounded-xl p-3 flex flex-col items-center justify-center text-center">
                      <span className="text-[9px] text-white/40 uppercase tracking-wider font-bold">Heerka Khatarta</span>
                      <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold mt-2 border ${getThreatColor(aiAnalysis.threatLevel)}`}>
                        {aiAnalysis.threatLevel}
                      </span>
                    </div>

                    <div className="bg-white/5 border border-white/5 rounded-xl p-3 flex-col items-center justify-center text-center hidden sm:flex col-span-1">
                      <span className="text-[9px] text-white/40 uppercase tracking-wider font-bold">Encryption</span>
                      <span className="text-[10px] text-blue-300 font-mono font-bold mt-2 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded-full">
                        {activeProtocol === 'WireGuard' ? 'ChaCha20' : 'AES-256-GCM'}
                      </span>
                    </div>
                  </div>

                  {/* Auditor Summary */}
                  <div className="bg-white/5 border border-white/5 rounded-xl p-4">
                    <div className="flex gap-2.5 items-start">
                      <ShieldCheck className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-xs font-bold text-white uppercase tracking-wide">Qiimaynta La-Taliyaha</h4>
                        <p className="text-xs text-white/70 mt-1 leading-relaxed">{aiAnalysis.summary}</p>
                      </div>
                    </div>
                  </div>

                  {/* Protocol Evaluation */}
                  <div>
                    <h4 className="text-xs font-bold text-white/50 uppercase tracking-wider mb-2">Sharaxaada Protocol-ka ({activeProtocol})</h4>
                    <p className="text-xs text-white/70 leading-relaxed bg-white/5 border border-white/5 rounded-xl p-3 font-mono">
                      {aiAnalysis.protocolEvaluation}
                    </p>
                  </div>

                  {/* Threats & Vulnerabilities */}
                  {aiAnalysis.vulnerabilities && aiAnalysis.vulnerabilities.length > 0 && (
                    <div>
                      <h4 className="text-xs font-bold text-rose-400/90 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Khataraha La Helay</span>
                      </h4>
                      <ul className="space-y-2">
                        {aiAnalysis.vulnerabilities.map((v, idx) => (
                          <li key={idx} className="flex gap-2 text-xs text-white/70 leading-relaxed bg-white/5 border border-white/5 rounded-lg p-2.5">
                            <span className="text-rose-400 font-bold font-mono">!</span>
                            <span>{v}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Mitigation Recommendations */}
                  {aiAnalysis.recommendations && aiAnalysis.recommendations.length > 0 && (
                    <div>
                      <h4 className="text-xs font-bold text-blue-300/90 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Tallaabooyinka lagu Xallinayo</span>
                      </h4>
                      <ul className="space-y-2">
                        {aiAnalysis.recommendations.map((r, idx) => (
                          <li key={idx} className="flex gap-2 text-xs text-white/70 leading-relaxed bg-white/5 border border-blue-500/10 rounded-lg p-2.5">
                            <span className="text-blue-300 font-bold font-mono">✓</span>
                            <span>{r}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* Interactive consultation chat box */}
          <div className="border-t border-white/5 pt-4">
            <form onSubmit={handleSubmit} className="flex gap-2">
              <input
                id="consult-input"
                type="text"
                value={userQuery}
                onChange={(e) => setUserQuery(e.target.value)}
                placeholder="Weydii AI wax ku saabsan xiriirkaan..."
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-white/30 focus:outline-none focus:border-blue-500/50 font-mono transition-all"
                disabled={isLoading}
              />
              <button
                id="send-consult-btn"
                type="submit"
                disabled={!userQuery.trim() || isLoading}
                className="bg-blue-600 hover:bg-blue-500 disabled:bg-white/5 disabled:text-white/20 p-2.5 rounded-xl text-white transition-all cursor-pointer flex items-center justify-center shrink-0 border border-white/10"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
