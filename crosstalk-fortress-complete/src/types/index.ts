// ============================================================================
// CROSSTALK FORTRESS v7.0 - TYPE DEFINITIONS
// ============================================================================
// This file defines the "shape" of all our data.
// TypeScript uses these to catch errors before the code runs.
// ============================================================================

/**
 * CONCEPT: What is a Gate?
 * In quantum computing, a "gate" is like an instruction.
 * - Single-qubit gates (H, X, Y, Z) work on one qubit
 * - Two-qubit gates (CX, CZ) work on two qubits - THESE ARE THE VULNERABLE ONES
 * - Three-qubit gates (CCX/Toffoli) work on three qubits
 */
export interface GateInfo {
  vulnerability: number;  // 0-1, how much this gate leaks information
  time: number;           // nanoseconds, how long the gate takes
  type: '1Q' | '2Q' | '3Q' | 'M' | 'B' | 'R' | 'D' | 'MQ';  // gate category
  description: string;    // human-readable description
}

/**
 * A parsed gate from the user's circuit
 */
export interface ParsedGate {
  name: string;           // e.g., "cx", "h", "measure"
  qubits: number[];       // which qubits it operates on, e.g., [0, 1]
  vulnerability: number;  // inherited from GateInfo
  time: number;           // inherited from GateInfo
  type: string;           // inherited from GateInfo
  description: string;    // inherited from GateInfo
  line: string;           // original line from input
  index: number;          // position in circuit
}

/**
 * CONCEPT: What is a Backend?
 * A "backend" is a real quantum computer. Each has different properties:
 * - Number of qubits (IBM Brisbane has 127)
 * - Error rates (how often gates fail)
 * - ZZ coupling (the crosstalk we're protecting against!)
 */
export interface BackendInfo {
  name: string;
  qubits: number;
  topology: 'heavy-hex' | 'grid' | 'all-to-all';
  avgT1: number;              // Relaxation time in microseconds
  avgT2: number;              // Dephasing time in microseconds
  avgCxError: number;         // Two-qubit gate error rate
  avgReadoutError: number;    // Measurement error rate
  avgSingleQubitError: number;
  couplingMap: number[][] | 'all-to-all' | 'grid';
  zzCoupling: {               // THIS IS THE CROSSTALK!
    avg: number;              // Average ZZ coupling in Hz
    std: number;              // Standard deviation
  };
  gateTime: {
    sx: number;
    x: number;
    rz: number;
    cx: number;
  };
  processorType: string;
  status: 'online' | 'offline' | 'limited';
}

/**
 * Statistics for a single qubit
 */
export interface QubitStats {
  index: number;
  vulnerability: number;
  normalizedVulnerability: number;  // 0-100 scale
  gateCount: number;
  twoQubitGates: number;
  threeQubitGates: number;
  measurements: number;
  exposureTime: number;             // Total time qubit is "exposed"
  zzExposure: number;               // Accumulated ZZ phase
  coupledTo: number[];              // Other qubits this one interacts with
  gates: string[];                  // List of gates applied to this qubit
}

/**
 * CONCEPT: What is an Attack Surface?
 * The "attack surface" describes different ways an attacker could exploit your circuit.
 * Each attack type has a risk level based on your circuit's properties.
 */
export interface AttackSurfaceItem {
  level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  score: number;        // 0-100
  description: string;
}

export interface AttackSurface {
  correlation: AttackSurfaceItem;   // Exploits ZZ coupling during 2Q gates
  timing: AttackSurfaceItem;        // Infers structure from timing
  probe: AttackSurfaceItem;         // Active probing attacks
  fingerprint: AttackSurfaceItem;   // Circuit identification
}

/**
 * Compliance with security standards
 */
export interface ComplianceItem {
  passed: boolean;
  threshold: number;
  description: string;
}

export interface Compliance {
  'NIST-PQC': ComplianceItem;
  'ISO-27001': ComplianceItem;
  'GDPR': ComplianceItem;
  'HIPAA': ComplianceItem;
  'SOC2': ComplianceItem;
  'PCI-DSS': ComplianceItem;
}

/**
 * A security recommendation
 */
export interface Recommendation {
  id: string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  category: string;
  title: string;
  action: string;
  impact: string;
  effort: string;
  leakageReduction: number;  // Percentage
  code: string;              // Example code
}

/**
 * CONCEPT: Risk Components
 * The risk score is calculated from multiple factors:
 * - Gate vulnerability: How risky are the gates you're using?
 * - Two-qubit ratio: What percentage of gates are 2Q (vulnerable) gates?
 * - Depth penalty: Deeper circuits have more exposure time
 * - ZZ coupling risk: Based on the backend's crosstalk characteristics
 * - Backend error: Hardware-specific error rates
 */
export interface RiskComponents {
  gateVulnerability: number;
  twoQubitRatio: number;
  depthPenalty: number;
  zzCouplingRisk: number;
  backendError: number;
}

/**
 * The complete analysis result
 */
export interface AnalysisResult {
  // Basic info
  numQubits: number;
  numClassical: number;
  numGates: number;
  circuitDepth: number;
  totalTime: number;
  
  // Gate analysis
  twoQubitGates: number;
  threeQubitGates: number;
  measurements: number;
  barriers: number;
  gateTypeCount: Record<string, number>;
  criticalGates: ParsedGate[];
  gates: ParsedGate[];
  gateTimeline: any[];
  
  // Risk assessment
  riskScore: number;              // 0-100
  riskLevel: 'MINIMAL' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  riskColor: string;              // Hex color for UI
  riskEmoji: string;
  riskDescription: string;
  riskComponents: RiskComponents;
  
  // Leakage analysis
  estimatedLeakage: number;       // Bits
  zzPhaseAccumulation: number;    // Radians
  
  // Qubit analysis
  qubitStats: QubitStats[];
  qubitVulnerability: number[];   // Normalized 0-100
  
  // Security analysis
  attackSurface: AttackSurface;
  compliance: Compliance;
  
  // Recommendations
  recommendations: Recommendation[];
  
  // Backend info
  backend: BackendInfo & { id: string };
  
  // Metadata
  metadata: {
    version: string;
    includes: string[];
    name: string;
    description: string;
  };
  analyzedAt: string;
  
  // Error state (optional)
  error?: boolean;
  message?: string;
  suggestions?: string[];
}

/**
 * Attack simulation result
 */
export interface AttackSimulationResult {
  type: string;
  name: string;
  description: string;
  successProbability: number;
  bitsExtracted: number;
  timeRequired: string;
  detectability: string;
  prerequisites: string;
  protectionApplied: boolean;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  mitigations: Recommendation[];
}

/**
 * Scan history entry
 */
export interface ScanHistoryEntry {
  id: number;
  name: string;
  timestamp: string;
  riskScore: number;
  riskLevel: string;
  riskColor: string;
  numQubits: number;
  numGates: number;
  input: string;
  backend: string;
}

/**
 * Protection levels
 */
export type ProtectionLevel = 'none' | 'minimal' | 'standard' | 'maximum' | 'fortress';

export interface ProtectionConfig {
  dd: boolean;          // Dynamical Decoupling
  barriers: boolean;    // Barrier isolation
  randomize: boolean;   // Randomized compiling
  monitor: boolean;     // Anomaly monitoring
  optimize: boolean;    // Circuit optimization
  isolation?: boolean;  // Hardware isolation (fortress only)
}

/**
 * UI State
 */
export interface AppState {
  circuitInput: string;
  activeTab: string;
  analysis: AnalysisResult | null;
  isAnalyzing: boolean;
  protectionLevel: ProtectionLevel;
  backend: string;
  generatedCode: string;
  scanHistory: ScanHistoryEntry[];
  selectedAttack: string;
  attackResult: AttackSimulationResult | null;
  isSimulatingAttack: boolean;
  compareCircuits: any[];
  notification: { message: string; type: string } | null;
  expandedRecs: Set<string>;
}
