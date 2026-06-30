export type VpnStatus = 'disconnected' | 'connecting' | 'connected' | 'securing';

export type VpnProtocol = 'WireGuard' | 'OpenVPN_UDP' | 'OpenVPN_TCP' | 'IKEv2';

export interface VpnServer {
  id: string;
  country: string;
  city: string;
  countryCode: string; // Emoji flags like 🇸🇴, 🇺🇸, 🇩🇪, 🇬🇧
  ip: string;
  latency: number; // in ms
  load: number; // load percentage 0-100
  isRecommended?: boolean;
}

export interface ConnectionLog {
  id: string;
  timestamp: string;
  type: 'info' | 'success' | 'warning' | 'security';
  message: string;
}

export interface SpeedTestData {
  download: number; // Mbps
  upload: number; // Mbps
  ping: number; // ms
  status: 'idle' | 'testing_ping' | 'testing_download' | 'testing_upload' | 'completed';
}

export interface AiAnalysis {
  securityScore: number;
  summary: string;
  vulnerabilities: string[];
  recommendations: string[];
  protocolEvaluation: string;
  threatLevel: 'Low' | 'Medium' | 'High';
}
