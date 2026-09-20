import os
from io import BytesIO
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, Image, Flowable
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_RIGHT, TA_CENTER, TA_LEFT
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

from app.models.invoice import Invoice

BLUE_HEX = "#0b3d91"
GREEN_HEX = "#1f8a3b"
DARK_TEXT_HEX = "#222222"

BLUE = colors.HexColor(BLUE_HEX)
GREEN = colors.HexColor(GREEN_HEX)
LIGHT_BG = colors.HexColor("#f7f9fc")
DARK_TEXT = colors.HexColor(DARK_TEXT_HEX)
BORDER_GREY = colors.HexColor("#999999")

LOGO_PATH = os.path.join(os.path.dirname(__file__), "..", "static", "logo.png")
CURSIVE_FONT_PATH = os.path.join(os.path.dirname(__file__), "..", "static", "fonts", "DancingScript-Regular.ttf")
ICON_FONT_PATH = os.path.join(os.path.dirname(__file__), "..", "static", "fonts", "fa-solid-900.ttf")

CURSIVE_FONT_NAME = "Helvetica-Oblique"
if os.path.exists(CURSIVE_FONT_PATH):
    pdfmetrics.registerFont(TTFont("DancingScript", CURSIVE_FONT_PATH))
    CURSIVE_FONT_NAME = "DancingScript"

ICON_FONT_NAME = None
if os.path.exists(ICON_FONT_PATH):
    try:
        pdfmetrics.registerFont(TTFont("FontAwesome", ICON_FONT_PATH))
        ICON_FONT_NAME = "FontAwesome"
    except Exception as e:
        print(f"Could not load FontAwesome font: {e}")

ICON_GLYPHS = {
    "document": "\uf15c",
    "person": "\uf007",
    "water": "\uf043",
    "phone": "\uf095",
    "email": "\uf0e0",
    "location": "\uf3c5",
    "users": "\uf0c0",       # tenant summary icon
    "building": "\uf1ad",    # property icon
    "house": "\uf015",       # house no. icon / footer badge
    "calendar": "\uf133",    # period icon
    "invoice_dollar": "\uf571",  # total invoiced icon
    "cash_hand": "\uf0d6",       # total collected icon (money-bill as fallback)
    "wallet": "\uf555",          # outstanding balance icon
}


def _icon_span(icon_key, size, color_hex):
    """Returns inline markup for an icon glyph, or '' if no icon font is loaded."""
    if not ICON_FONT_NAME:
        return ""
    glyph = ICON_GLYPHS.get(icon_key, "")
    return f'<font face="{ICON_FONT_NAME}" size="{size}" color="{color_hex}">{glyph}</font> '


def _section_title(text, color_hex, styles, icon="document", size=11.5, icon_size=13):
    """One Paragraph, icon inline before the text - avoids nested-table wrap bugs."""
    markup = _icon_span(icon, icon_size, color_hex) + \
        f'<font face="Helvetica-Bold" size="{size}" color="{color_hex}">{text.upper()}</font>'
    style = ParagraphStyle("SectionTitle", parent=styles["Normal"], spaceAfter=4)
    return Paragraph(markup, style)


def _icon_line(icon_key, text, font_size, text_color_hex, icon_color_hex=None, icon_size=None,
               bold=False, align=TA_LEFT):
    icon_color_hex = icon_color_hex or text_color_hex
    icon_size = icon_size or font_size
    weight = "Helvetica-Bold" if bold else "Helvetica"
    markup = _icon_span(icon_key, icon_size, icon_color_hex) + \
        f'<font face="{weight}" size="{font_size}" color="{text_color_hex}">{text}</font>'
    style = ParagraphStyle("IconLine", alignment=align, leading=font_size + 4)
    return Paragraph(markup, style)


class RoundedBox(Flowable):
    """Wraps a Table and draws a rounded-corner border around it."""

    def __init__(self, inner, radius=3.5 * mm, border_color=colors.black, border_width=1.2, fill_color=None):
        Flowable.__init__(self)
        self.inner = inner
        self.radius = radius
        self.border_color = border_color
        self.border_width = border_width
        self.fill_color = fill_color
        self.width = 0
        self.height = 0

    def wrap(self, availWidth, availHeight):
        w, h = self.inner.wrap(availWidth, availHeight)
        self.width = w
        self.height = h
        return w, h

    def draw(self):
        c = self.canv
        c.saveState()
        c.setStrokeColor(self.border_color)
        c.setLineWidth(self.border_width)
        if self.fill_color:
            c.setFillColor(self.fill_color)
            c.roundRect(0, 0, self.width, self.height, self.radius, stroke=1, fill=1)
        else:
            c.roundRect(0, 0, self.width, self.height, self.radius, stroke=1, fill=0)
        c.restoreState()
        self.inner.drawOn(self.canv, 0, 0)

class IconBadge(Flowable):
    """A filled circle with a white icon glyph centered inside it."""

    def __init__(self, icon_key, diameter=8 * mm, bg_color=None):
        Flowable.__init__(self)
        self.icon_key = icon_key
        self.diameter = diameter
        self.bg_color = bg_color or BLUE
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
            c.setFillColor(colors.white)
            c.setFont(ICON_FONT_NAME, self.diameter * 0.42)
            glyph = ICON_GLYPHS.get(self.icon_key, "")
            c.drawCentredString(self.diameter / 2, self.diameter * 0.30, glyph)
        c.restoreState()

def generate_invoice_pdf(invoice: Invoice) -> BytesIO:
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, topMargin=15 * mm, bottomMargin=15 * mm,
                             leftMargin=15 * mm, rightMargin=15 * mm)
    styles = getSampleStyleSheet()

    tenant = invoice.lease.tenant
    unit = invoice.lease.unit
    prop = unit.property
    org = prop.organization
    reading = invoice.water_reading

    PAGE_W = 180 * mm
    SAFE_W = PAGE_W - 2 * mm

    elements = []

    # ---- Header: logo | INVOICE (truly centered - symmetric side columns) | org contact ----
    title_style = ParagraphStyle("Title", parent=styles["Heading1"], fontSize=32, textColor=BLUE,
                                  alignment=TA_CENTER, leading=36)
    org_name_style = ParagraphStyle("OrgName", parent=styles["Normal"], fontSize=12, alignment=TA_RIGHT,
                                     textColor=BLUE, fontName="Helvetica-Bold")

    if os.path.exists(LOGO_PATH):
        logo = Image(LOGO_PATH, width=36 * mm, height=26 * mm)
    else:
        logo = Paragraph("", styles["Normal"])

    org_block = [Paragraph(org.name.upper(), org_name_style), Spacer(1, 1.5 * mm)]
    if org.address:
        org_block.append(_icon_line("location", org.address, 9, DARK_TEXT_HEX, icon_color_hex=BLUE_HEX, align=TA_RIGHT))
    if org.phone:
        org_block.append(_icon_line("phone", org.phone, 9, DARK_TEXT_HEX, icon_color_hex=BLUE_HEX, align=TA_RIGHT))
    if org.email:
        org_block.append(_icon_line("email", org.email, 9, DARK_TEXT_HEX, icon_color_hex=BLUE_HEX, align=TA_RIGHT))

    # Symmetric side columns so INVOICE is genuinely centered on the page
    header_table = Table(
        [[logo, Paragraph("INVOICE", title_style), org_block]],
        colWidths=[45 * mm, 90 * mm, 45 * mm],
    )
    header_table.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "MIDDLE")]))
    elements.append(header_table)
    elements.append(Spacer(1, 4 * mm))

    rule = Table([[""]], colWidths=[PAGE_W], rowHeights=[2])
    rule.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), BLUE)]))
    elements.append(rule)
    elements.append(Spacer(1, 7 * mm))

    # ---- INVOICE DETAILS ----
    elements.append(_section_title("Invoice Details", BLUE_HEX, styles, icon="document"))
    elements.append(Spacer(1, 2 * mm))

    label_style = ParagraphStyle("Label", parent=styles["Normal"], fontSize=8.5, textColor=DARK_TEXT,
                                  alignment=TA_CENTER, fontName="Helvetica-Bold")
    value_style = ParagraphStyle("Value", parent=styles["Normal"], fontSize=11, textColor=BLUE, alignment=TA_CENTER)

    col_w = SAFE_W / 3
    details_table = Table(
        [
            [Paragraph("Invoice No.", label_style), Paragraph("Invoice Date", label_style), Paragraph("Due Date", label_style)],
            [
                Paragraph(f"<b>{invoice.invoice_number}</b>", value_style),
                Paragraph(f"<b>{invoice.billing_period_start.strftime('%d %b %Y')}</b>", value_style),
                Paragraph(f"<b>{invoice.due_date.strftime('%d %b %Y')}</b>", value_style),
            ],
        ],
        colWidths=[col_w, col_w, col_w],
    )
    details_table.setStyle(TableStyle([
        ("INNERGRID", (0, 0), (-1, -1), 0.6, BORDER_GREY),
        ("TOPPADDING", (0, 0), (-1, -1), 7),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
    ]))
    elements.append(RoundedBox(details_table, border_color=BLUE))
    elements.append(Spacer(1, 8 * mm))

    # ---- TENANT INFORMATION + gap + UTILITY INFORMATION ----
    field_label_style = ParagraphStyle("FieldLabel", parent=styles["Normal"], fontSize=9.5, textColor=DARK_TEXT)
    field_value_style = ParagraphStyle("FieldValue", parent=styles["Normal"], fontSize=9.5, alignment=TA_RIGHT,
                                        textColor=DARK_TEXT)

    HALF_W = (SAFE_W - 10 * mm) / 2

    def info_box(rows, border_color, box_width):
        label_w = box_width * 0.42
        value_w = box_width * 0.58
        t = Table(
            [[Paragraph(k, field_label_style), Paragraph(f"<b>{v}</b>", field_value_style)] for k, v in rows],
            colWidths=[label_w, value_w],
        )
        t.setStyle(TableStyle([
            ("LINEBELOW", (0, 0), (-1, -2), 0.5, BORDER_GREY),
            ("TOPPADDING", (0, 0), (-1, -1), 6),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
            ("LEFTPADDING", (0, 0), (-1, -1), 7),
            ("RIGHTPADDING", (0, 0), (-1, -1), 7),
            ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ]))
        return RoundedBox(t, border_color=border_color)

    tenant_box = info_box(
        [("Tenant Name", tenant.full_name), ("Property", prop.name), ("House No.", unit.house_number)],
        GREEN, HALF_W,
    )
    utility_box = info_box(
        [
            ("Previous Reading", f"{reading.previous_reading:.0f} Units" if reading else "-"),
            ("Current Reading", f"{reading.current_reading:.0f} Units" if reading else "-"),
            ("Units Consumed", f"{reading.consumption:.0f} Units" if reading else "-"),
            ("Water Rate", f"KSh {reading.rate_per_unit:.0f} / Unit" if reading else "-"),
        ],
        BLUE, HALF_W,
    )

    two_col = Table(
        [[
            [_section_title("Tenant Information", GREEN_HEX, styles, icon="person"), Spacer(1, 2 * mm), tenant_box],
            "",
            [_section_title("Utility Information", BLUE_HEX, styles, icon="water"), Spacer(1, 2 * mm), utility_box],
        ]],
        colWidths=[HALF_W, 10 * mm, HALF_W],
    )
    two_col.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP")]))
    elements.append(two_col)
    elements.append(Spacer(1, 8 * mm))

    # ---- CHARGES ----
    elements.append(_section_title("Charges", BLUE_HEX, styles, icon="document"))
    elements.append(Spacer(1, 2 * mm))

    header_style = ParagraphStyle("ChHeader", parent=styles["Normal"], fontSize=9, textColor=colors.white,
                                   alignment=TA_CENTER, fontName="Helvetica-Bold")
    desc_style = ParagraphStyle("Cell", parent=styles["Normal"], fontSize=9, textColor=DARK_TEXT)
    amount_style = ParagraphStyle("Amount", parent=styles["Normal"], fontSize=9, alignment=TA_RIGHT,
                                   fontName="Helvetica-Bold", textColor=DARK_TEXT)
    qty_style = ParagraphStyle("Qty", parent=styles["Normal"], fontSize=9, alignment=TA_CENTER, textColor=DARK_TEXT)
    rate_style = ParagraphStyle("Rate", parent=styles["Normal"], fontSize=9, alignment=TA_CENTER, textColor=DARK_TEXT)

    charge_rows = [[
        Paragraph("#", header_style), Paragraph("Description", header_style),
        Paragraph("Qty", header_style), Paragraph("Rate (KSh)", header_style),
        Paragraph("Amount (KSh)", header_style),
    ]]

    n = 1
    charge_rows.append([
        str(n), Paragraph("Monthly Rent", desc_style), Paragraph("1", qty_style),
        Paragraph(f"{invoice.rent_amount:,.2f}", rate_style), Paragraph(f"{invoice.rent_amount:,.2f}", amount_style),
    ])
    n += 1

    if invoice.deposit_amount:
        charge_rows.append([
            str(n), Paragraph("Security Deposit", desc_style), Paragraph("1", qty_style),
            Paragraph(f"{invoice.deposit_amount:,.2f}", rate_style),
            Paragraph(f"{invoice.deposit_amount:,.2f}", amount_style),
        ])
        n += 1

    charge_rows.append([
        str(n), Paragraph("Garbage Collection Fee", desc_style), Paragraph("1", qty_style),
        Paragraph(f"{invoice.garbage_amount:,.2f}", rate_style), Paragraph(f"{invoice.garbage_amount:,.2f}", amount_style),
    ])
    n += 1

    if invoice.water_amount:
        water_qty = f"{reading.consumption:.0f} Units" if reading else "-"
        water_rate = f"{reading.rate_per_unit:.2f}" if reading else "-"

        charge_rows.append([
            str(n),
            Paragraph("Water Charges", desc_style),
            Paragraph(water_qty, qty_style),
            Paragraph(water_rate, rate_style),
            Paragraph(f"{invoice.water_amount:,.2f}", amount_style),
        ])
        n += 1

    if invoice.garbage_amount:
        charge_rows.append([
            str(n),
            Paragraph("Garbage Collection Fee", desc_style),
            Paragraph("1", qty_style),
            Paragraph(f"{invoice.garbage_amount:,.2f}", rate_style),
            Paragraph(f"{invoice.garbage_amount:,.2f}", amount_style),
        ])
        n += 1
    if invoice.electricity_amount:
        charge_rows.append([
            str(n), Paragraph("Electricity Charges", desc_style), Paragraph("1", qty_style),
            Paragraph(f"{invoice.electricity_amount:,.2f}", rate_style),
            Paragraph(f"{invoice.electricity_amount:,.2f}", amount_style),
        ])
        n += 1

    if invoice.parking_amount:
        charge_rows.append([
            str(n), Paragraph("Parking Fee", desc_style), Paragraph("1", qty_style),
            Paragraph(f"{invoice.parking_amount:,.2f}", rate_style), Paragraph(f"{invoice.parking_amount:,.2f}", amount_style),
        ])
        n += 1

    if invoice.security_amount:
        charge_rows.append([
            str(n), Paragraph("Security Fee", desc_style), Paragraph("1", qty_style),
            Paragraph(f"{invoice.security_amount:,.2f}", rate_style), Paragraph(f"{invoice.security_amount:,.2f}", amount_style),
        ])
        n += 1

    if invoice.internet_amount:
        charge_rows.append([
            str(n), Paragraph("Internet Fee", desc_style), Paragraph("1", qty_style),
            Paragraph(f"{invoice.internet_amount:,.2f}", rate_style), Paragraph(f"{invoice.internet_amount:,.2f}", amount_style),
        ])
        n += 1

    if invoice.other_recurring_amount:
        label = unit.other_recurring_description or "Other Recurring Charge"
        charge_rows.append([
            str(n), Paragraph(label, desc_style), Paragraph("1", qty_style),
            Paragraph(f"{invoice.other_recurring_amount:,.2f}", rate_style), Paragraph(f"{invoice.other_recurring_amount:,.2f}", amount_style),
        ])
        n += 1

    if invoice.other_charges:
        charge_rows.append([
            str(n), Paragraph("Other Charges", desc_style), Paragraph("1", qty_style),
            Paragraph(f"{invoice.other_charges:,.2f}", rate_style), Paragraph(f"{invoice.other_charges:,.2f}", amount_style),
        ])
        n += 1

    if invoice.penalty_amount:
        charge_rows.append([
            str(n), Paragraph("Late Payment Penalty", desc_style), Paragraph("1", qty_style),
            Paragraph(f"{invoice.penalty_amount:,.2f}", rate_style), Paragraph(f"{invoice.penalty_amount:,.2f}", amount_style),
        ])
        n += 1

    if invoice.carried_balance:
        label = "Previous Balance Carried" if invoice.carried_balance > 0 else "Previous Overpayment Credit"
        charge_rows.append([
            str(n), Paragraph(label, desc_style), Paragraph("1", qty_style),
            Paragraph(f"{invoice.carried_balance:,.2f}", rate_style), Paragraph(f"{invoice.carried_balance:,.2f}", amount_style),
        ])
        n += 1

    charges_col_widths = [0.06 * SAFE_W, 0.40 * SAFE_W, 0.14 * SAFE_W, 0.20 * SAFE_W, 0.20 * SAFE_W]
    charges_table = Table(charge_rows, colWidths=charges_col_widths)
    charges_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), BLUE),
        ("GRID", (0, 0), (-1, -1), 0.5, BORDER_GREY),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("ALIGN", (0, 1), (0, -1), "CENTER"),
    ]))
    elements.append(RoundedBox(charges_table, border_color=BLUE))
    elements.append(Spacer(1, 8 * mm))

    # ---- NOTES (left) + TOTALS (right) ----
    note_title_style = ParagraphStyle("NoteTitle", parent=styles["Normal"], fontSize=10, fontName="Helvetica-Bold", textColor=BLUE)
    note_body_style = ParagraphStyle("NoteBody", parent=styles["Normal"], fontSize=8.5, textColor=DARK_TEXT, leading=12)

    notes_block = [
        Paragraph("NOTES", note_title_style),
        Spacer(1, 2 * mm),
        Paragraph("Please make payment by the due date to avoid late payment charges.", note_body_style),
    ]

    row_label_style = ParagraphStyle("RowLabel", parent=styles["Normal"], fontSize=10, textColor=DARK_TEXT)
    row_value_style = ParagraphStyle("RowValue", parent=styles["Normal"], fontSize=10, alignment=TA_RIGHT, textColor=DARK_TEXT)
    total_label_style = ParagraphStyle("TotalLabel", parent=styles["Normal"], fontSize=12, fontName="Helvetica-Bold", textColor=GREEN)
    total_value_style = ParagraphStyle("TotalValue", parent=styles["Normal"], fontSize=14, fontName="Helvetica-Bold", textColor=GREEN, alignment=TA_RIGHT)

    totals_inner = Table(
        [
            [Paragraph("Amount Paid", row_label_style), Paragraph(f"KSh {invoice.amount_paid:,.2f}", row_value_style)],
            [Paragraph("TOTAL DUE", total_label_style), Paragraph(f"KSh {invoice.balance:,.2f}", total_value_style)],
        ],
        colWidths=[HALF_W * 0.48, HALF_W * 0.48],
    )
    totals_inner.setStyle(TableStyle([
        ("LINEABOVE", (0, 1), (-1, 1), 0.6, BORDER_GREY),
        ("TOPPADDING", (0, 0), (-1, -1), 7),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ("BACKGROUND", (0, 1), (-1, 1), LIGHT_BG),
    ]))
    totals_box = RoundedBox(totals_inner, border_color=GREEN)

    notes_and_totals = Table(
        [[notes_block, "", totals_box]],
        colWidths=[HALF_W, 10 * mm, HALF_W],
    )
    notes_and_totals.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP")]))
    elements.append(notes_and_totals)
    elements.append(Spacer(1, 10 * mm))

    

    # ---- Footer: circular icon badge + label/value text block, matching reference layout ----
    footer_rule = Table([[""]], colWidths=[PAGE_W], rowHeights=[0.75])
    footer_rule.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), BORDER_GREY)]))
    elements.append(footer_rule)
    elements.append(Spacer(1, 5 * mm))

    footer_label_style = ParagraphStyle("FooterLabel", parent=styles["Normal"], fontSize=8.5, textColor=DARK_TEXT)
    footer_value_style = ParagraphStyle("FooterValue", parent=styles["Normal"], fontSize=10, textColor=DARK_TEXT,
                                         fontName="Helvetica-Bold")

    def footer_item(icon_key, label, value):
        text_block = [Paragraph(label, footer_label_style), Paragraph(value, footer_value_style)]
        badge = IconBadge(icon_key, diameter=8 * mm)
        t = Table([[badge, text_block]], colWidths=[10 * mm, None])
        t.setStyle(TableStyle([
            ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
            ("LEFTPADDING", (0, 0), (-1, -1), 0),
            ("RIGHTPADDING", (0, 0), (-1, -1), 0),
        ]))
        return t

    footer_cells = []
    if org.phone:
        footer_cells.append(footer_item("phone", "For enquiries, please contact us:", org.phone))
    if org.email:
        footer_cells.append(footer_item("email", "Email:", org.email))
    if org.address:
        footer_cells.append(footer_item("location", "Address:", org.address))

    if footer_cells:
        f_col_w = SAFE_W / max(len(footer_cells), 1)
        footer_table = Table([footer_cells], colWidths=[f_col_w] * len(footer_cells))
        footer_table.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "MIDDLE")]))
        elements.append(footer_table)
        elements.append(Spacer(1, 6 * mm))

    thanks_style = ParagraphStyle("Thanks", parent=styles["Normal"], fontSize=16, textColor=BLUE,
                                   alignment=TA_CENTER, fontName=CURSIVE_FONT_NAME)
    elements.append(Paragraph(f"Thank you for choosing {org.name}.", thanks_style))

    doc.build(elements)
    buffer.seek(0)
    return buffer

