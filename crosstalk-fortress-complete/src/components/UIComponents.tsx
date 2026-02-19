// ============================================================================
// CROSSTALK FORTRESS v7.0 - UI COMPONENTS
// ============================================================================
// Reusable components for building the interface
// ============================================================================

import React, { useState, CSSProperties, ReactNode } from 'react';
import { theme, styles } from '../styles/theme';

// ============================================================================
// TYPES
// ============================================================================

interface CardProps {
  children: ReactNode;
  style?: CSSProperties;
  glow?: string;
  onClick?: () => void;
}

interface ButtonProps {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  active?: boolean;
  disabled?: boolean;
  loading?: boolean;
  style?: CSSProperties;
  onClick?: () => void;
}

interface BadgeProps {
  children: ReactNode;
  color?: string;
  size?: 'sm' | 'md';
}

interface TabsProps {
  tabs: Array<{ id: string; label: string; icon?: string; badge?: number | null }>;
  active: string;
  onChange: (id: string) => void;
}

interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
  style?: CSSProperties;
}

interface ProgressRingProps {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
}

interface TooltipProps {
  children: ReactNode;
  content: string;
}

// ============================================================================
// CARD COMPONENT
// ============================================================================
/**
 * Card - A container with a dark background and subtle border
 * 
 * Usage:
 *   <Card>Content here</Card>
 *   <Card glow="#00d4ff">Glowing card</Card>
 */
export const Card: React.FC<CardProps> = ({ children, style, glow, onClick }) => (
  <div
    onClick={onClick}
    style={{
      ...styles.card,
      ...(glow && { boxShadow: `0 0 20px ${glow}30` }),
      ...(onClick && { cursor: 'pointer' }),
      ...style
    }}
  >
    {children}
  </div>
);

// ============================================================================
// BUTTON COMPONENT
// ============================================================================
/**
 * Button - Clickable button with multiple variants
 * 
 * Variants:
 * - primary: Cyan, main actions
 * - secondary: Transparent with border
 * - success: Green
 * - danger: Red
 * - ghost: No background
 * 
 * Usage:
 *   <Button onClick={() => {}}>Click me</Button>
 *   <Button variant="danger" size="lg">Delete</Button>
 */
export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  active, 
  disabled, 
  loading, 
  style, 
  onClick 
}) => {
  const variants = {
    primary: { bg: theme.primary, color: '#000', hoverBg: theme.primaryDark },
    secondary: { bg: 'transparent', color: theme.text, border: theme.border },
    success: { bg: theme.success, color: '#fff' },
    danger: { bg: theme.danger, color: '#fff' },
    ghost: { bg: 'transparent', color: theme.textMuted }
  };
  
  const sizes = {
    sm: { padding: '6px 12px', fontSize: '12px' },
    md: { padding: '10px 20px', fontSize: '14px' },
    lg: { padding: '14px 28px', fontSize: '16px' }
  };
  
  const v = variants[variant];
  const s = sizes[size];
  
  return (
    <button
      disabled={disabled || loading}
      onClick={onClick}
      style={{
        ...styles.button,
        ...s,
        background: active ? v.bg : (variant === 'primary' ? `${v.bg}20` : v.bg),
        color: active ? v.color : (variant === 'primary' ? v.bg : v.color),
        border: `1px solid ${active ? v.bg : ((v as any).border || v.bg)}`,
        opacity: disabled ? 0.5 : 1,
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
        ...style
      }}
    >
      {loading && <span style={{ animation: 'spin 1s linear infinite' }}>⏳</span>}
      {children}
    </button>
  );
};

// ============================================================================
// BADGE COMPONENT
// ============================================================================
/**
 * Badge - Small label for status indicators
 * 
 * Usage:
 *   <Badge color="#ff0000">CRITICAL</Badge>
 */
export const Badge: React.FC<BadgeProps> = ({ children, color = theme.primary, size = 'sm' }) => (
  <span style={{
    ...styles.badge,
    padding: size === 'sm' ? '2px 8px' : '4px 12px',
    fontSize: size === 'sm' ? '11px' : '13px',
    background: `${color}20`,
    color: color
  }}>
    {children}
  </span>
);

// ============================================================================
// TABS COMPONENT
// ============================================================================
/**
 * Tabs - Navigation tabs for switching between views
 * 
 * Usage:
 *   <Tabs 
 *     tabs={[{ id: 'scan', label: 'Scan', icon: '🔍' }]}
 *     active="scan"
 *     onChange={(id) => setActiveTab(id)}
 *   />
 */
export const Tabs: React.FC<TabsProps> = ({ tabs, active, onChange }) => (
  <div style={{
    display: 'flex',
    gap: '2px',
    background: theme.bgAlt,
    padding: '4px',
    borderRadius: '10px',
    overflowX: 'auto'
  }}>
    {tabs.map(tab => (
      <button
        key={tab.id}
        onClick={() => onChange(tab.id)}
        style={{
          padding: '10px 16px',
          background: active === tab.id ? theme.card : 'transparent',
          color: active === tab.id ? theme.text : theme.textMuted,
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          fontWeight: '600',
          fontSize: '13px',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          whiteSpace: 'nowrap',
          transition: 'all 0.15s ease'
        }}
      >
        {tab.icon && <span>{tab.icon}</span>}
        <span>{tab.label}</span>
        {tab.badge && (
          <span style={{
            background: theme.danger,
            color: '#fff',
            padding: '1px 6px',
            borderRadius: '10px',
            fontSize: '10px'
          }}>{tab.badge}</span>
        )}
      </button>
    ))}
  </div>
);

// ============================================================================
// SELECT COMPONENT
// ============================================================================
/**
 * Select - Dropdown selector
 * 
 * Usage:
 *   <Select
 *     value={backend}
 *     onChange={setBackend}
 *     options={[{ value: 'ibm_brisbane', label: 'IBM Brisbane' }]}
 *   />
 */
export const Select: React.FC<SelectProps> = ({ value, onChange, options, style }) => (
  <select
    value={value}
    onChange={(e) => onChange(e.target.value)}
    style={{
      ...styles.input,
      cursor: 'pointer',
      ...style
    }}
  >
    {options.map(opt => (
      <option key={opt.value} value={opt.value}>{opt.label}</option>
    ))}
  </select>
);

// ============================================================================
// PROGRESS RING COMPONENT
// ============================================================================
/**
 * ProgressRing - Circular progress indicator
 * 
 * This uses SVG to draw a circle with a stroke that represents progress.
 * The math:
 * - circumference = 2 * π * radius
 * - offset = (remaining / max) * circumference
 * 
 * Usage:
 *   <ProgressRing value={75} />
 */
export const ProgressRing: React.FC<ProgressRingProps> = ({ 
  value, 
  max = 100, 
  size = 140, 
  strokeWidth = 10, 
  color 
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = ((max - Math.min(value, max)) / max) * circumference;
  
  // Auto-color based on value
  const getColor = () => {
    if (color) return color;
    if (value < 25) return theme.success;
    if (value < 50) return '#88ff00';
    if (value < 75) return theme.warning;
    return theme.danger;
  };
  
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        {/* Background circle */}
        <circle
          cx={size/2} cy={size/2} r={radius}
          fill="none" stroke={theme.border} strokeWidth={strokeWidth}
        />
        {/* Progress circle */}
        <circle
          cx={size/2} cy={size/2} r={radius}
          fill="none" stroke={getColor()} strokeWidth={strokeWidth}
          strokeDasharray={circumference} 
          strokeDashoffset={progress}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.8s ease, stroke 0.3s ease' }}
        />
      </svg>
      {/* Center text */}
      <div style={{
        position: 'absolute', 
        top: '50%', 
        left: '50%',
        transform: 'translate(-50%, -50%)', 
        textAlign: 'center'
      }}>
        <div style={{ fontSize: size/3.5, fontWeight: '800', color: getColor() }}>
          {value.toFixed(0)}
        </div>
        <div style={{ fontSize: '11px', color: theme.textMuted }}>/ {max}</div>
      </div>
    </div>
  );
};

// ============================================================================
// TOOLTIP COMPONENT
// ============================================================================
/**
 * Tooltip - Shows additional info on hover
 * 
 * Usage:
 *   <Tooltip content="This is helpful info">
 *     <span>Hover me</span>
 *   </Tooltip>
 */
export const Tooltip: React.FC<TooltipProps> = ({ children, content }) => {
  const [show, setShow] = useState(false);
  
  return (
    <div 
      style={{ position: 'relative', display: 'inline-block' }}
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      {children}
      {show && (
        <div style={{
          position: 'absolute',
          bottom: '100%',
          left: '50%',
          transform: 'translateX(-50%)',
          padding: '8px 12px',
          background: theme.cardHover,
          border: `1px solid ${theme.border}`,
          borderRadius: '6px',
          fontSize: '12px',
          whiteSpace: 'nowrap',
          zIndex: 1000,
          marginBottom: '8px'
        }}>
          {content}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// LOADING SPINNER
// ============================================================================
export const LoadingSpinner: React.FC<{ size?: number }> = ({ size = 40 }) => (
  <div style={{
    width: size,
    height: size,
    border: `3px solid ${theme.border}`,
    borderTopColor: theme.primary,
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite'
  }} />
);

// ============================================================================
// EMPTY STATE
// ============================================================================
interface EmptyStateProps {
  icon: string;
  title: string;
  description: string;
  action?: ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description, action }) => (
  <div style={{
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '60px 20px',
    textAlign: 'center'
  }}>
    <span style={{ fontSize: '64px', marginBottom: '16px', opacity: 0.5 }}>{icon}</span>
    <h3 style={{ margin: '0 0 8px', color: theme.text }}>{title}</h3>
    <p style={{ margin: '0 0 20px', color: theme.textMuted, maxWidth: '400px' }}>{description}</p>
    {action}
  </div>
);
