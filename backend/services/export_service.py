import io
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch

# Basic HTML to PDF translation tags supported by ReportLab
def create_pdf(title: str, ai_analysis: str) -> io.BytesIO:
    """Takes AI results and pushes them to an in-memory ReportLab PDF Stream."""
    
    # 1. Clean markdown tokens. 
    # Usually LLM returns bold inside stars**, which Reportlab Paragraph doesn't get. It needs <b></b> tags.
    # We can use markdown2 to get HTML, then push it through reportlab's basic HTML parser.
    # Note: Complex markdown lists aren't rendered perfectly by baseline ReportLab, 
    # but we can try removing asterisks or substituting them before using <b>.
    
    # Quick markdown parser mapping to simple HTML:
    import re
    cleaned = ai_analysis.replace("\n", "<br />")
    cleaned = re.sub(r'\*\*(.*?)\*\*', r'<b>\1</b>', cleaned)
    cleaned = re.sub(r'## (.*?)(<br />|$)', r'<b><font size=14>\1</font></b><br />', cleaned)
    
    pdf_buffer = io.BytesIO()
    doc = SimpleDocTemplate(pdf_buffer, pagesize=letter)
    
    styles = getSampleStyleSheet()
    normal_style = styles["Normal"]
    title_style = styles["Title"]
    title_style.textColor = "black"

    story = []
    
    story.append(Paragraph(title, title_style))
    story.append(Spacer(1, 0.2 * inch))

    # Splitting via lines for ReportLab sanity, specifically catching list items
    blocks = cleaned.split("<br />")
    for block in blocks:
        if block.strip().startswith("- "):
            block = block.replace("- ", "&bull; ", 1)
        if block.strip():
            try:
                story.append(Paragraph(block, normal_style))
                story.append(Spacer(1, 0.1 * inch))
            except Exception as e:
                # If there is a parse error of an unclosed tag, just strip tags and insert raw.
                import html
                raw = html.escape(block)
                story.append(Paragraph(raw, normal_style))
                story.append(Spacer(1, 0.1 * inch))
    
    doc.build(story)
    
    pdf_buffer.seek(0)
    return pdf_buffer


def create_markdown(title: str, ai_analysis: str) -> io.BytesIO:
    """Export standard Markdown document."""
    content = f"# {title}\n\n{ai_analysis}"
    buffer = io.BytesIO(content.encode('utf-8'))
    return buffer


def create_text(title: str, ai_analysis: str) -> io.BytesIO:
    """Strip complex markdown off for raw textual representations."""
    # Stripping markdown bolding
    cleaned = ai_analysis.replace("**", "").replace("##", "")
    content = f"{title.upper()}\n{'='*len(title)}\n\n{cleaned}"
    buffer = io.BytesIO(content.encode('utf-8'))
    return buffer
