import csv
from io import BytesIO, StringIO
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment

from app.services.statement_pdf import generate_statement_pdf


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
    """Delegates to the shared report-style PDF generator, so every Statement
    downloads with the exact same visual design as Property/Tenant Reports."""
    return generate_statement_pdf(title, org, headers, rows, summary_lines or [])