// ============================================================================
// CROSSTALK FORTRESS v7.0 - MAIN APPLICATION
// ============================================================================
// This is the main component that orchestrates the entire application.
// It manages state, handles user interactions, and renders all UI.
// ============================================================================

import React, { useState, useCallback, useMemo, useRef } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, Cell, PieChart, Pie, RadarChart, 
  Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, 
  Legend, ComposedChart 
} from 'recharts';

// Import our modules
import { theme, animations } from './styles/theme';
import { 
  Card, Button, Badge, Tabs, Select, ProgressRing, 
  Tooltip as TooltipComponent, EmptyState 
} from './components/UIComponents';
import { QuantumSecurityEngine, IBM_BACKENDS } from './services/QuantumSecurityEngine';
import type { AnalysisResult, ScanHistoryEntry, AttackSimulationResult, ProtectionLevel } from './types';

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
const App: React.FC = () => {
  // ========== STATE ==========
  // Circuit input - what the user types/pastes
  const [circuitInput, setCircuitInput] = useState<string>(`// Bell State Circuit
// Creates maximally entangled pair

h q[0]
cx q[0], q[1]
measure q[0]
measure q[1]`);
  
  // Navigation
  const [activeTab, setActiveTab] = useState<string>('scan');
  
  // Analysis results
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  
  // Protection settings
  const [protectionLevel, setProtectionLevel] = useState<ProtectionLevel>('standard');
  const [backend, setBackend] = useState<string>('ibm_brisbane');
  const [generatedCode, setGeneratedCode] = useState<string>('');
  
  // History and comparison
  const [scanHistory, setScanHistory] = useState<ScanHistoryEntry[]>([]);
  const [compareCircuits, setCompareCircuits] = useState<any[]>([]);
  
  // Attack simulation
  const [selectedAttack, setSelectedAttack] = useState<string>('correlation');
  const [attackResult, setAttackResult] = useState<AttackSimulationResult | null>(null);
  const [isSimulatingAttack, setIsSimulatingAttack] = useState<boolean>(false);
  
  // UI state
  const [notification, setNotification] = useState<{ message: string; type: string } | null>(null);
  const [expandedRecs, setExpandedRecs] = useState<Set<string>>(new Set());
  
  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Initialize the quantum security engine (memoized so it's only created once)
  const engine = useMemo(() => new QuantumSecurityEngine(), []);

  // ========== HELPER FUNCTIONS ==========
  
  /**
   * Show a notification to the user
   */
  const notify = useCallback((message: string, type: string = 'info') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  }, []);

  /**
   * Copy text to clipboard
   */
  const copyToClipboard = useCallback((text: string, label: string = 'Code') => {
    navigator.clipboard.writeText(text);
    notify(`${label} copied to clipboard`, 'success');
  }, [notify]);

  /**
   * Download generated code as a file
   */
  const downloadCode = useCallback(() => {
    const blob = new Blob([generatedCode], { type: 'text/x-python' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `protected_circuit_${protectionLevel}.py`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    notify('Downloaded protected_circuit.py', 'success');
  }, [generatedCode, protectionLevel, notify]);

  // ========== MAIN ACTIONS ==========

  /**
   * Analyze the circuit for security vulnerabilities
   */
  const handleAnalyze = useCallback(() => {
    if (!circuitInput.trim()) {
      notify('Please enter a circuit first', 'warning');
      return;
    }
    
    setIsAnalyzing(true);
    
    // Simulate async operation (in real app, might call an API)
    setTimeout(() => {
      const result = engine.analyzeCircuit(circuitInput, backend);
      
      if ((result as any).error) {
        notify((result as any).message, 'danger');
        setIsAnalyzing(false);
        return;
      }
      
      setAnalysis(result);
      setGeneratedCode(engine.generateProtectedCode(circuitInput, protectionLevel, backend));
      
      // Add to history
      const historyEntry: ScanHistoryEntry = {
        id: Date.now(),
        name: `Scan #${scanHistory.length + 1}`,
        timestamp: new Date().toLocaleString(),
        riskScore: result.riskScore,
        riskLevel: result.riskLevel,
        riskColor: result.riskColor,
        numQubits: result.numQubits,
        numGates: result.numGates,
        input: circuitInput,
        backend
      };
      setScanHistory(prev => [historyEntry, ...prev].slice(0, 20));
      
      notify(
        `Analysis complete: ${result.riskLevel} risk (${result.riskScore.toFixed(0)}/100)`, 
        result.riskScore < 40 ? 'success' : result.riskScore < 70 ? 'warning' : 'danger'
      );
      
      setIsAnalyzing(false);
    }, 600);
  }, [circuitInput, backend, protectionLevel, engine, scanHistory.length, notify]);

  /**
   * Change protection level
   */
  const handleProtectionChange = useCallback((level: ProtectionLevel) => {
    setProtectionLevel(level);
    if (analysis && !(analysis as any).error) {
      setGeneratedCode(engine.generateProtectedCode(circuitInput, level, backend));
    }
  }, [analysis, circuitInput, backend, engine]);

  /**
   * Change backend
   */
  const handleBackendChange = useCallback((newBackend: string) => {
    setBackend(newBackend);
    if (analysis && !(analysis as any).error) {
      const newAnalysis = engine.analyzeCircuit(circuitInput, newBackend);
      setAnalysis(newAnalysis);
      setGeneratedCode(engine.generateProtectedCode(circuitInput, protectionLevel, newBackend));
    }
  }, [analysis, circuitInput, protectionLevel, engine]);

  /**
   * Handle file upload
   */
  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setCircuitInput(event.target?.result as string);
        notify(`Loaded: ${file.name}`, 'success');
      };
      reader.readAsText(file);
    }
  }, [notify]);

  /**
   * Run attack simulation
   */
  const runAttackSimulation = useCallback(() => {
    if (!analysis) return;
    
    setIsSimulatingAttack(true);
    setTimeout(() => {
      const result = engine.simulateAttack(analysis, selectedAttack, protectionLevel !== 'none');
      setAttackResult(result);
      setIsSimulatingAttack(false);
    }, 1000);
  }, [analysis, selectedAttack, protectionLevel, engine]);

  /**
   * Toggle recommendation expansion
   */
  const toggleRec = useCallback((id: string) => {
    setExpandedRecs(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  /**
   * Load circuit from history
   */
  const loadFromHistory = useCallback((entry: ScanHistoryEntry) => {
    setCircuitInput(entry.input);
    setBackend(entry.backend);
    setActiveTab('scan');
    notify(`Loaded: ${entry.name}`, 'info');
  }, [notify]);

  /**
   * Add current circuit to comparison
   */
  const addToCompare = useCallback(() => {
    if (!analysis) return;
    if (compareCircuits.length >= 4) {
      notify('Maximum 4 circuits for comparison', 'warning');
      return;
    }
    setCompareCircuits(prev => [...prev, {
      id: Date.now(),
      name: `Circuit ${prev.length + 1}`,
      analysis,
      input: circuitInput
    }]);
    notify('Added to comparison', 'success');
  }, [analysis, circuitInput, compareCircuits.length, notify]);

  // ========== DATA ==========

  const examples = [
    { name: 'Bell State', code: 'h q[0]\ncx q[0], q[1]\nmeasure q[0]\nmeasure q[1]' },
    { name: 'GHZ-4', code: 'h q[0]\ncx q[0], q[1]\ncx q[1], q[2]\ncx q[2], q[3]\nmeasure q[0]\nmeasure q[1]\nmeasure q[2]\nmeasure q[3]' },
    { name: 'QFT-4', code: 'h q[0]\ncp q[0], q[1]\ncp q[0], q[2]\ncp q[0], q[3]\nh q[1]\ncp q[1], q[2]\ncp q[1], q[3]\nh q[2]\ncp q[2], q[3]\nh q[3]\nmeasure q[0]\nmeasure q[1]\nmeasure q[2]\nmeasure q[3]' },
    { name: 'Grover-4', code: 'h q[0]\nh q[1]\nh q[2]\nh q[3]\nx q[0]\nx q[3]\nccx q[0], q[1], q[2]\nccx q[1], q[2], q[3]\nx q[0]\nx q[3]\nh q[0]\nh q[1]\nh q[2]\nh q[3]\nmeasure q[0]\nmeasure q[1]\nmeasure q[2]\nmeasure q[3]' },
    { name: 'VQE Layer', code: 'ry q[0]\nry q[1]\nry q[2]\ncx q[0], q[1]\ncx q[1], q[2]\nrz q[0]\nrz q[1]\nrz q[2]\nmeasure q[0]\nmeasure q[1]\nmeasure q[2]' }
  ];

  const tabs = [
    { id: 'scan', icon: '🔍', label: 'Scan' },
    { id: 'protect', icon: '🛡️', label: 'Protect' },
    { id: 'export', icon: '📤', label: 'Export' },
    { id: 'attack', icon: '⚔️', label: 'Attack Sim' },
    { id: 'compare', icon: '⚖️', label: 'Compare', badge: compareCircuits.length || null },
    { id: 'history', icon: '📜', label: 'History', badge: scanHistory.length || null }
  ];

  const backendOptions = Object.entries(IBM_BACKENDS).map(([id, b]) => ({
    value: id,
    label: `${b.name} (${b.qubits}Q)`
  }));

  const protectionLevels = [
    { id: 'none' as ProtectionLevel, name: 'None', color: theme.textDim, reduction: 0, desc: 'No protection' },
    { id: 'minimal' as ProtectionLevel, name: 'Minimal', color: theme.warning, reduction: 25, desc: 'Barriers only' },
    { id: 'standard' as ProtectionLevel, name: 'Standard', color: theme.primary, reduction: 60, desc: 'DD + Barriers + Monitor' },
    { id: 'maximum' as ProtectionLevel, name: 'Maximum', color: theme.success, reduction: 85, desc: 'Full protection' },
    { id: 'fortress' as ProtectionLevel, name: 'Fortress', color: theme.secondary, reduction: 95, desc: 'Maximum + Isolation' }
  ];

  // ========== RENDER ==========

  return (
    <div style={{
      minHeight: '100vh',
      background: theme.bg,
      color: theme.text,
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif"
    }}>
      {/* CSS Animations */}
      <style>{animations}</style>

      {/* Notification Toast */}
      {notification && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          padding: '12px 20px',
          background: notification.type === 'success' ? theme.success : 
                      notification.type === 'danger' ? theme.danger :
                      notification.type === 'warning' ? theme.warning : theme.info,
          color: '#fff',
          borderRadius: '8px',
          fontWeight: '600',
          zIndex: 10000,
          animation: 'fadeIn 0.3s ease',
          boxShadow: '0 4px 20px rgba(0,0,0,0.3)'
        }}>
          {notification.message}
        </div>
      )}

      {/* ========== HEADER ========== */}
      <header style={{
        padding: '12px 24px',
        borderBottom: `1px solid ${theme.border}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '42px',
            height: '42px',
            background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '22px'
          }}>
            🛡️
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.3rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
              Crosstalk Fortress
              <Badge color={theme.success} size="sm">v7.0</Badge>
            </h1>
            <span style={{ fontSize: '11px', color: theme.textMuted }}>
              Quantum Circuit Security Platform
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Select
            value={backend}
            onChange={handleBackendChange}
            options={backendOptions}
          />
          <TooltipComponent content="Backend Status">
            <div style={{
              width: '10px',
              height: '10px',
              borderRadius: '50%',
              background: IBM_BACKENDS[backend]?.status === 'online' ? theme.success : theme.warning
            }} />
          </TooltipComponent>
        </div>
      </header>

      {/* ========== NAVIGATION ========== */}
      <nav style={{ padding: '12px 24px', borderBottom: `1px solid ${theme.border}` }}>
        <Tabs tabs={tabs} active={activeTab} onChange={setActiveTab} />
      </nav>

      {/* ========== MAIN LAYOUT ========== */}
      <main style={{ display: 'flex', minHeight: 'calc(100vh - 120px)' }}>
        {/* ---- LEFT SIDEBAR ---- */}
        <aside style={{
          width: '360px',
          minWidth: '360px',
          borderRight: `1px solid ${theme.border}`,
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          overflowY: 'auto'
        }}>
          {/* Circuit Input */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <label style={{ fontWeight: '600', fontSize: '13px' }}>Quantum Circuit</label>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                📁 Upload
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".qasm,.txt,.py"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
              />
            </div>
            <textarea
              value={circuitInput}
              onChange={(e) => setCircuitInput(e.target.value)}
              spellCheck={false}
              style={{
                width: '100%',
                height: '180px',
                background: theme.bgAlt,
                border: `1px solid ${theme.border}`,
                borderRadius: '8px',
                padding: '12px',
                color: theme.text,
                fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                fontSize: '12px',
                lineHeight: 1.5,
                resize: 'vertical',
                outline: 'none'
              }}
            />
          </div>

          {/* Analyze Button */}
          <Button
            onClick={handleAnalyze}
            loading={isAnalyzing}
            disabled={isAnalyzing || !circuitInput.trim()}
            size="lg"
            active
            style={{ width: '100%' }}
          >
            {isAnalyzing ? 'Analyzing...' : '🔍 Analyze Security'}
          </Button>

          {/* Examples */}
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '13px' }}>
              Example Circuits
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {examples.map(ex => (
                <Button
                  key={ex.name}
                  variant="ghost"
                  size="sm"
                  onClick={() => setCircuitInput(ex.code)}
                  style={{ fontSize: '11px' }}
                >
                  {ex.name}
                </Button>
              ))}
            </div>
          </div>

          {/* Quick Stats */}
          {analysis && !(analysis as any).error && (
            <Card glow={analysis.riskColor} style={{ padding: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ fontSize: '12px', color: theme.textMuted }}>RISK SCORE</span>
                <Badge color={analysis.riskColor}>{analysis.riskLevel}</Badge>
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                <span style={{ fontSize: '42px', fontWeight: '800', color: analysis.riskColor }}>
                  {analysis.riskScore.toFixed(0)}
                </span>
                <span style={{ color: theme.textMuted }}>/ 100</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '12px' }}>
                <div style={{ fontSize: '12px' }}>
                  <span style={{ color: theme.textMuted }}>Qubits: </span>
                  <strong>{analysis.numQubits}</strong>
                </div>
                <div style={{ fontSize: '12px' }}>
                  <span style={{ color: theme.textMuted }}>Gates: </span>
                  <strong>{analysis.numGates}</strong>
                </div>
                <div style={{ fontSize: '12px' }}>
                  <span style={{ color: theme.textMuted }}>Depth: </span>
                  <strong>{analysis.circuitDepth}</strong>
                </div>
                <div style={{ fontSize: '12px' }}>
                  <span style={{ color: theme.textMuted }}>Leakage: </span>
                  <strong style={{ color: theme.warning }}>{analysis.estimatedLeakage.toFixed(2)}b</strong>
                </div>
              </div>
            </Card>
          )}

          {/* Backend Info */}
          <Card style={{ padding: '12px', marginTop: 'auto' }}>
            <div style={{ fontSize: '12px', color: theme.textMuted, marginBottom: '8px' }}>
              TARGET BACKEND
            </div>
            <div style={{ fontWeight: '600', marginBottom: '4px' }}>{IBM_BACKENDS[backend]?.name}</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px', fontSize: '11px', color: theme.textMuted }}>
              <span>Qubits: {IBM_BACKENDS[backend]?.qubits}</span>
              <span>CX Error: {(IBM_BACKENDS[backend]?.avgCxError * 100).toFixed(2)}%</span>
              <span>T1: {IBM_BACKENDS[backend]?.avgT1.toFixed(0)}μs</span>
              <span>ZZ: {(IBM_BACKENDS[backend]?.zzCoupling.avg / 1000).toFixed(0)}kHz</span>
            </div>
          </Card>
        </aside>

        {/* ---- MAIN CONTENT ---- */}
        <section style={{ flex: 1, padding: '16px', overflowY: 'auto' }}>
          {!analysis || (analysis as any).error ? (
            <EmptyState
              icon="⚛️"
              title="Analyze Your Quantum Circuit"
              description="Enter your QASM code in the left panel and click 'Analyze Security' to detect crosstalk vulnerabilities and get protection recommendations."
              action={
                <Button onClick={() => setCircuitInput(examples[1].code)} active>
                  Try GHZ Example
                </Button>
              }
            />
          ) : (
            <>
              {/* ==================== SCAN TAB ==================== */}
              {activeTab === 'scan' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {/* Top Stats Row */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr 1fr 1fr', gap: '16px' }}>
                    {/* Risk Ring */}
                    <Card style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <ProgressRing value={analysis.riskScore} />
                    </Card>
                    
                    {/* Leakage */}
                    <Card>
                      <div style={{ fontSize: '11px', color: theme.textMuted, marginBottom: '4px' }}>ESTIMATED LEAKAGE</div>
                      <div style={{ fontSize: '32px', fontWeight: '800', color: theme.warning }}>
                        {analysis.estimatedLeakage.toFixed(3)}
                      </div>
                      <div style={{ fontSize: '12px', color: theme.textMuted }}>bits per execution</div>
                    </Card>

                    {/* Circuit Stats */}
                    <Card>
                      <div style={{ fontSize: '11px', color: theme.textMuted, marginBottom: '4px' }}>CIRCUIT STATS</div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                        <div>
                          <div style={{ fontSize: '22px', fontWeight: '700' }}>{analysis.numQubits}</div>
                          <div style={{ fontSize: '10px', color: theme.textMuted }}>Qubits</div>
                        </div>
                        <div>
                          <div style={{ fontSize: '22px', fontWeight: '700' }}>{analysis.numGates}</div>
                          <div style={{ fontSize: '10px', color: theme.textMuted }}>Gates</div>
                        </div>
                        <div>
                          <div style={{ fontSize: '22px', fontWeight: '700', color: theme.danger }}>{analysis.twoQubitGates}</div>
                          <div style={{ fontSize: '10px', color: theme.textMuted }}>2Q Gates</div>
                        </div>
                        <div>
                          <div style={{ fontSize: '22px', fontWeight: '700' }}>{analysis.circuitDepth}</div>
                          <div style={{ fontSize: '10px', color: theme.textMuted }}>Depth</div>
                        </div>
                      </div>
                    </Card>

                    {/* Attack Surface */}
                    <Card>
                      <div style={{ fontSize: '11px', color: theme.textMuted, marginBottom: '8px' }}>ATTACK SURFACE</div>
                      {Object.entries(analysis.attackSurface).map(([key, data]) => (
                        <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                          <span style={{ fontSize: '11px', textTransform: 'capitalize' }}>{key}</span>
                          <Badge color={
                            data.level === 'CRITICAL' ? theme.danger :
                            data.level === 'HIGH' ? '#ff6644' :
                            data.level === 'MEDIUM' ? theme.warning : theme.success
                          }>{data.level}</Badge>
                        </div>
                      ))}
                    </Card>
                  </div>

                  {/* Vulnerability Chart */}
                  <Card>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <h3 style={{ margin: 0, fontSize: '14px', fontWeight: '600' }}>Qubit Vulnerability Map</h3>
                      <Button variant="ghost" size="sm" onClick={addToCompare}>
                        + Add to Compare
                      </Button>
                    </div>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={analysis.qubitStats.map(q => ({ 
                        name: `Q${q.index}`, 
                        vulnerability: q.normalizedVulnerability,
                        gates: q.gateCount,
                        '2Q': q.twoQubitGates
                      }))}>
                        <CartesianGrid strokeDasharray="3 3" stroke={theme.border} />
                        <XAxis dataKey="name" stroke={theme.textMuted} fontSize={11} />
                        <YAxis stroke={theme.textMuted} fontSize={11} domain={[0, 100]} />
                        <Tooltip 
                          contentStyle={{ background: theme.card, border: `1px solid ${theme.border}`, borderRadius: '8px' }}
                        />
                        <Bar dataKey="vulnerability" radius={[4, 4, 0, 0]}>
                          {analysis.qubitStats.map((q, i) => (
                            <Cell key={i} fill={
                              q.normalizedVulnerability > 70 ? theme.danger :
                              q.normalizedVulnerability > 40 ? theme.warning : theme.success
                            } />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </Card>

                  {/* Gate Distribution & Compliance */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <Card>
                      <h3 style={{ margin: '0 0 16px', fontSize: '14px', fontWeight: '600' }}>Gate Distribution</h3>
                      <ResponsiveContainer width="100%" height={180}>
                        <PieChart>
                          <Pie
                            data={Object.entries(analysis.gateTypeCount)
                              .filter(([k]) => ['1Q', '2Q', '3Q', 'M'].includes(k))
                              .map(([name, value]) => ({ name, value }))}
                            cx="50%"
                            cy="50%"
                            innerRadius={40}
                            outerRadius={70}
                            paddingAngle={3}
                            dataKey="value"
                          >
                            {['1Q', '2Q', '3Q', 'M'].map((_, i) => (
                              <Cell key={i} fill={[theme.primary, theme.danger, theme.warning, theme.success][i]} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={{ background: theme.card, border: 'none', borderRadius: '8px' }} />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </Card>

                    <Card>
                      <h3 style={{ margin: '0 0 16px', fontSize: '14px', fontWeight: '600' }}>Compliance Status</h3>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                        {Object.entries(analysis.compliance).map(([standard, data]) => (
                          <div key={standard} style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '8px',
                            background: theme.bgAlt,
                            borderRadius: '6px',
                            borderLeft: `3px solid ${data.passed ? theme.success : theme.danger}`
                          }}>
                            <span>{data.passed ? '✅' : '❌'}</span>
                            <span style={{ fontSize: '11px', fontWeight: '600' }}>{standard}</span>
                          </div>
                        ))}
                      </div>
                    </Card>
                  </div>

                  {/* Recommendations */}
                  <Card>
                    <h3 style={{ margin: '0 0 16px', fontSize: '14px', fontWeight: '600' }}>
                      🛡️ Security Recommendations ({analysis.recommendations.length})
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {analysis.recommendations.map((rec) => (
                        <div
                          key={rec.id}
                          style={{
                            background: theme.bgAlt,
                            borderRadius: '8px',
                            borderLeft: `3px solid ${
                              rec.priority === 'CRITICAL' ? theme.danger :
                              rec.priority === 'HIGH' ? '#ff6644' :
                              rec.priority === 'MEDIUM' ? theme.warning : theme.textMuted
                            }`,
                            overflow: 'hidden'
                          }}
                        >
                          <div
                            onClick={() => toggleRec(rec.id)}
                            style={{
                              padding: '12px',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '10px'
                            }}
                          >
                            <span style={{ transition: 'transform 0.2s', transform: expandedRecs.has(rec.id) ? 'rotate(90deg)' : 'rotate(0)' }}>
                              ▶
                            </span>
                            <Badge color={
                              rec.priority === 'CRITICAL' ? theme.danger :
                              rec.priority === 'HIGH' ? '#ff6644' :
                              rec.priority === 'MEDIUM' ? theme.warning : theme.textMuted
                            }>{rec.priority}</Badge>
                            <span style={{ flex: 1, fontWeight: '500', fontSize: '13px' }}>{rec.title}</span>
                            <Badge color={theme.success}>-{rec.leakageReduction}% leak</Badge>
                          </div>
                          
                          {expandedRecs.has(rec.id) && (
                            <div style={{ padding: '0 12px 12px', borderTop: `1px solid ${theme.border}` }}>
                              <p style={{ margin: '12px 0 8px', fontSize: '13px', color: theme.textMuted }}>
                                {rec.action}
                              </p>
                              <div style={{ display: 'flex', gap: '16px', fontSize: '12px', marginBottom: '12px' }}>
                                <span><strong>Impact:</strong> {rec.impact}</span>
                              </div>
                              <div style={{ position: 'relative' }}>
                                <pre style={{
                                  background: '#000',
                                  padding: '12px',
                                  borderRadius: '6px',
                                  fontSize: '11px',
                                  overflow: 'auto',
                                  color: theme.success,
                                  maxHeight: '200px'
                                }}>{rec.code}</pre>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => copyToClipboard(rec.code, 'Code snippet')}
                                  style={{ position: 'absolute', top: '8px', right: '8px' }}
                                >
                                  📋
                                </Button>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </Card>
                </div>
              )}

              {/* ==================== PROTECT TAB ==================== */}
              {activeTab === 'protect' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <Card>
                    <h3 style={{ margin: '0 0 16px', fontSize: '14px', fontWeight: '600' }}>Select Protection Level</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '12px' }}>
                      {protectionLevels.map(level => (
                        <div
                          key={level.id}
                          onClick={() => handleProtectionChange(level.id)}
                          style={{
                            padding: '16px',
                            background: protectionLevel === level.id ? `${level.color}15` : theme.bgAlt,
                            border: `2px solid ${protectionLevel === level.id ? level.color : theme.border}`,
                            borderRadius: '10px',
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                            textAlign: 'center'
                          }}
                        >
                          <div style={{ fontSize: '24px', marginBottom: '8px' }}>
                            {level.id === 'none' ? '⚪' : level.id === 'minimal' ? '🟡' : level.id === 'standard' ? '🔵' : level.id === 'maximum' ? '🟢' : '🟣'}
                          </div>
                          <div style={{ fontWeight: '700', color: level.color, marginBottom: '4px' }}>{level.name}</div>
                          <div style={{ fontSize: '11px', color: theme.textMuted, marginBottom: '8px' }}>{level.desc}</div>
                          <div style={{ fontSize: '18px', fontWeight: '700', color: theme.success }}>-{level.reduction}%</div>
                          <div style={{ fontSize: '10px', color: theme.textMuted }}>leakage</div>
                        </div>
                      ))}
                    </div>
                  </Card>

                  <Card>
                    <h3 style={{ margin: '0 0 16px', fontSize: '14px', fontWeight: '600' }}>Protection Comparison</h3>
                    <ResponsiveContainer width="100%" height={250}>
                      <ComposedChart data={[
                        { name: 'Risk Score', before: analysis.riskScore, after: analysis.riskScore * (1 - protectionLevels.find(l => l.id === protectionLevel)!.reduction / 100) },
                        { name: 'Leakage ×100', before: analysis.estimatedLeakage * 100, after: analysis.estimatedLeakage * 100 * (1 - protectionLevels.find(l => l.id === protectionLevel)!.reduction / 100) },
                        { name: 'Attack Surface', before: 80, after: 80 * (1 - protectionLevels.find(l => l.id === protectionLevel)!.reduction / 100) }
                      ]}>
                        <CartesianGrid strokeDasharray="3 3" stroke={theme.border} />
                        <XAxis dataKey="name" stroke={theme.textMuted} fontSize={11} />
                        <YAxis stroke={theme.textMuted} fontSize={11} />
                        <Tooltip contentStyle={{ background: theme.card, border: 'none', borderRadius: '8px' }} />
                        <Legend />
                        <Bar dataKey="before" name="Unprotected" fill={theme.danger} radius={[4, 4, 0, 0]} />
                        <Bar dataKey="after" name="Protected" fill={theme.success} radius={[4, 4, 0, 0]} />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </Card>
                </div>
              )}

              {/* ==================== EXPORT TAB ==================== */}
              {activeTab === 'export' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <Card>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <h3 style={{ margin: 0, fontSize: '14px', fontWeight: '600' }}>Protected Qiskit Code</h3>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <Button variant="secondary" size="sm" onClick={() => copyToClipboard(generatedCode)}>
                          📋 Copy
                        </Button>
                        <Button size="sm" active onClick={downloadCode}>
                          ⬇️ Download .py
                        </Button>
                      </div>
                    </div>
                    <pre style={{
                      background: '#000',
                      padding: '16px',
                      borderRadius: '8px',
                      overflow: 'auto',
                      fontSize: '11px',
                      lineHeight: 1.5,
                      color: '#4ade80',
                      maxHeight: '500px',
                      fontFamily: "'JetBrains Mono', 'Fira Code', monospace"
                    }}>
                      {generatedCode}
                    </pre>
                  </Card>
                </div>
              )}

              {/* ==================== ATTACK TAB ==================== */}
              {activeTab === 'attack' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <Card>
                    <h3 style={{ margin: '0 0 16px', fontSize: '14px', fontWeight: '600' }}>Attack Simulation</h3>
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
                      {['correlation', 'timing', 'probe', 'fingerprint', 'replay'].map(attack => (
                        <Button
                          key={attack}
                          variant="secondary"
                          size="sm"
                          active={selectedAttack === attack}
                          onClick={() => setSelectedAttack(attack)}
                          style={{ textTransform: 'capitalize' }}
                        >
                          {attack}
                        </Button>
                      ))}
                    </div>
                    <Button onClick={runAttackSimulation} loading={isSimulatingAttack} disabled={isSimulatingAttack} active>
                      {isSimulatingAttack ? 'Simulating...' : '⚔️ Run Attack Simulation'}
                    </Button>
                  </Card>

                  {attackResult && (
                    <Card glow={attackResult.successProbability > 0.5 ? theme.danger : theme.success}>
                      <h3 style={{ margin: '0 0 16px', fontSize: '14px', fontWeight: '600' }}>{attackResult.name}</h3>
                      <p style={{ margin: '0 0 16px', color: theme.textMuted, fontSize: '13px' }}>{attackResult.description}</p>
                      
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '16px' }}>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: '28px', fontWeight: '800', color: attackResult.successProbability > 0.5 ? theme.danger : theme.success }}>
                            {(attackResult.successProbability * 100).toFixed(1)}%
                          </div>
                          <div style={{ fontSize: '11px', color: theme.textMuted }}>Success Rate</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: '28px', fontWeight: '800', color: theme.warning }}>
                            {attackResult.bitsExtracted.toFixed(2)}
                          </div>
                          <div style={{ fontSize: '11px', color: theme.textMuted }}>Bits Extracted</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: '28px', fontWeight: '800' }}>{attackResult.timeRequired}</div>
                          <div style={{ fontSize: '11px', color: theme.textMuted }}>Time Required</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                          <Badge color={
                            attackResult.riskLevel === 'CRITICAL' ? theme.danger :
                            attackResult.riskLevel === 'HIGH' ? '#ff6644' :
                            attackResult.riskLevel === 'MEDIUM' ? theme.warning : theme.success
                          } size="md">{attackResult.riskLevel}</Badge>
                          <div style={{ fontSize: '11px', color: theme.textMuted, marginTop: '4px' }}>Risk Level</div>
                        </div>
                      </div>
                    </Card>
                  )}

                  <Card>
                    <h3 style={{ margin: '0 0 16px', fontSize: '14px', fontWeight: '600' }}>Attack Comparison</h3>
                    <ResponsiveContainer width="100%" height={250}>
                      <RadarChart data={['correlation', 'timing', 'probe', 'fingerprint', 'replay'].map(type => {
                        const unprotected = engine.simulateAttack(analysis, type, false);
                        const protected_ = engine.simulateAttack(analysis, type, true);
                        return {
                          attack: type,
                          unprotected: (unprotected?.successProbability || 0) * 100,
                          protected: (protected_?.successProbability || 0) * 100
                        };
                      })}>
                        <PolarGrid stroke={theme.border} />
                        <PolarAngleAxis dataKey="attack" stroke={theme.textMuted} fontSize={11} />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} stroke={theme.border} />
                        <Radar name="Unprotected" dataKey="unprotected" stroke={theme.danger} fill={theme.danger} fillOpacity={0.3} />
                        <Radar name="Protected" dataKey="protected" stroke={theme.success} fill={theme.success} fillOpacity={0.3} />
                        <Legend />
                      </RadarChart>
                    </ResponsiveContainer>
                  </Card>
                </div>
              )}

              {/* ==================== COMPARE TAB ==================== */}
              {activeTab === 'compare' && (
                compareCircuits.length === 0 ? (
                  <EmptyState
                    icon="⚖️"
                    title="No Circuits to Compare"
                    description="Analyze circuits and click 'Add to Compare' from the Scan tab."
                  />
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <Card>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <h3 style={{ margin: 0, fontSize: '14px', fontWeight: '600' }}>Circuit Comparison ({compareCircuits.length}/4)</h3>
                        <Button variant="danger" size="sm" onClick={() => setCompareCircuits([])}>
                          Clear All
                        </Button>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${compareCircuits.length}, 1fr)`, gap: '16px' }}>
                        {compareCircuits.map((c) => (
                          <div key={c.id} style={{ textAlign: 'center' }}>
                            <div style={{ fontWeight: '600', marginBottom: '8px' }}>{c.name}</div>
                            <ProgressRing value={c.analysis.riskScore} size={100} />
                            <div style={{ marginTop: '8px', fontSize: '12px', color: theme.textMuted }}>
                              {c.analysis.numQubits}Q / {c.analysis.numGates}G
                            </div>
                          </div>
                        ))}
                      </div>
                    </Card>
                  </div>
                )
              )}

              {/* ==================== HISTORY TAB ==================== */}
              {activeTab === 'history' && (
                scanHistory.length === 0 ? (
                  <EmptyState
                    icon="📜"
                    title="No Scan History"
                    description="Your scan history will appear here after you analyze circuits."
                  />
                ) : (
                  <Card>
                    <h3 style={{ margin: '0 0 16px', fontSize: '14px', fontWeight: '600' }}>Scan History ({scanHistory.length})</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {scanHistory.map(entry => (
                        <div
                          key={entry.id}
                          onClick={() => loadFromHistory(entry)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '12px',
                            background: theme.bgAlt,
                            borderRadius: '8px',
                            cursor: 'pointer',
                            borderLeft: `3px solid ${entry.riskColor}`
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: '600', marginBottom: '4px' }}>{entry.name}</div>
                            <div style={{ fontSize: '11px', color: theme.textMuted }}>
                              {entry.timestamp} • {entry.numQubits}Q / {entry.numGates}G
                            </div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <span style={{ fontSize: '24px', fontWeight: '700', color: entry.riskColor }}>
                              {entry.riskScore.toFixed(0)}
                            </span>
                            <Badge color={entry.riskColor}>{entry.riskLevel}</Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                )
              )}
            </>
          )}
        </section>
      </main>
    </div>
  );
};

export default App;
