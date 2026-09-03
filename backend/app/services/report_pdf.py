import os
from io import BytesIO
from reportlab.lib import styles
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, Image, Flowable
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_RIGHT, TA_CENTER, TA_LEFT
from reportlab.graphics.shapes import Drawing, Line
from sqlalchemy import table

from app.services.invoice_pdf import (
    BLUE, GREEN, DARK_TEXT, BORDER_GREY,
    BLUE_HEX, GREEN_HEX, DARK_TEXT_HEX,
    LOGO_PATH, ICON_FONT_NAME, ICON_GLYPHS, CURSIVE_FONT_NAME,
    RoundedBox, IconBadge, _icon_span,
)

RED_HEX = "#c0392b"
RED = colors.HexColor(RED_HEX)
LIGHT_GREEN_BG = colors.HexColor("#e8f5ea")
LIGHT_GREY_BG = colors.HexColor("#f2f4f7")
LIGHT_BLUE_BG = colors.HexColor("#e8f0fb")
LIGHT_RED_BG = colors.HexColor("#fdeaea")
AMBER_BG = colors.HexColor("#fdf3e0")
AMBER_TEXT = colors.HexColor("#a5690a")

PAGE_W = 180 * mm
SAFE_W = PAGE_W - 2 * mm


class IconCircleLight(Flowable):
    """A light-colored circle with a colored (not white) icon glyph - used in the summary row."""

    def __init__(self, icon_key, diameter=9 * mm, bg_color=LIGHT_GREEN_BG, icon_color=GREEN):
        Flowable.__init__(self)
        self.icon_key = icon_key
        self.diameter = diameter
        self.bg_color = bg_color
        self.icon_color = icon_color
        self.width = diameter
        self.height = diameter

    def wrap(self, availWidth, availHeight):
        return self.width, self.height

    def draw(self):
        c = self.canv
        c.saveState()
        c.setFillColor(self.bg_color)
        c.circle(self.diameter / 2, self.diameter / 2, self.diameter / 2, stroke=0, fill=1)
        if ICON_FONT_NAME:
            c.setFillColor(self.icon_color)
            c.setFont(ICON_FONT_NAME, self.diameter * 0.40)
            glyph = ICON_GLYPHS.get(self.icon_key, "")
            c.drawCentredString(self.diameter / 2, self.diameter * 0.30, glyph)
        c.restoreState()


def _dashed_line(width, color=colors.HexColor("#cccccc")):
    d = Drawing(width, 3)
    d.add(Line(0, 1, width, 1, strokeColor=color, strokeWidth=0.8, strokeDashArray=[2, 2]))
    return d


def _status_pill(text, styles):
    bg, fg = {
        "unpaid": (colors.HexColor("#fdeaea"), RED),
        "partially_paid": (AMBER_BG, AMBER_TEXT),
        "paid": (LIGHT_GREEN_BG, GREEN),
        "overdue": (colors.HexColor("#fdeaea"), RED),
    }.get(text, (LIGHT_GREY_BG, DARK_TEXT))

    label = text.replace("_", " ").title()
    style = ParagraphStyle("Pill", parent=styles["Normal"], fontSize=8, alignment=TA_CENTER,
                            textColor=fg, fontName="Helvetica-Bold")
    t = Table([[Paragraph(label, style)]], colWidths=[26 * mm])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), bg),
        ("TOPPADDING", (0, 0), (-1, -1), 3),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
    ]))
    return RoundedBox(t, radius=3 * mm, border_color=bg, border_width=0, fill_color=bg)


def _header(elements, styles, title, subtitle, org):
    title_style = ParagraphStyle("Title", parent=styles["Heading1"], fontSize=26, textColor=BLUE,
                              fontName="Helvetica-Bold", leading=30, alignment=TA_CENTER)
    subtitle_style = ParagraphStyle("Subtitle", parent=styles["Normal"], fontSize=10, textColor=DARK_TEXT,
                                 alignment=TA_CENTER)
    org_name_style = ParagraphStyle("OrgName", parent=styles["Normal"], fontSize=12, alignment=TA_RIGHT,
                                     textColor=BLUE, fontName="Helvetica-Bold")
    org_line_style = ParagraphStyle("OrgLine", parent=styles["Normal"], fontSize=9, alignment=TA_RIGHT,
                                     textColor=DARK_TEXT, leading=13)

    if os.path.exists(LOGO_PATH):
        logo = Image(LOGO_PATH, width=34 * mm, height=24 * mm)
    else:
        logo = Paragraph("", styles["Normal"])

    title_block = [Paragraph(title, title_style), Spacer(1, 1 * mm), Paragraph(subtitle, subtitle_style)]

    org_block = [Paragraph(org.name.upper(), org_name_style), Spacer(1, 1.5 * mm)]
    if org.address:
        markup = _icon_span("location", 9, BLUE_HEX) + f'<font size="9" color="{DARK_TEXT_HEX}">{org.address}</font>'
        org_block.append(Paragraph(markup, ParagraphStyle("L", parent=org_line_style)))
    if org.phone:
        markup = _icon_span("phone", 9, BLUE_HEX) + f'<font size="9" color="{DARK_TEXT_HEX}">{org.phone}</font>'
        org_block.append(Paragraph(markup, ParagraphStyle("L", parent=org_line_style)))
    if org.email:
        markup = _icon_span("email", 9, BLUE_HEX) + f'<font size="9" color="{DARK_TEXT_HEX}">{org.email}</font>'
        org_block.append(Paragraph(markup, ParagraphStyle("L", parent=org_line_style)))

    header_table = Table(
        [[logo, title_block, org_block]],
        colWidths=[38 * mm, 82 * mm, 60 * mm],
    )
    header_table.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "MIDDLE")]))
    elements.append(header_table)
    elements.append(Spacer(1, 5 * mm))

    # thick blue-green rule under the header, echoing the wave accent
    rule = Table([[""]], colWidths=[SAFE_W * 0.75, SAFE_W * 0.25], rowHeights=[2.5])
    rule.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (0, 0), BLUE),
        ("BACKGROUND", (1, 0), (1, 0), GREEN),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("RIGHTPADDING", (0, 0), (-1, -1), 0),
        ("TOPPADDING", (0, 0), (-1, -1), 0),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 0),
    ]))
    elements.append(rule)
    elements.append(Spacer(1, 9 * mm))


def _section_heading(text, styles):
    icon_style = ParagraphStyle("SecIcon", parent=styles["Normal"], fontSize=13, textColor=BLUE)
    text_style = ParagraphStyle("SecText", parent=styles["Normal"], fontSize=13, textColor=BLUE,
                                 fontName="Helvetica-Bold")
    badge = IconBadge("users", diameter=8 * mm, bg_color=BLUE)
    row = Table([[badge, Paragraph(text.upper(), text_style)]], colWidths=[10 * mm, None])
    row.setStyle(TableStyle([
    ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
    ("LINEAFTER", (0, 0), (-2, 0), 0.5, colors.HexColor("#dddddd")),
    ("TOPPADDING", (0, 0), (-1, -1), 6),
    ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))
    return row


def _summary_box(items, styles):
    """items: list of (icon_key, label, value) - renders as N equal columns with icon circles + dividers."""
    label_style = ParagraphStyle("SLabel", parent=styles["Normal"], fontSize=7.5, textColor=colors.grey,
                                  alignment=TA_CENTER, fontName="Helvetica-Bold")
    value_style = ParagraphStyle("SValue", parent=styles["Normal"], fontSize=11, textColor=BLUE,
                                  alignment=TA_CENTER, fontName="Helvetica-Bold")

    col_w = SAFE_W / len(items)
    cells = []
    for icon_key, label, value in items:
        cell = Table(
            [[IconCircleLight(icon_key)], [Spacer(1, 2 * mm)], [Paragraph(label.upper(), label_style)],
             [Paragraph(value, value_style)]],
            colWidths=[col_w],
        )
        cell.setStyle(TableStyle([("ALIGN", (0, 0), (-1, -1), "CENTER")]))
        cells.append(cell)

    row = Table([cells], colWidths=[col_w] * len(items))
    row.setStyle(TableStyle([
    ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
    ("LINEAFTER", (0, 0), (-2, 0), 0.5, colors.HexColor("#dddddd")),
    ("TOPPADDING", (0, 0), (-1, -1), 6),      # was 10
    ("BOTTOMPADDING", (0, 0), (-1, -1), 6),   # was 10
    ]))
    return RoundedBox(row, border_color=GREEN, border_width=1.3)


def _stat_card(icon_key, label, amount, color_hex, styles):
    color = colors.HexColor(color_hex)
    bg_color = {
        BLUE_HEX: LIGHT_BLUE_BG,
        GREEN_HEX: LIGHT_GREEN_BG,
        RED_HEX: LIGHT_RED_BG,
    }.get(color_hex, LIGHT_GREY_BG)

    label_style = ParagraphStyle("StatLabel", parent=styles["Normal"], fontSize=7.5, textColor=color,
                                  fontName="Helvetica-Bold", alignment=TA_CENTER)
    amount_style = ParagraphStyle("StatAmount", parent=styles["Normal"], fontSize=13, textColor=DARK_TEXT if color_hex == BLUE_HEX else color,
                                   fontName="Helvetica-Bold", alignment=TA_CENTER)

    badge = IconBadge(icon_key, diameter=6.5 * mm, bg_color=color)
    header_row = Table([[badge], [Spacer(1, 1 * mm)], [Paragraph(label, label_style)]], colWidths=[None])
    header_row.setStyle(TableStyle([
        ("ALIGN", (0, 0), (-1, -1), "CENTER"),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("TOPPADDING", (0, 0), (-1, -1), 0),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 0),
    ]))

    card_w = SAFE_W / 3 - 6 * mm
    inner = Table(
        [[header_row], [Spacer(1, 2 * mm)], [_dashed_line(card_w)], [Spacer(1, 2 * mm)],
         [Paragraph(f"KSh {amount:,.2f}", amount_style)]],
        colWidths=[card_w],
    )
    inner.setStyle(TableStyle([
        ("TOPPADDING", (0, 0), (-1, -1), 0),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 0),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING", (0, 0), (-1, 0), 8),
        ("BOTTOMPADDING", (0, -1), (-1, -1), 8),
    ]))
    return RoundedBox(inner, border_color=color, border_width=1.3, fill_color=bg_color)


def _stat_row(elements, styles, invoiced, collected, outstanding):
    gap = 5 * mm
    col_w = (SAFE_W - 2 * gap) / 3
    cards = [
        _stat_card("invoice_dollar", "TOTAL INVOICED", invoiced, BLUE_HEX, styles),
        _stat_card("cash_hand", "TOTAL COLLECTED", collected, GREEN_HEX, styles),
        _stat_card("wallet", "OUTSTANDING BALANCE", outstanding, RED_HEX, styles),
    ]
    row = Table([[cards[0], "", cards[1], "", cards[2]]], colWidths=[col_w, gap, col_w, gap, col_w])
    row.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP")]))
    elements.append(row)
    elements.append(Spacer(1, 9 * mm))


def _footer(elements, styles, org, thanks_line, sub_line):
    badge = IconBadge("house", diameter=10 * mm, bg_color=BLUE)
    thanks_style = ParagraphStyle("Thanks", parent=styles["Normal"], fontSize=13, textColor=BLUE,
                                   alignment=TA_CENTER, fontName=CURSIVE_FONT_NAME)
    sub_style = ParagraphStyle("Sub", parent=styles["Normal"], fontSize=8.5, textColor=colors.grey,
                                alignment=TA_CENTER)

    inner = Table(
        [[badge], [Spacer(1, 2 * mm)], [Paragraph(thanks_line, thanks_style)],
         [Paragraph(sub_line, sub_style)]],
        colWidths=[SAFE_W],
    )
    inner.setStyle(TableStyle([("ALIGN", (0, 0), (-1, -1), "CENTER"), ("TOPPADDING", (0, 0), (-1, -1), 5)]))
    box = Table([[inner]], colWidths=[SAFE_W])
    box.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), LIGHT_GREY_BG), ("TOPPADDING", (0, 0), (-1, -1), 10),
                              ("BOTTOMPADDING", (0, 0), (-1, -1), 10)]))
    elements.append(box)


def generate_property_report_pdf(report, org) -> BytesIO:
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, topMargin=15 * mm, bottomMargin=0, leftMargin=15 * mm, rightMargin=15 * mm)
    styles = getSampleStyleSheet()
    elements = []

    _header(elements, styles, "PROPERTY REPORT", "A summary of your property's performance", org)
    elements.append(_section_heading("Property Summary", styles))
    elements.append(Spacer(1, 2 * mm))
    elements.append(_summary_box([
        ("building", "Property", report.property_name),
        ("house", "Occupancy", f"{report.occupied_units}/{report.total_units}"),
        ("calendar", "Period", f"{report.period_start.strftime('%d %b %Y')} -\n{report.period_end.strftime('%d %b %Y')}"),
    ], styles))
    elements.append(Spacer(1, 9 * mm))

    _stat_row(elements, styles, report.total_invoiced, report.total_collected, report.total_outstanding)

    elements.append(_section_heading("Monthly Breakdown", styles))
    elements.append(Spacer(1, 2 * mm))

    header_style = ParagraphStyle("ChHeader", parent=styles["Normal"], fontSize=9, textColor=colors.white,
                                   alignment=TA_CENTER, fontName="Helvetica-Bold")
    cell_style = ParagraphStyle("Cell", parent=styles["Normal"], fontSize=9, textColor=DARK_TEXT, alignment=TA_CENTER)

    rows = [[Paragraph(h, header_style) for h in ["Month", "Invoiced", "Collected", "Outstanding", "Invoices"]]]
    for m in report.monthly_breakdown:
        rows.append([
            Paragraph(m.month, cell_style), Paragraph(f"{m.invoiced:,.2f}", cell_style),
            Paragraph(f"{m.collected:,.2f}", cell_style), Paragraph(f"{m.outstanding:,.2f}", cell_style),
            Paragraph(str(m.invoice_count), cell_style),
        ])
    if not report.monthly_breakdown:
        rows.append([Paragraph("No invoices in this period", cell_style), "", "", "", ""])

    col_widths = [0.24 * SAFE_W, 0.22 * SAFE_W, 0.22 * SAFE_W, 0.22 * SAFE_W, 0.10 * SAFE_W]
    table = Table(rows, colWidths=col_widths)
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), BLUE),
        ("LINEBELOW", (0, 0), (-1, 0), 1, BLUE),
        ("LINEBELOW", (0, 1), (-1, -2), 0.4, colors.HexColor("#e5e5e5")),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))
    elements.append(RoundedBox(table, border_color=BLUE))
    elements.append(Spacer(1, 8 * mm))

    _footer(elements, styles, org, f"Thank you for choosing {org.name}",
            "We value your trust and look forward to a continued partnership.")

    doc.build(elements)
    buffer.seek(0)
    return buffer


def generate_tenant_report_pdf(report, org) -> BytesIO:
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, topMargin=15 * mm, bottomMargin=0, leftMargin=15 * mm, rightMargin=15 * mm)
    styles = getSampleStyleSheet()
    elements = []

    _header(elements, styles, "TENANT REPORT", "A summary of your tenancy account", org)
    elements.append(_section_heading("Tenant Summary", styles))
    elements.append(Spacer(1, 2 * mm))
    elements.append(_summary_box([
        ("person", "Tenant", report.tenant_name),
        ("building", "Property", report.property_name),
        ("house", "House No.", report.house_number),
        ("calendar", f"{report.period_start.strftime('%d %b %Y')} -", report.period_end.strftime("%d %b %Y")),
    ], styles))
    elements.append(Spacer(1, 9 * mm))

    _stat_row(elements, styles, report.total_invoiced, report.total_collected, report.total_outstanding)

    elements.append(_section_heading("Invoice History", styles))
    elements.append(Spacer(1, 2 * mm))

    header_style = ParagraphStyle("ChHeader", parent=styles["Normal"], fontSize=8.5, textColor=colors.white,
                                   alignment=TA_CENTER, fontName="Helvetica-Bold")
    cell_style = ParagraphStyle("Cell", parent=styles["Normal"], fontSize=8.5, textColor=DARK_TEXT, alignment=TA_CENTER)

    rows = [[Paragraph(h, header_style) for h in
             ["Invoice No.", "Period", "Due Date", "Total", "Paid", "Balance", "Status"]]]
    for inv in report.invoices:
        rows.append([
            Paragraph(inv.invoice_number, cell_style),
            Paragraph(inv.billing_period_start.strftime("%b %Y"), cell_style),
            Paragraph(inv.due_date.strftime("%d %b %Y"), cell_style),
            Paragraph(f"{inv.total_amount:,.2f}", cell_style),
            Paragraph(f"{inv.amount_paid:,.2f}", cell_style),
            Paragraph(f"{inv.balance:,.2f}", cell_style),
            _status_pill(inv.status, styles),
        ])
    if not report.invoices:
        rows.append([Paragraph("No invoices in this period", cell_style)] + [""] * 6)

    col_widths = [0.17 * SAFE_W, 0.12 * SAFE_W, 0.16 * SAFE_W, 0.14 * SAFE_W, 0.13 * SAFE_W, 0.13 * SAFE_W, 0.15 * SAFE_W]
    table = Table(rows, colWidths=col_widths)
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), BLUE),
        ("LINEBELOW", (0, 0), (-1, 0), 1, BLUE),
        ("LINEBELOW", (0, 1), (-1, -2), 0.4, colors.HexColor("#e5e5e5")),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))
    elements.append(RoundedBox(table, border_color=BLUE))
    elements.append(Spacer(1, 8 * mm))

    _footer(elements, styles, org, f"Thank you for choosing {org.name}",
            "We value your trust and look forward to continuing to provide you with a comfortable living experience.")

    doc.build(elements)
    buffer.seek(0)
    return buffer