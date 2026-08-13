import csv
from io import BytesIO, StringIO
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_RIGHT

from app.services.invoice_pdf import BLUE, GREEN, DARK_TEXT, BORDER_GREY, RoundedBox, LOGO_PATH, _section_title, ICON_FONT_NAME
import os
from reportlab.platypus import Image


def export_to_csv(headers: list[str], rows: list[list], summary_lines: list[str] | None = None) -> BytesIO:
    buffer = StringIO()
    writer = csv.writer(buffer)
    if summary_lines:
        for line in summary_lines:
            writer.writerow([line])
        writer.writerow([])
    writer.writerow(headers)
    writer.writerows(rows)
    out = BytesIO(buffer.getvalue().encode("utf-8"))
    out.seek(0)
    return out


def export_to_excel(title: str, headers: list[str], rows: list[list], summary_lines: list[str] | None = None) -> BytesIO:
    wb = Workbook()
    ws = wb.active
    ws.title = title[:31]

    row_cursor = 1
    if summary_lines:
        for line in summary_lines:
            ws.cell(row=row_cursor, column=1, value=line).font = Font(bold=True, size=11)
            row_cursor += 1
        row_cursor += 1

    header_fill = PatternFill(start_color="0B3D91", end_color="0B3D91", fill_type="solid")
    for col_idx, header in enumerate(headers, start=1):
        cell = ws.cell(row=row_cursor, column=col_idx, value=header)
        cell.font = Font(bold=True, color="FFFFFF")
        cell.fill = header_fill
        cell.alignment = Alignment(horizontal="center")
    header_row = row_cursor
    row_cursor += 1

    for row in rows:
        for col_idx, value in enumerate(row, start=1):
            ws.cell(row=row_cursor, column=col_idx, value=value)
        row_cursor += 1

    for col_idx in range(1, len(headers) + 1):
        col_letter = ws.cell(row=header_row, column=col_idx).column_letter
        ws.column_dimensions[col_letter].width = 20

    buffer = BytesIO()
    wb.save(buffer)
    buffer.seek(0)
    return buffer


def export_to_pdf(title: str, org, headers: list[str], rows: list[list], summary_lines: list[str] | None = None) -> BytesIO:
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=landscape(A4), topMargin=12 * mm, bottomMargin=12 * mm,
                             leftMargin=12 * mm, rightMargin=12 * mm)
    styles = getSampleStyleSheet()
    elements = []

    title_style = ParagraphStyle("Title", parent=styles["Heading1"], fontSize=20, textColor=BLUE)
    org_style = ParagraphStyle("Org", parent=styles["Normal"], fontSize=9, textColor=DARK_TEXT, alignment=TA_RIGHT)

    if os.path.exists(LOGO_PATH):
        logo = Image(LOGO_PATH, width=28 * mm, height=20 * mm)
    else:
        logo = Paragraph("", styles["Normal"])

    header_table = Table(
        [[logo, Paragraph(title, title_style), Paragraph(org.name, org_style)]],
        colWidths=[35 * mm, 150 * mm, 60 * mm],
    )
    header_table.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "MIDDLE")]))
    elements.append(header_table)
    elements.append(Spacer(1, 4 * mm))

    rule = Table([[""]], colWidths=[273 * mm], rowHeights=[1.5])
    rule.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), BLUE)]))
    elements.append(rule)
    elements.append(Spacer(1, 6 * mm))

    if summary_lines:
        sum_style = ParagraphStyle("Summary", parent=styles["Normal"], fontSize=10, textColor=DARK_TEXT)
        for line in summary_lines:
            elements.append(Paragraph(f"<b>{line}</b>", sum_style))
        elements.append(Spacer(1, 6 * mm))

    header_style = ParagraphStyle("Header", parent=styles["Normal"], fontSize=9, textColor=colors.white,
                                   alignment=TA_CENTER, fontName="Helvetica-Bold")
    cell_style = ParagraphStyle("Cell", parent=styles["Normal"], fontSize=8.5, textColor=DARK_TEXT)

    table_data = [[Paragraph(h, header_style) for h in headers]]
    for row in rows:
        table_data.append([Paragraph(str(v), cell_style) for v in row])

    col_w = 273 / max(len(headers), 1)
    table = Table(table_data, colWidths=[col_w * mm] * len(headers))
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), BLUE),
        ("GRID", (0, 0), (-1, -1), 0.4, BORDER_GREY),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]))
    elements.append(RoundedBox(table, border_color=BLUE))

    doc.build(elements)
    buffer.seek(0)
    return buffer