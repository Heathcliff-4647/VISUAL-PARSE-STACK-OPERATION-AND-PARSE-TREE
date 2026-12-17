import io
import csv
import json
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch

class ReportGenerator:
    @staticmethod
    def generate_pdf(history_dict: dict) -> bytes:
        """
        Builds a comprehensive academic PDF parsing report using ReportLab.
        """
        buffer = io.BytesIO()
        doc = SimpleDocTemplate(
            buffer,
            pagesize=letter,
            rightMargin=36,
            leftMargin=36,
            topMargin=36,
            bottomMargin=36
        )

        styles = getSampleStyleSheet()

        # Custom academic styles
        title_style = ParagraphStyle(
            'AcademicTitle',
            parent=styles['Heading1'],
            fontSize=22,
            leading=26,
            textColor=colors.HexColor('#1E3A8A'),
            alignment=1, # Center
            fontName='Helvetica-Bold'
        )

        subtitle_style = ParagraphStyle(
            'AcademicSubtitle',
            parent=styles['Normal'],
            fontSize=11,
            leading=14,
            textColor=colors.HexColor('#4B5563'),
            alignment=1
        )

        section_heading = ParagraphStyle(
            'SectionHeading',
            parent=styles['Heading2'],
            fontSize=13,
            leading=16,
            textColor=colors.HexColor('#1F2937'),
            fontName='Helvetica-Bold',
            spaceBefore=12,
            spaceAfter=6
        )

        body_style = ParagraphStyle(
            'BodyText',
            parent=styles['Normal'],
            fontSize=9,
            leading=12,
            textColor=colors.HexColor('#374151')
        )

        code_style = ParagraphStyle(
            'CodeBlock',
            parent=styles['Code'],
            fontSize=8,
            leading=11,
            fontName='Courier',
            textColor=colors.HexColor('#111827')
        )

        elements = []

        # 1. Header & Branding
        elements.append(Paragraph("ParserViz – Compiler Design Parsing Visualizer", title_style))
        elements.append(Paragraph("Official Academic Laboratory Parsing Report", subtitle_style))
        elements.append(Spacer(1, 14))

        # 2. Metadata Table
        student_name = history_dict.get('student_name') or 'N/A'
        student_code = history_dict.get('student_code') or 'N/A'
        date_time = history_dict.get('created_at') or 'N/A'
        algorithm = history_dict.get('algorithm') or 'N/A'
        input_expr = history_dict.get('input_expression') or 'N/A'
        status_text = "ACCEPTED (Syntactically Valid)" if history_dict.get('accepted') else "REJECTED (Syntax Error)"
        status_color = colors.HexColor('#10B981') if history_dict.get('accepted') else colors.HexColor('#EF4444')

        meta_data = [
            [Paragraph("<b>Student Name:</b>", body_style), Paragraph(student_name, body_style),
             Paragraph("<b>Student Code:</b>", body_style), Paragraph(student_code, body_style)],
            [Paragraph("<b>Selected Algorithm:</b>", body_style), Paragraph(algorithm, body_style),
             Paragraph("<b>Date & Time:</b>", body_style), Paragraph(date_time, body_style)],
            [Paragraph("<b>Input Expression:</b>", body_style), Paragraph(f"<code>{input_expr}</code>", code_style),
             Paragraph("<b>Final Status:</b>", body_style), Paragraph(f"<b>{status_text}</b>", ParagraphStyle('Status', parent=body_style, textColor=status_color))],
            [Paragraph("<b>Total Parsing Steps:</b>", body_style), Paragraph(str(history_dict.get('total_steps', 0)), body_style),
             Paragraph("<b>Start Symbol:</b>", body_style), Paragraph(history_dict.get('start_symbol', 'N/A'), body_style)]
        ]

        meta_table = Table(meta_data, colWidths=[1.4 * inch, 2.1 * inch, 1.4 * inch, 2.1 * inch])
        meta_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#F3F4F6')),
            ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#D1D5DB')),
            ('INNERGRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#E5E7EB')),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('TOPPADDING', (0, 0), (-1, -1), 5),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
        ]))
        elements.append(meta_table)
        elements.append(Spacer(1, 14))

        # 3. Context-Free Grammar
        elements.append(Paragraph("1. Grammar Production Rules", section_heading))
        grammar_lines = [Paragraph(f"<code>{line.strip()}</code>", code_style) for line in history_dict.get('grammar', '').splitlines() if line.strip()]
        g_data = [[line] for line in grammar_lines] if grammar_lines else [[Paragraph("No grammar specified", body_style)]]
        g_table = Table(g_data, colWidths=[7.0 * inch])
        g_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#F8FAFC')),
            ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#E2E8F0')),
            ('LEFTPADDING', (0, 0), (-1, -1), 8),
            ('TOPPADDING', (0, 0), (-1, -1), 3),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 3),
        ]))
        elements.append(g_table)
        elements.append(Spacer(1, 14))

        # 4. Parsing Trace Table
        elements.append(Paragraph("2. Complete Stack Parsing Trace", section_heading))
        steps = history_dict.get('steps', [])

        trace_data = [
            [
                Paragraph("<b>Step</b>", body_style),
                Paragraph("<b>Stack</b>", body_style),
                Paragraph("<b>Input</b>", body_style),
                Paragraph("<b>Action</b>", body_style),
                Paragraph("<b>Production Rule</b>", body_style)
            ]
        ]

        for s in steps:
            stack_val = s.get('stack', [])
            stack_str = " ".join(str(x) for x in stack_val) if isinstance(stack_val, list) else str(stack_val)
            trace_data.append([
                Paragraph(str(s.get('step_number', '')), body_style),
                Paragraph(f"<code>{stack_str}</code>", code_style),
                Paragraph(f"<code>{s.get('remaining_input', '')}</code>", code_style),
                Paragraph(s.get('action', ''), body_style),
                Paragraph(f"<code>{s.get('production_rule', '')}</code>", code_style)
            ])

        trace_table = Table(trace_data, colWidths=[0.5 * inch, 1.8 * inch, 1.4 * inch, 2.0 * inch, 1.3 * inch], repeatRows=1)
        trace_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#E0E7FF')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.HexColor('#1E1B4B')),
            ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#C7D2FE')),
            ('INNERGRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#E2E8F0')),
            ('TOPPADDING', (0, 0), (-1, -1), 4),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
            ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ]))
        elements.append(trace_table)
        elements.append(Spacer(1, 14))

        # 5. Parse Tree & Conclusion
        elements.append(Paragraph("3. Parse Tree & Syntax Summary", section_heading))
        tree_obj = history_dict.get('tree')
        if tree_obj:
            elements.append(Paragraph(
                f"A hierarchical parse tree was successfully generated starting at root symbol "
                f"<b>{tree_obj.get('name', 'S')}</b>. The derivation strictly conforms to Context-Free Grammar rules.",
                body_style
            ))
        else:
            elements.append(Paragraph(
                "Parse tree was not completed because parsing encountered an unexpected syntax error or conflict.",
                body_style
            ))

        doc.build(elements)
        pdf_bytes = buffer.getvalue()
        buffer.close()
        return pdf_bytes

    @staticmethod
    def generate_csv(history_dict: dict) -> str:
        """
        Builds CSV representation of parsing trace table.
        """
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(["Step", "Stack", "Input", "Action", "Production Rule"])

        for s in history_dict.get('steps', []):
            stack_val = s.get('stack', [])
            stack_str = " ".join(str(x) for x in stack_val) if isinstance(stack_val, list) else str(stack_val)
            writer.writerow([
                s.get('step_number', ''),
                stack_str,
                s.get('remaining_input', ''),
                s.get('action', ''),
                s.get('production_rule', '')
            ])

        return output.getvalue()

    @staticmethod
    def generate_json(history_dict: dict) -> str:
        return json.dumps(history_dict, indent=2)
