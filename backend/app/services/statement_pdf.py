from io import BytesIO
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_LEFT, TA_CENTER

from app.services.invoice_pdf import BLUE, DARK_TEXT, RoundedBox
from app.services.report_pdf import (
    _header, _section_heading, _footer, LIGHT_GREY_BG, SAFE_W,
)


def _notes_box(lines, styles):
    """Renders a list of summary strings as a light rounded box - one line per row."""
    line_style = ParagraphStyle("NoteLine", parent=styles["Normal"], fontSize=9.5, textColor=DARK_TEXT,
                                 leading=14, alignment=TA_LEFT)
    rows = [[Paragraph(line, line_style)] for line in lines]
    t = Table(rows, colWidths=[SAFE_W])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), LIGHT_GREY_BG),
        ("LEFTPADDING", (0, 0), (-1, -1), 10),
        ("RIGHTPADDING", (0, 0), (-1, -1), 10),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]))
    return RoundedBox(t, border_color=BLUE, border_width=0.8, fill_color=LIGHT_GREY_BG)


def generate_statement_pdf(title: str, org, headers: list[str], rows: list[list], summary: list[str]) -> BytesIO:
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, topMargin=15 * mm, bottomMargin=12 * mm,
                             leftMargin=15 * mm, rightMargin=15 * mm)
    styles = getSampleStyleSheet()
    elements = []

    _header(elements, styles, title.upper(), "A summary of your financial activity", org)

    if summary:
        elements.append(_section_heading("Summary", styles))
        elements.append(Spacer(1, 2 * mm))
        elements.append(_notes_box(summary, styles))
        elements.append(Spacer(1, 9 * mm))

    elements.append(_section_heading("Details", styles))
    elements.append(Spacer(1, 2 * mm))

    header_style = ParagraphStyle("ChHeader", parent=styles["Normal"], fontSize=8.5, textColor=colors.white,
                                   alignment=TA_CENTER, fontName="Helvetica-Bold")
    cell_style = ParagraphStyle("Cell", parent=styles["Normal"], fontSize=8.5, textColor=DARK_TEXT,
                                 alignment=TA_CENTER)

    table_rows = [[Paragraph(h, header_style) for h in headers]]
    for row in rows:
        table_rows.append([Paragraph(str(cell), cell_style) for cell in row])
    if not rows:
        table_rows.append([Paragraph("No data for this period", cell_style)] + [""] * (len(headers) - 1))

    col_width = SAFE_W / len(headers)
    table = Table(table_rows, colWidths=[col_width] * len(headers))
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), BLUE),
        ("LINEBELOW", (0, 0), (-1, 0), 1, BLUE),
        ("LINEBELOW", (0, 1), (-1, -2), 0.4, colors.HexColor("#e5e5e5")),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
    ]))
    elements.append(RoundedBox(table, border_color=BLUE))
    elements.append(Spacer(1, 8 * mm))

    _footer(elements, styles, org, f"Thank you for choosing {org.name}",
            "This statement is generated automatically from your recorded transactions.")

    doc.build(elements)
    buffer.seek(0)
    return buffer