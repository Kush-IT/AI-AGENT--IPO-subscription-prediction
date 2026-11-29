import React from 'react';
import { 
  ShieldCheck, 
  TrendingUp, 
  Award, 
  AlertTriangle, 
  CheckCircle2, 
  Compass, 
  Clock, 
  PieChart, 
  Scale 
} from 'lucide-react';
import { FundamentalAnalysisData } from '../api/types';

interface FundamentalAnalysisCardProps {
  data?: FundamentalAnalysisData | null;
  compact?: boolean;
}

export const FundamentalAnalysisCard: React.FC<FundamentalAnalysisCardProps> = ({ 
  data,
  compact = false 
}) => {
  if (!data || !data.scorecard) {
    return null;
  }

  const { scorecard, verdict, key_metrics, moat_assessment, proceeds_utilization_quality } = data;
  const score = scorecard.total_fundamental_score;
  const fScore = scorecard.piotroski_f_score;

  // Verdict theme mapping
  const getVerdictStyle = (v: string) => {
    switch (v) {
      case 'STRONG_LONG_TERM_BUY':
        return {
          bg: '#ecfdf5',
          border: '#a7f3d0',
          color: '#065f46',
          badgeClass: 'badge-high',
          iconColor: '#059669',
        };
      case 'MODERATE_LONG_TERM_HOLD':
        return {
          bg: '#eff6ff',
          border: '#bfdbfe',
          color: '#1e40af',
          badgeClass: 'badge-high',
          iconColor: '#2563eb',
        };
      case 'SUBSCRIBE_FOR_LISTING_GAINS_ONLY':
        return {
          bg: '#fffbeb',
          border: '#fde68a',
          color: '#92400e',
          badgeClass: 'badge-medium',
          iconColor: '#d97706',
        };
      case 'AVOID_FOR_LONG_TERM':
      default:
        return {
          bg: '#fef2f2',
          border: '#fecaca',
          color: '#991b1b',
          badgeClass: 'badge-low',
          iconColor: '#dc2626',
        };
    }
  };

  const style = getVerdictStyle(verdict.verdict);

  const getPillarColor = (val: number, max: number = 25) => {
    const ratio = val / max;
    if (ratio >= 0.75) return 'var(--accent-positive, #10b981)';
    if (ratio >= 0.5) return 'var(--accent-primary, #3b82f6)';
    if (ratio >= 0.35) return 'var(--accent-warning, #f59e0b)';
    return 'var(--accent-negative, #ef4444)';
  };

  return (
    <div className="card" style={{ marginBottom: '1.25rem' }}>
      {/* Header */}
      <div className="card-header" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
        <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Compass size={20} color="var(--accent-primary, #3b82f6)" />
          <span>Fundamental Analysis for Long-Term Holding</span>
        </h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span 
            style={{ 
              fontSize: '0.82rem', 
              fontWeight: 700, 
              padding: '0.2rem 0.6rem', 
              borderRadius: '6px',
              backgroundColor: score >= 75 ? '#dcfce7' : score >= 55 ? '#e0f2fe' : score >= 40 ? '#fef3c7' : '#fee2e2',
              color: score >= 75 ? '#166534' : score >= 55 ? '#075985' : score >= 40 ? '#92400e' : '#991b1b',
              border: '1px solid rgba(0,0,0,0.06)'
            }}
          >
            Score: {score} / 100
          </span>
          <span className={`badge ${style.badgeClass}`} style={{ fontSize: '0.8rem', padding: '0.25rem 0.6rem' }}>
            {verdict.verdict_label}
          </span>
        </div>
      </div>

      {/* Dual Horizon Strategy Box */}
      <div 
        style={{ 
          backgroundColor: style.bg, 
          border: `1px solid ${style.border}`, 
          borderRadius: '8px', 
          padding: '0.9rem 1.1rem', 
          marginBottom: '1.2rem' 
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
          <Clock size={16} color={style.iconColor} />
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: style.color }}>
            Dual-Horizon Perspective (Listing Day vs 1–3+ Year Holding)
          </span>
          <span 
            style={{ 
              marginLeft: 'auto', 
              fontSize: '0.72rem', 
              padding: '0.15rem 0.5rem', 
              borderRadius: '4px', 
              backgroundColor: '#ffffff', 
              color: style.color,
              fontWeight: 600,
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
            }}
          >
            Horizon: {verdict.investment_horizon || '1-3+ Years'}
          </span>
        </div>
        <p style={{ margin: 0, fontSize: '0.82rem', color: style.color, lineHeight: 1.5 }}>
          {verdict.short_term_vs_long_term_summary}
        </p>
      </div>

      {/* 4 Fundamental Pillars Breakdown */}
      <div style={{ marginBottom: '1.2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
          <span style={{ fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-secondary, #64748b)' }}>
            4-Pillar Fundamental Scorecard (100-Point Model)
          </span>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary, #64748b)' }}>
            Piotroski F-Score Proxy: <strong>{fScore} / 9</strong>
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.75rem' }}>
          {/* Pillar 1 */}
          <div style={{ padding: '0.75rem', backgroundColor: 'var(--bg-secondary, #f8fafc)', borderRadius: '8px', border: '1px solid var(--border-color, #e2e8f0)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '0.3rem' }}>
              <span style={{ fontWeight: 600, color: 'var(--text-primary, #1e293b)' }}>Profitability & Returns</span>
              <strong style={{ color: getPillarColor(scorecard.profitability_score) }}>{scorecard.profitability_score} / 25</strong>
            </div>
            <div style={{ height: '6px', backgroundColor: '#e2e8f0', borderRadius: '3px', overflow: 'hidden' }}>
              <div style={{ width: `${(scorecard.profitability_score / 25) * 100}%`, height: '100%', backgroundColor: getPillarColor(scorecard.profitability_score), transition: 'width 0.4s' }} />
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary, #64748b)', marginTop: '0.35rem' }}>
              ROCE: {key_metrics?.roce_pct?.toFixed(1) ?? 'N/A'}% | ROE: {key_metrics?.roe_pct?.toFixed(1) ?? 'N/A'}%
            </div>
          </div>

          {/* Pillar 2 */}
          <div style={{ padding: '0.75rem', backgroundColor: 'var(--bg-secondary, #f8fafc)', borderRadius: '8px', border: '1px solid var(--border-color, #e2e8f0)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '0.3rem' }}>
              <span style={{ fontWeight: 600, color: 'var(--text-primary, #1e293b)' }}>Solvency & Balance Sheet</span>
              <strong style={{ color: getPillarColor(scorecard.solvency_score) }}>{scorecard.solvency_score} / 25</strong>
            </div>
            <div style={{ height: '6px', backgroundColor: '#e2e8f0', borderRadius: '3px', overflow: 'hidden' }}>
              <div style={{ width: `${(scorecard.solvency_score / 25) * 100}%`, height: '100%', backgroundColor: getPillarColor(scorecard.solvency_score), transition: 'width 0.4s' }} />
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary, #64748b)', marginTop: '0.35rem' }}>
              D/E: {key_metrics?.debt_equity_ratio?.toFixed(2) ?? 'N/A'} | F-Score: {fScore}/9
            </div>
          </div>

          {/* Pillar 3 */}
          <div style={{ padding: '0.75rem', backgroundColor: 'var(--bg-secondary, #f8fafc)', borderRadius: '8px', border: '1px solid var(--border-color, #e2e8f0)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '0.3rem' }}>
              <span style={{ fontWeight: 600, color: 'var(--text-primary, #1e293b)' }}>Growth & Scale</span>
              <strong style={{ color: getPillarColor(scorecard.growth_score) }}>{scorecard.growth_score} / 25</strong>
            </div>
            <div style={{ height: '6px', backgroundColor: '#e2e8f0', borderRadius: '3px', overflow: 'hidden' }}>
              <div style={{ width: `${(scorecard.growth_score / 25) * 100}%`, height: '100%', backgroundColor: getPillarColor(scorecard.growth_score), transition: 'width 0.4s' }} />
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary, #64748b)', marginTop: '0.35rem' }}>
              3Y Rev CAGR: {key_metrics?.revenue_cagr_3yr?.toFixed(1) ?? 'N/A'}% | PAT: {key_metrics?.pat_cagr_3yr?.toFixed(1) ?? 'N/A'}%
            </div>
          </div>

          {/* Pillar 4 */}
          <div style={{ padding: '0.75rem', backgroundColor: 'var(--bg-secondary, #f8fafc)', borderRadius: '8px', border: '1px solid var(--border-color, #e2e8f0)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '0.3rem' }}>
              <span style={{ fontWeight: 600, color: 'var(--text-primary, #1e293b)' }}>Valuation & Margin</span>
              <strong style={{ color: getPillarColor(scorecard.valuation_score) }}>{scorecard.valuation_score} / 25</strong>
            </div>
            <div style={{ height: '6px', backgroundColor: '#e2e8f0', borderRadius: '3px', overflow: 'hidden' }}>
              <div style={{ width: `${(scorecard.valuation_score / 25) * 100}%`, height: '100%', backgroundColor: getPillarColor(scorecard.valuation_score), transition: 'width 0.4s' }} />
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary, #64748b)', marginTop: '0.35rem' }}>
              P/E: {key_metrics?.pe_ratio?.toFixed(1) ?? 'N/A'}x | Ind: {key_metrics?.industry_pe?.toFixed(1) ?? 'N/A'}x
            </div>
          </div>
        </div>
      </div>

      {/* Strengths & Risks Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0.9rem', marginBottom: compact ? '0' : '1.2rem' }}>
        {/* Strengths */}
        <div style={{ padding: '0.85rem', backgroundColor: '#f0fdf4', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.5rem' }}>
            <CheckCircle2 size={16} color="#16a34a" />
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#166534' }}>
              Key Long-Term Strengths
            </span>
          </div>
          {verdict.strengths && verdict.strengths.length > 0 ? (
            <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.78rem', color: '#14532d', lineHeight: 1.5 }}>
              {verdict.strengths.map((str, idx) => (
                <li key={idx} style={{ marginBottom: '0.25rem' }}>{str}</li>
              ))}
            </ul>
          ) : (
            <div style={{ fontSize: '0.78rem', color: '#166534' }}>Stable fundamental base observed.</div>
          )}
        </div>

        {/* Risks & Headwinds */}
        <div style={{ padding: '0.85rem', backgroundColor: '#fff7ed', borderRadius: '8px', border: '1px solid #fed7aa' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.5rem' }}>
            <AlertTriangle size={16} color="#ea580c" />
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#9a3412' }}>
              Long-Term Headwinds & Risks
            </span>
          </div>
          {verdict.risks && verdict.risks.length > 0 ? (
            <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.78rem', color: '#7c2d12', lineHeight: 1.5 }}>
              {verdict.risks.map((r, idx) => (
                <li key={idx} style={{ marginBottom: '0.25rem' }}>{r}</li>
              ))}
            </ul>
          ) : (
            <div style={{ fontSize: '0.78rem', color: '#9a3412' }}>No critical long-term risks detected.</div>
          )}
        </div>
      </div>

      {/* Qualitative Moat and Capital Allocation (if not compact) */}
      {!compact && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.75rem', marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color, #e2e8f0)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem' }}>
            <Award size={16} color="var(--accent-primary, #3b82f6)" />
            <span style={{ color: 'var(--text-secondary, #64748b)' }}>Moat Advantage:</span>
            <strong style={{ color: 'var(--text-primary, #1e293b)' }}>
              {moat_assessment?.replace(/_/g, ' ') || 'MODERATE ADVANTAGE'}
            </strong>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem' }}>
            <Scale size={16} color="var(--accent-primary, #3b82f6)" />
            <span style={{ color: 'var(--text-secondary, #64748b)' }}>Proceeds Use:</span>
            <strong style={{ color: 'var(--text-primary, #1e293b)' }}>
              {proceeds_utilization_quality?.split('(')[0]?.trim() || 'GROWTH ORIENTED'}
            </strong>
          </div>
        </div>
      )}
    </div>
  );
};
