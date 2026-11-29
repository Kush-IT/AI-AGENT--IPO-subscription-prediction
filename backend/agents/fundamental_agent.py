"""
Fundamental Analysis Agent Node for Long-Term IPO Investment Evaluation.
Evaluates multi-year fundamental viability, capital efficiency (ROE/ROCE),
balance sheet solvency (D/E), earnings quality (CFO/PAT), valuation margin of safety,
and outputs a composite 100-point fundamental scorecard and long-term verdict.
"""
from typing import Dict, Any, List
from backend.agents.state import IPOState


def _safe_float(val: Any, default: float) -> float:
    if val is None:
        return default
    try:
        return float(val)
    except (ValueError, TypeError):
        return default


def compute_fundamental_analysis(raw_features: Dict[str, Any]) -> Dict[str, Any]:
    """
    Computes a comprehensive 100-point Fundamental Health Score and Long-Term Investment Verdict.
    
    Pillars:
    1. Profitability & Capital Efficiency (25 pts)
    2. Balance Sheet Solvency & Leverage (25 pts)
    3. Growth Track Record & Scale (25 pts)
    4. Valuation & Margin of Safety (25 pts)
    """
    # Extract financial fundamentals with sensible defaults
    rev_cr = _safe_float(raw_features.get("revenue_latest_cr"), 500.0)
    pat_cr = _safe_float(raw_features.get("pat_latest_cr"), 45.0)
    cfo_cr = _safe_float(raw_features.get("operating_cash_flow_cr"), 38.0)
    ebitda_margin = _safe_float(raw_features.get("ebitda_margin_pct"), 14.0)
    rev_cagr = _safe_float(raw_features.get("revenue_cagr_3yr"), 16.0)
    pat_cagr = _safe_float(raw_features.get("pat_cagr_3yr"), 18.0)
    roe = _safe_float(raw_features.get("roe_pct"), 15.0)
    roce = _safe_float(raw_features.get("roce_pct"), 17.0)
    debt_equity = _safe_float(raw_features.get("debt_equity_ratio"), 0.55)
    pe = _safe_float(raw_features.get("pe_ratio"), 26.0)
    ind_pe = _safe_float(raw_features.get("industry_pe"), 32.0)
    pb = _safe_float(raw_features.get("pb_ratio"), 3.5)
    fresh_pct = _safe_float(raw_features.get("fresh_issue_percentage"), 60.0)
    ofs_pct = _safe_float(raw_features.get("ofs_percentage"), 40.0)

    # -------------------------------------------------------------
    # Pillar 1: Profitability & Capital Efficiency (Max: 25 pts)
    # -------------------------------------------------------------
    prof_score = 0.0
    # ROCE (Max: 8)
    if roce >= 20.0:
        prof_score += 8.0
    elif roce >= 15.0:
        prof_score += 6.5
    elif roce >= 10.0:
        prof_score += 4.5
    elif roce > 0.0:
        prof_score += 2.0

    # ROE (Max: 7)
    if roe >= 18.0:
        prof_score += 7.0
    elif roe >= 12.0:
        prof_score += 5.5
    elif roe >= 8.0:
        prof_score += 3.5
    elif roe > 0.0:
        prof_score += 1.5

    # EBITDA Margin (Max: 5)
    if ebitda_margin >= 20.0:
        prof_score += 5.0
    elif ebitda_margin >= 12.0:
        prof_score += 4.0
    elif ebitda_margin >= 6.0:
        prof_score += 2.5
    elif ebitda_margin > 0.0:
        prof_score += 1.0

    # Cash conversion quality: CFO / PAT ratio (Max: 5)
    cfo_pat_ratio = round(cfo_cr / pat_cr, 2) if pat_cr > 0 else 0.0
    if cfo_pat_ratio >= 1.0:
        prof_score += 5.0
    elif cfo_pat_ratio >= 0.7:
        prof_score += 3.8
    elif cfo_pat_ratio >= 0.3:
        prof_score += 2.0
    elif cfo_pat_ratio > 0:
        prof_score += 1.0

    prof_score = round(min(25.0, max(0.0, prof_score)), 1)

    # -------------------------------------------------------------
    # Pillar 2: Solvency & Balance Sheet Health (Max: 25 pts)
    # -------------------------------------------------------------
    solv_score = 0.0
    # Debt-to-Equity (Max: 13)
    if debt_equity <= 0.3:
        solv_score += 13.0  # Virtually debt-free
    elif debt_equity <= 0.7:
        solv_score += 10.5
    elif debt_equity <= 1.2:
        solv_score += 7.0
    elif debt_equity <= 1.8:
        solv_score += 3.5
    else:
        solv_score += 0.5  # Highly leveraged

    # Piotroski F-Score proxy (Max: 12)
    # 9-factor fundamental health heuristic
    f_score = 0
    if pat_cr > 0: f_score += 1           # Positive Net Income
    if cfo_cr > 0: f_score += 1           # Positive Cash Flow
    if roa := (pat_cr / max(1.0, rev_cr)) > 0.05: f_score += 1  # Healthy Return
    if cfo_cr > pat_cr: f_score += 1      # Accrual quality (Cash > PAT)
    if debt_equity < 1.0: f_score += 1    # Low leverage
    if ebitda_margin >= 12.0: f_score += 1 # Healthy margin
    if rev_cagr >= 12.0: f_score += 1     # Topline growth
    if pat_cagr >= 12.0: f_score += 1     # Profit growth
    if roce >= 12.0: f_score += 1         # Capital return

    solv_score += round((f_score / 9.0) * 12.0, 1)
    solv_score = round(min(25.0, max(0.0, solv_score)), 1)

    # -------------------------------------------------------------
    # Pillar 3: Growth Track Record & Scale (Max: 25 pts)
    # -------------------------------------------------------------
    growth_score = 0.0
    # 3-Year Revenue CAGR (Max: 10)
    if rev_cagr >= 25.0:
        growth_score += 10.0
    elif rev_cagr >= 15.0:
        growth_score += 8.0
    elif rev_cagr >= 8.0:
        growth_score += 5.5
    elif rev_cagr > 0.0:
        growth_score += 2.5

    # 3-Year PAT CAGR (Max: 10)
    if pat_cagr >= 25.0:
        growth_score += 10.0
    elif pat_cagr >= 15.0:
        growth_score += 7.5
    elif pat_cagr >= 8.0:
        growth_score += 5.0
    elif pat_cagr > 0.0:
        growth_score += 2.0

    # Business scale: Revenue size (Max: 5)
    if rev_cr >= 1500.0:
        growth_score += 5.0
    elif rev_cr >= 500.0:
        growth_score += 4.0
    elif rev_cr >= 150.0:
        growth_score += 2.5
    else:
        growth_score += 1.5

    growth_score = round(min(25.0, max(0.0, growth_score)), 1)

    # -------------------------------------------------------------
    # Pillar 4: Valuation & Margin of Safety (Max: 25 pts)
    # -------------------------------------------------------------
    val_score = 0.0
    val_discount_pct = round(((ind_pe - pe) / ind_pe) * 100.0, 1) if ind_pe > 0 else 0.0

    # Valuation discount vs Peer P/E (Max: 10)
    if val_discount_pct >= 25.0:
        val_score += 10.0  # Deep discount / strong margin of safety
    elif val_discount_pct >= 10.0:
        val_score += 8.5
    elif val_discount_pct >= -10.0:
        val_score += 6.0  # Fairly valued
    elif val_discount_pct >= -30.0:
        val_score += 3.0  # Moderate premium
    else:
        val_score += 1.0  # Expensive

    # PEG Ratio Proxy (P/E to PAT Growth) (Max: 8)
    peg_proxy = round(pe / max(1.0, pat_cagr), 2)
    if peg_proxy <= 1.0:
        val_score += 8.0   # Highly attractive PEG
    elif peg_proxy <= 1.8:
        val_score += 6.0
    elif peg_proxy <= 2.5:
        val_score += 3.5
    else:
        val_score += 1.0

    # Issue Proceeds Quality: Fresh Issue vs OFS (Max: 7)
    if fresh_pct >= 70.0:
        val_score += 7.0   # Capital reinvested into business
    elif fresh_pct >= 45.0:
        val_score += 5.0
    elif fresh_pct >= 25.0:
        val_score += 3.0
    else:
        val_score += 1.0   # Promoter/PE cashing out heavily

    val_score = round(min(25.0, max(0.0, val_score)), 1)

    # Total Composite Fundamental Score (0 - 100)
    total_score = round(prof_score + solv_score + growth_score + val_score, 1)

    # -------------------------------------------------------------
    # Determine Long-Term Verdict & Strategic Guidance
    # -------------------------------------------------------------
    strengths: List[str] = []
    risks: List[str] = []

    if roce >= 15.0:
        strengths.append(f"High capital efficiency with ROCE of {roce:.1f}%")
    if debt_equity <= 0.5:
        strengths.append(f"Conservative balance sheet leverage (Debt/Equity: {debt_equity:.2f})")
    if rev_cagr >= 15.0 or pat_cagr >= 18.0:
        strengths.append(f"Strong historical expansion (3Y Rev CAGR: {rev_cagr:.1f}%, PAT CAGR: {pat_cagr:.1f}%)")
    if val_discount_pct >= 10.0:
        strengths.append(f"P/E valuation of {pe:.1f}x trades at a {val_discount_pct:.1f}% discount to industry peer median ({ind_pe:.1f}x)")
    if cfo_pat_ratio >= 0.8:
        strengths.append(f"Robust operating cash flow conversion (CFO/PAT: {cfo_pat_ratio:.2f})")
    if fresh_pct >= 60.0:
        strengths.append(f"{fresh_pct:.0f}% of proceeds are fresh capital dedicated to corporate expansion / debt repayment")

    if debt_equity > 1.2:
        risks.append(f"Elevated debt-to-equity ratio of {debt_equity:.2f} poses financial gearing risk")
    if val_discount_pct < -20.0:
        risks.append(f"Demands aggressive valuation premium of {abs(val_discount_pct):.1f}% over listed peers")
    if ofs_pct >= 65.0:
        risks.append(f"Heavy promoter / PE exit: {ofs_pct:.0f}% of total issue size consists of Offer for Sale")
    if cfo_pat_ratio < 0.4:
        risks.append(f"Weak cash conversion (CFO/PAT ratio {cfo_pat_ratio:.2f}); earnings not fully backed by operating cash")
    if ebitda_margin < 8.0:
        risks.append(f"Subdued operating EBITDA margin of {ebitda_margin:.1f}%")

    if not strengths:
        strengths.append("Established market presence and institutional backing")
    if not risks:
        risks.append("Subject to broader economic and sector cyclicality")

    # Long-term verdict categorization
    if total_score >= 75.0:
        verdict = "STRONG_LONG_TERM_BUY"
        verdict_label = "Strong Long-Term Buy"
        summary = "Outstanding business fundamentals, high return on capital, and conservative leverage support compounding over a 1-3+ year holding horizon."
    elif total_score >= 60.0:
        verdict = "MODERATE_LONG_TERM_HOLD"
        verdict_label = "Moderate Long-Term Hold / Accumulate"
        summary = "Solid core operating performance with moderate valuation stretch. Suitable for long-term holding or progressive accumulation on post-listing consolidation."
    elif total_score >= 45.0:
        verdict = "SUBSCRIBE_FOR_LISTING_GAINS_ONLY"
        verdict_label = "Subscribe for Listing Gains Only"
        summary = "Strong short-term demand and listing premium momentum, but moderate long-term fundamentals suggest partial or full profit booking on listing day."
    else:
        verdict = "AVOID_FOR_LONG_TERM"
        verdict_label = "Avoid for Long-Term"
        summary = "Underlying balance sheet leverage, rich valuation, or weak cash generation indicate unfavorable risk-reward for long-term equity holding."

    # Moat assessment heuristic
    if roce >= 18.0 and ebitda_margin >= 18.0:
        moat = "STRONG_ECONOMIC_MOAT"
    elif roce >= 13.0 and ebitda_margin >= 10.0:
        moat = "MODERATE_COMPETITIVE_ADVANTAGE"
    else:
        moat = "COMMODITIZED_OR_HIGH_COMPETITION"

    # Proceeds utilization quality
    if fresh_pct >= 65.0:
        proceeds_quality = "GROWTH_ORIENTED (High Fresh Issue for expansion/debt reduction)"
    elif fresh_pct >= 35.0:
        proceeds_quality = "BALANCED (Mixed corporate growth and shareholder liquidity)"
    else:
        proceeds_quality = "SHAREHOLDER_EXIT_DOMINATED (Majority Offer for Sale by selling shareholders)"

    return {
        "scorecard": {
            "profitability_score": prof_score,
            "solvency_score": solv_score,
            "growth_score": growth_score,
            "valuation_score": val_score,
            "total_fundamental_score": total_score,
            "piotroski_f_score": f_score,
            "max_score": 100,
        },
        "verdict": {
            "verdict": verdict,
            "verdict_label": verdict_label,
            "investment_horizon": "1-3+ Years",
            "short_term_vs_long_term_summary": summary,
            "strengths": strengths[:3],
            "risks": risks[:3],
        },
        "key_metrics": {
            "revenue_cagr_3yr": rev_cagr,
            "pat_cagr_3yr": pat_cagr,
            "ebitda_margin_pct": ebitda_margin,
            "roe_pct": roe,
            "roce_pct": roce,
            "debt_equity_ratio": debt_equity,
            "cfo_pat_ratio": cfo_pat_ratio,
            "pe_ratio": pe,
            "industry_pe": ind_pe,
            "valuation_discount_pct": val_discount_pct,
            "fresh_issue_percentage": fresh_pct,
            "ofs_percentage": ofs_pct,
        },
        "moat_assessment": moat,
        "proceeds_utilization_quality": proceeds_quality,
    }


def fundamental_analysis_node(state: IPOState) -> Dict[str, Any]:
    """
    LangGraph Agent Node: Computes long-term fundamental scorecard and investment verdict.
    """
    if state.get("status") in ["VALIDATION_FAILED", "PREDICTION_FAILED"]:
        return state

    features = state.get("features", {})
    val_data = state.get("validated_data", {})
    raw_input = state.get("ipo_input", {})

    # Combine features and inputs
    merged_data = {**raw_input, **val_data, **features}
    fundamental_res = compute_fundamental_analysis(merged_data)

    return {
        "fundamental_analysis": fundamental_res
    }
