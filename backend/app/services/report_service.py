"""PDF report generation for startup validations."""
import io
from datetime import datetime
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
)
from reportlab.lib.enums import TA_CENTER, TA_LEFT

from app.models.startup import Validation

# ── Colour palette ────────────────────────────────────────────────────────────
PRIMARY = colors.HexColor("#6366F1")
DARK = colors.HexColor("#0F0F23")
ACCENT = colors.HexColor("#10B981")
WARN = colors.HexColor("#F59E0B")
DANGER = colors.HexColor("#EF4444")
LIGHT_GREY = colors.HexColor("#F1F5F9")
MID_GREY = colors.HexColor("#64748B")


def _score_color(score: float) -> colors.Color:
    if score >= 70:
        return ACCENT
    if score >= 50:
        return WARN
    return DANGER


def generate_pdf_report(validation: Validation) -> bytes:
    buf = io.BytesIO()
    doc = SimpleDocTemplate(
        buf, pagesize=A4,
        leftMargin=2 * cm, rightMargin=2 * cm,
        topMargin=2 * cm, bottomMargin=2 * cm,
    )

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "Title", fontSize=22, textColor=PRIMARY, spaceAfter=6,
        fontName="Helvetica-Bold", alignment=TA_CENTER,
    )
    h1 = ParagraphStyle(
        "H1", fontSize=14, textColor=DARK, spaceBefore=14, spaceAfter=4,
        fontName="Helvetica-Bold",
    )
    h2 = ParagraphStyle(
        "H2", fontSize=11, textColor=PRIMARY, spaceBefore=10, spaceAfter=3,
        fontName="Helvetica-Bold",
    )
    body = ParagraphStyle(
        "Body", fontSize=9, textColor=DARK, spaceAfter=4, leading=14,
    )
    small = ParagraphStyle(
        "Small", fontSize=8, textColor=MID_GREY, spaceAfter=2,
    )

    analysis = validation.get_analysis()
    elements = []

    # ── Cover ─────────────────────────────────────────────────────────────────
    elements.append(Spacer(1, 1 * cm))
    elements.append(Paragraph("🚀 Startup Validator AI", title_style))
    elements.append(Paragraph("Comprehensive Startup Analysis Report", styles["Normal"]))
    elements.append(Spacer(1, 0.4 * cm))
    elements.append(HRFlowable(color=PRIMARY, thickness=2))
    elements.append(Spacer(1, 0.4 * cm))

    # Startup details table
    details_data = [
        ["Startup Name", validation.startup_name],
        ["Industry", validation.industry],
        ["Business Model", validation.business_model],
        ["Stage", validation.stage],
        ["Location", validation.location],
        ["Report Date", datetime.utcnow().strftime("%d %B %Y")],
        ["Verdict", validation.verdict or "Pending"],
    ]
    details_table = Table(details_data, colWidths=[5 * cm, 12 * cm])
    details_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (0, -1), LIGHT_GREY),
        ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.lightgrey),
        ("PADDING", (0, 0), (-1, -1), 6),
    ]))
    elements.append(details_table)
    elements.append(Spacer(1, 0.5 * cm))

    # ── Scores ────────────────────────────────────────────────────────────────
    elements.append(Paragraph("Score Summary", h1))
    score_data = [
        ["Metric", "Score", "Rating"],
        ["Overall Score", f"{validation.overall_score:.0f}/100", _rating(validation.overall_score)],
        ["Investment Score", f"{validation.investment_score:.0f}/100", _rating(validation.investment_score)],
        ["Market Score", f"{validation.market_score:.0f}/100", _rating(validation.market_score)],
        ["Competition Score", f"{validation.competition_score:.0f}/100", _rating(validation.competition_score)],
        ["Product Score", f"{validation.product_score:.0f}/100", _rating(validation.product_score)],
        ["Finance Score", f"{validation.finance_score:.0f}/100", _rating(validation.finance_score)],
        ["Risk Score", f"{validation.risk_score:.0f}/100", _rating(validation.risk_score)],
    ]
    score_table = Table(score_data, colWidths=[7 * cm, 4 * cm, 6 * cm])
    score_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), PRIMARY),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("BACKGROUND", (0, 1), (-1, 1), LIGHT_GREY),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.lightgrey),
        ("PADDING", (0, 0), (-1, -1), 6),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, LIGHT_GREY]),
    ]))
    elements.append(score_table)
    elements.append(Spacer(1, 0.4 * cm))

    # ── Executive Summary ─────────────────────────────────────────────────────
    if analysis.get("executive_summary"):
        elements.append(Paragraph("Executive Summary", h1))
        elements.append(Paragraph(analysis["executive_summary"], body))

    # ── SWOT ──────────────────────────────────────────────────────────────────
    swot = analysis.get("swot", {})
    if swot:
        elements.append(Paragraph("SWOT Analysis", h1))
        swot_data = [
            [Paragraph("💪 Strengths", h2), Paragraph("⚠️ Weaknesses", h2)],
            [
                _bullet_para(swot.get("strengths", []), body),
                _bullet_para(swot.get("weaknesses", []), body),
            ],
            [Paragraph("🌟 Opportunities", h2), Paragraph("⚡ Threats", h2)],
            [
                _bullet_para(swot.get("opportunities", []), body),
                _bullet_para(swot.get("threats", []), body),
            ],
        ]
        swot_table = Table(swot_data, colWidths=[8.5 * cm, 8.5 * cm])
        swot_table.setStyle(TableStyle([
            ("GRID", (0, 0), (-1, -1), 0.5, colors.lightgrey),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("PADDING", (0, 0), (-1, -1), 8),
            ("BACKGROUND", (0, 0), (0, 0), colors.HexColor("#EEF2FF")),
            ("BACKGROUND", (1, 0), (1, 0), colors.HexColor("#FEF3C7")),
            ("BACKGROUND", (0, 2), (0, 2), colors.HexColor("#ECFDF5")),
            ("BACKGROUND", (1, 2), (1, 2), colors.HexColor("#FEF2F2")),
        ]))
        elements.append(swot_table)
        elements.append(Spacer(1, 0.4 * cm))

    # ── Market Analysis ───────────────────────────────────────────────────────
    market = analysis.get("market_analysis", {})
    if market:
        elements.append(Paragraph("Market Analysis", h1))
        market_data = [
            ["Metric", "Value"],
            ["Total Addressable Market (TAM)", market.get("tam", "—")],
            ["Serviceable Addressable Market (SAM)", market.get("sam", "—")],
            ["Serviceable Obtainable Market (SOM)", market.get("som", "—")],
        ]
        mt = Table(market_data, colWidths=[8 * cm, 9 * cm])
        mt.setStyle(_standard_table_style())
        elements.append(mt)
        if market.get("trends"):
            elements.append(Paragraph("Key Market Trends:", h2))
            elements.append(_bullet_para(market["trends"], body))

    # ── Legal & Government Support ────────────────────────────────────────────
    legal = analysis.get("legal_formalities", {})
    gov = analysis.get("government_support", {})
    if legal or gov:
        elements.append(Paragraph("Legal Formalities & Government Support", h1))
        if legal.get("recommended_entity"):
            elements.append(Paragraph(f"Recommended Entity: {legal['recommended_entity']}", body))
        if legal.get("key_registrations"):
            elements.append(Paragraph("Key Registrations:", h2))
            elements.append(_bullet_para(legal["key_registrations"], body))
        if gov.get("central_schemes"):
            elements.append(Paragraph("Central Government Schemes:", h2))
            for s in gov["central_schemes"][:5]:
                elements.append(Paragraph(
                    f"• <b>{s.get('name')}</b>: {s.get('benefit')} — {s.get('eligibility')}", body
                ))

    # ── Final Recommendation ──────────────────────────────────────────────────
    if analysis.get("final_recommendation"):
        elements.append(Paragraph("Final Recommendation", h1))
        elements.append(Paragraph(analysis["final_recommendation"], body))

    elements.append(Spacer(1, 0.5 * cm))
    elements.append(HRFlowable(color=PRIMARY, thickness=1))
    elements.append(Paragraph(
        f"Generated by Startup Validator AI — {datetime.utcnow().strftime('%d %B %Y %H:%M')} UTC",
        small,
    ))

    doc.build(elements)
    return buf.getvalue()


def _rating(score: float) -> str:
    if score is None:
        return "—"
    if score >= 80:
        return "Excellent"
    if score >= 65:
        return "Good"
    if score >= 50:
        return "Average"
    if score >= 35:
        return "Weak"
    return "Poor"


def _bullet_para(items: list, style):
    from reportlab.platypus import Paragraph as P
    text = "<br/>".join(f"• {i}" for i in items) if items else "—"
    return P(text, style)


def _standard_table_style():
    return TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), PRIMARY),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.lightgrey),
        ("PADDING", (0, 0), (-1, -1), 6),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, LIGHT_GREY]),
    ])
