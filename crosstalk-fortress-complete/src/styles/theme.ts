// ============================================================================
// CROSSTALK FORTRESS v7.0 - THEME & STYLES
// ============================================================================
// Centralized styling for consistent look and feel
// ============================================================================

/**
 * COLOR THEME
 * Using a dark, professional theme with neon accents.
 * The colors are chosen for:
 * - Readability on dark backgrounds
 * - Visual hierarchy (danger = red, success = green)
 * - Professional appearance for enterprise users
 */
export const theme = {
  // Background colors
  bg: '#0a0a12',           // Main background - very dark blue
  bgAlt: '#0f0f1a',        // Alternate background - slightly lighter
  card: '#141420',         // Card background
  cardHover: '#1a1a2e',    // Card hover state
  
  // Border colors
  border: '#252540',       // Primary border
  borderLight: '#353560',  // Lighter border for emphasis
  
  // Brand colors
  primary: '#00d4ff',      // Cyan - primary actions
  primaryDark: '#0099bb',  // Darker cyan for hover
  secondary: '#8b5cf6',    // Purple - secondary elements
  
  // Status colors
  success: '#10b981',      // Green - good/safe
  warning: '#f59e0b',      // Orange - caution
  danger: '#ef4444',       // Red - danger/critical
  info: '#3b82f6',         // Blue - informational
  
  // Text colors
  text: '#f8fafc',         // Primary text - almost white
  textMuted: '#94a3b8',    // Muted text - gray
  textDim: '#64748b'       // Dim text - darker gray
};

/**
 * CSS STYLES AS OBJECTS
 * These can be used with React's style prop
 */
export const styles = {
  // Card component base style
  card: {
    background: theme.card,
    borderRadius: '12px',
    border: `1px solid ${theme.border}`,
    padding: '20px',
    transition: 'all 0.2s ease'
  },
  
  // Button base style
  button: {
    padding: '10px 20px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
    transition: 'all 0.15s ease',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px'
  },
  
  // Input/textarea base style
  input: {
    background: theme.bgAlt,
    border: `1px solid ${theme.border}`,
    borderRadius: '8px',
    padding: '12px',
    color: theme.text,
    fontSize: '14px',
    outline: 'none'
  },
  
  // Badge base style
  badge: {
    padding: '2px 8px',
    borderRadius: '4px',
    fontSize: '11px',
    fontWeight: '700',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.5px'
  }
};

/**
 * CSS KEYFRAME ANIMATIONS
 * These need to be added to a <style> tag
 */
export const animations = `
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(-10px); }
    to { opacity: 1; transform: translateY(0); }
  }
  
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
  }
  
  @keyframes slideIn {
    from { transform: translateX(-100%); }
    to { transform: translateX(0); }
  }
`;

/**
 * RISK LEVEL COLORS
 * Maps risk levels to their corresponding colors
 */
export const riskColors: Record<string, string> = {
  MINIMAL: '#00ff88',
  LOW: '#88ff00',
  MEDIUM: '#ffaa00',
  HIGH: '#ff6644',
  CRITICAL: '#ff2244'
};

/**
 * PROTECTION LEVEL COLORS
 */
export const protectionColors: Record<string, string> = {
  none: theme.textDim,
  minimal: theme.warning,
  standard: theme.primary,
  maximum: theme.success,
  fortress: theme.secondary
};
