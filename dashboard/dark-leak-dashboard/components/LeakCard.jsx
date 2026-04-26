// components/LeakCard.jsx
import { useState } from 'react';
import { Database, Calendar, CheckCircle, AlertCircle, Hash, Info, Globe, User, KeyRound, X } from 'lucide-react';
import RiskBadge from './RiskBadge';

const dataTypeColors = {
  password: 'text-red-400 border-red-400/30 bg-red-400/5',
  credit_card: 'text-red-400 border-red-400/30 bg-red-400/5',
  session_token: 'text-orange-400 border-orange-400/30 bg-orange-400/5',
  email: 'text-blue-400 border-blue-400/30 bg-blue-400/5',
  phone: 'text-purple-400 border-purple-400/30 bg-purple-400/5',
  name: 'text-teal-400 border-teal-400/30 bg-teal-400/5',
  username: 'text-cyan-400 border-cyan-400/30 bg-cyan-400/5',
  employer: 'text-indigo-400 border-indigo-400/30 bg-indigo-400/5',
  password_hint: 'text-yellow-400 border-yellow-400/30 bg-yellow-400/5',
};

const formatDataType = (t) =>
  t.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

function halfMask(str) {
  if (!str) return '••••••••';
  if (str.length <= 2) return str[0] + '*';
  return str
    .split('')
    .map((ch, i) => {
      // Show first 2 chars, then alternate: show every 3rd, mask the rest
      if (i < 2) return ch;
      if (i === str.length - 1) return ch; // show last char
      return i % 3 === 0 ? ch : '*';
    })
    .join('');
}

function parseCredentialFromContent(content) {
  if (!content) return null;
  const domainMatch = content.match(/(?:https?:\/\/)?([^\s—]+)/);
  const usernameMatch = content.match(/username:\s*([^,]+)/i);
  const passwordMatch = content.match(/password:\s*(.+)/i);
  if (!domainMatch && !usernameMatch) return null;
  return {
    domain: domainMatch?.[1]?.trim() || 'Unknown',
    username: usernameMatch?.[1]?.trim() || 'Unknown',
    password: passwordMatch?.[1]?.trim() || 'Unknown',
    protocol: 'https',
  };
}

export default function LeakCard({ leak, index }) {
  const [showInfo, setShowInfo] = useState(false);


  // Use structured credential_info or parse from content
  const cred = leak.credential_info || parseCredentialFromContent(leak.content);

  return (
    <div
      className="card-hover bg-[#0D1117] border border-[#1C2333] rounded-lg p-4 sm:p-5 relative"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex-shrink-0 w-7 h-7 bg-[#161B22] border border-[#1C2333] rounded flex items-center justify-center">
            <Database size={12} className="text-accent" />
          </div>
          <div className="min-w-0">
            <p className="font-mono text-xs text-white truncate font-500">{halfMask(leak.breach)}</p>
            <p className="font-mono text-[10px] text-muted mt-0.5 flex items-center gap-1">
              <Hash size={8} />
              {leak.id}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Info Button */}
          {cred && (
            <button
              onClick={() => setShowInfo(!showInfo)}
              className={`flex-shrink-0 w-7 h-7 rounded flex items-center justify-center transition-all duration-200 ${
                showInfo
                  ? 'bg-accent/20 border border-accent/40 text-accent'
                  : 'bg-[#161B22] border border-[#1C2333] text-muted hover:text-accent hover:border-accent/30'
              }`}
              title="View credential details"
            >
              {showInfo ? <X size={12} /> : <Info size={12} />}
            </button>
          )}
          <RiskBadge risk={leak.risk} />
        </div>
      </div>

      {/* Credential Details Panel */}
      {showInfo && cred && (
        <div className="mb-3 bg-[#161B22] border border-accent/20 rounded-lg p-4 space-y-3 animate-in">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-5 h-5 bg-accent/10 rounded flex items-center justify-center">
              <Info size={10} className="text-accent" />
            </div>
            <span className="font-mono text-[10px] text-accent tracking-widest">CREDENTIAL DETAILS</span>
          </div>

          {/* Domain */}
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-6 h-6 bg-blue-500/10 border border-blue-500/20 rounded flex items-center justify-center mt-0.5">
              <Globe size={10} className="text-blue-400" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[9px] text-muted tracking-wider mb-0.5">DOMAIN</p>
              <p className="font-mono text-xs text-white break-all">{cred.protocol}://{cred.domain}</p>
            </div>
          </div>

          {/* Username */}
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-6 h-6 bg-cyan-500/10 border border-cyan-500/20 rounded flex items-center justify-center mt-0.5">
              <User size={10} className="text-cyan-400" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[9px] text-muted tracking-wider mb-0.5">USERNAME</p>
              <p className="font-mono text-xs text-white break-all">{halfMask(cred.username)}</p>
            </div>
          </div>

          {/* Password */}
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-6 h-6 bg-red-500/10 border border-red-500/20 rounded flex items-center justify-center mt-0.5">
              <KeyRound size={10} className="text-red-400" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[9px] text-muted tracking-wider mb-0.5">PASSWORD</p>
              <p className="font-mono text-xs text-red-400 break-all">
                {'*'.repeat(cred.password?.length || 8)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Meta row */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mb-3 border-t border-[#1C2333] pt-3">
        <div className="flex items-center gap-1.5 text-[10px] font-mono text-muted">
          <Calendar size={9} />
          <span>{new Date(leak.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] font-mono">
          {leak.verified ? (
            <><CheckCircle size={9} className="text-safe" /><span className="text-safe">Verified</span></>
          ) : (
            <><AlertCircle size={9} className="text-warn" /><span className="text-warn">Unverified</span></>
          )}
        </div>
        <div className="flex items-center gap-1.5 text-[10px] font-mono text-muted">
          <span className="text-[#8B949E]">Source:</span>
          <span className="text-white truncate">{leak.source}</span>
        </div>
      </div>

      {/* Data types exposed */}
      <div className="flex flex-wrap gap-1.5">
        {(leak.dataTypes || leak.findings?.types || []).map((dt) => (
          <span
            key={dt}
            className={`font-mono text-[9px] tracking-wider px-2 py-0.5 border rounded ${
              dataTypeColors[dt] || 'text-muted border-[#1C2333] bg-transparent'
            }`}
          >
            {formatDataType(dt)}
          </span>
        ))}
      </div>
    </div>
  );
}
