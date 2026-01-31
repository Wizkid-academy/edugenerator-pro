
// We use the global variables loaded from CDN in index.html
declare const html2pdf: any;
declare const docx: any;
declare const saveAs: any;

export const exportToPDF = (elementId: string, filename: string) => {
  const element = document.getElementById(elementId);
  if (!element) {
    console.error(`Element with id ${elementId} not found`);
    return;
  }

  // Create a wrapper div for proper PDF rendering
  const wrapper = document.createElement('div');
  wrapper.style.cssText = `
    width: 650px;
    padding: 40px;
    margin: 0;
    background-color: #ffffff;
    color: #000000;
    font-family: Arial, sans-serif;
    box-sizing: border-box;
    position: relative;
    overflow: visible;
    line-height: 1.5;
  `;

  // Create a deep clone of the element
  const clone = element.cloneNode(true) as HTMLElement;

  // Reset all styles on the clone itself
  clone.style.cssText = `
    width: 100%;
    max-width: none;
    height: auto;
    overflow: visible;
    position: static;
    margin: 0;
    padding: 0;
    background-color: transparent;
    box-sizing: border-box;
    line-height: 1.5;
  `;

  // List of Tailwind classes that can cause rendering issues
  const problematicClasses = [
    'bg-teal-50', 'bg-gray-50', 'bg-white', 'bg-blue-50', 'bg-red-50', 'bg-green-50', 'bg-purple-50',
    'shadow-sm', 'shadow-lg', 'shadow', 'shadow-md',
    'border', 'border-teal-100', 'border-gray-200', 'border-gray-300',
    'overflow-y-auto', 'overflow-x-auto', 'overflow-hidden', 'overflow-auto',
    'prose', 'max-w-none', 'min-h-[600px]',
    'flex', 'flex-wrap', 'flex-1', 'flex-shrink-0',
    'inline-flex', 'justify-center', 'justify-between', 'items-center', 'items-start', 'items-baseline',
    'gap-2', 'gap-3', 'gap-4', 'gap-6',
    'rounded-xl', 'rounded-lg', 'rounded-md', 'rounded', 'rounded-full',
    'animate-fade-in', 'animate-spin',
    'transition', 'transition-all', 'transition-colors',
    'hover:bg-gray-50', 'hover:bg-gray-100', 'hover:bg-red-100', 'hover:bg-blue-100'
  ];

  // Recursively clean all nodes for PDF rendering
  const cleanNode = (node: Element) => {
    if (node instanceof HTMLElement) {
      // Reset overflow and sizing
      node.style.overflow = 'visible';
      node.style.maxHeight = 'none';
      node.style.height = 'auto';
      node.style.boxSizing = 'border-box';

      // Ensure text is visible and wraps properly
      node.style.wordWrap = 'break-word';
      node.style.overflowWrap = 'break-word';
      node.style.whiteSpace = 'normal';
      node.style.color = '#000000';
      node.style.lineHeight = '1.5';

      // Ensure text visibility
      node.style.opacity = '1';
      node.style.visibility = 'visible';

      // Remove all problematic classes
      problematicClasses.forEach(cls => {
        node.classList.remove(cls);
      });

      // Handle grid layouts - keep as block with proper spacing
      const computed = window.getComputedStyle(node);
      if (computed.display === 'grid') {
        const gridCols = computed.gridTemplateColumns;
        const colCount = gridCols.split(' ').length;

        // Convert grid to simple block layout for PDF
        node.style.display = 'block';
        node.style.width = '100%';

        // Style grid children to display inline or stacked
        Array.from(node.children).forEach((child) => {
          if (child instanceof HTMLElement) {
            if (colCount === 2) {
              // For 2-column grids, show items inline
              child.style.display = 'inline-block';
              child.style.width = '48%';
              child.style.marginRight = '2%';
              child.style.marginBottom = '8px';
              child.style.verticalAlign = 'top';
            } else if (colCount === 3) {
              // For 3-column grids
              child.style.display = 'inline-block';
              child.style.width = '31%';
              child.style.marginRight = '2%';
              child.style.marginBottom = '8px';
              child.style.verticalAlign = 'top';
            } else {
              child.style.display = 'block';
              child.style.width = '100%';
              child.style.marginBottom = '8px';
            }
          }
        });
      }

      // Handle flex layouts - convert to block
      if (computed.display === 'flex' || computed.display === 'inline-flex') {
        node.style.display = 'block';

        // Style flex children
        Array.from(node.children).forEach((child) => {
          if (child instanceof HTMLElement) {
            child.style.display = 'block';
            child.style.width = '100%';
            child.style.marginBottom = '4px';
          }
        });
      }

      // Handle col-span-2 class
      if (node.classList.contains('col-span-2')) {
        node.style.display = 'block';
        node.style.width = '100%';
      }

      // Ensure tables fit within the page
      if (node.tagName === 'TABLE') {
        node.style.width = '100%';
        node.style.tableLayout = 'fixed';
        node.style.borderCollapse = 'collapse';
        node.style.border = '1px solid #cccccc';
      }

      // Ensure table cells wrap text properly
      if (node.tagName === 'TD' || node.tagName === 'TH') {
        node.style.wordBreak = 'break-word';
        node.style.whiteSpace = 'normal';
        node.style.padding = '8px';
        node.style.verticalAlign = 'top';
        node.style.border = '1px solid #cccccc';
      }

      // Ensure headings are visible
      if (['H1', 'H2', 'H3', 'H4'].includes(node.tagName)) {
        node.style.color = '#0f766e';
        node.style.marginTop = '16px';
        node.style.marginBottom = '8px';
        node.style.lineHeight = '1.3';
      }

      // Ensure paragraphs are visible
      if (node.tagName === 'P') {
        node.style.marginBottom = '8px';
        node.style.lineHeight = '1.5';
      }

      // Ensure spans and inline elements are visible
      if (node.tagName === 'SPAN' || node.tagName === 'STRONG' || node.tagName === 'B') {
        node.style.display = 'inline';
      }

      // Ensure list items display properly
      if (node.tagName === 'LI') {
        node.style.marginBottom = '4px';
        node.style.listStylePosition = 'inside';
      }

      if (node.tagName === 'UL' || node.tagName === 'OL') {
        node.style.paddingLeft = '20px';
        node.style.marginBottom = '8px';
      }

      // Page break control for sections
      if (node.tagName === 'DIV' && (node.classList.contains('mb-6') || node.classList.contains('mb-4'))) {
        node.style.pageBreakInside = 'avoid';
      }
    }

    // Recursively process children
    Array.from(node.children).forEach(child => cleanNode(child));
  };

  cleanNode(clone);
  wrapper.appendChild(clone);

  // Create container positioned off-screen but still rendered
  // Using left: -9999px instead of visibility: hidden to ensure html2canvas can capture
  const container = document.createElement('div');
  container.style.cssText = `
    position: absolute;
    top: 0;
    left: -9999px;
    width: 650px;
    z-index: -9999;
    background-color: #ffffff;
    opacity: 1;
  `;
  container.appendChild(wrapper);
  document.body.appendChild(container);

  // Wait for styles to apply
  requestAnimationFrame(() => {
    setTimeout(() => {
      const opt = {
        margin: [10, 10, 10, 10],
        filename: `${filename.replace(/\s+/g, '_')}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          logging: false,
          width: 650,
          windowWidth: 650,
          x: 0,
          y: 0,
          scrollX: 0,
          scrollY: 0,
          backgroundColor: '#ffffff',
          allowTaint: true,
          removeContainer: false
        },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
      };

      html2pdf().set(opt).from(wrapper).save().then(() => {
        document.body.removeChild(container);
      }).catch((err: any) => {
        console.error("PDF Export failed:", err);
        if (document.body.contains(container)) {
          document.body.removeChild(container);
        }
      });
    }, 100); // Small delay to ensure all styles are applied
  });
};

export const exportToWord = async (title: string, content: string, elementId?: string) => {
  if (typeof docx === 'undefined') {
    alert("DOCX library not loaded");
    return;
  }

  // Helper function to convert SVG to PNG base64
  const svgToPng = async (svgElement: SVGElement): Promise<string | null> => {
    return new Promise((resolve) => {
      try {
        const svgData = new XMLSerializer().serializeToString(svgElement);
        const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(svgBlob);

        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const width = svgElement.getAttribute('width') ? parseInt(svgElement.getAttribute('width')!) : 400;
          const height = svgElement.getAttribute('height') ? parseInt(svgElement.getAttribute('height')!) : 300;
          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, width, height);
            ctx.drawImage(img, 0, 0, width, height);
            const dataUrl = canvas.toDataURL('image/png');
            URL.revokeObjectURL(url);
            resolve(dataUrl.split(',')[1]); // Return base64 without prefix
          } else {
            resolve(null);
          }
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          resolve(null);
        };
        img.src = url;
      } catch {
        resolve(null);
      }
    });
  };

  const paragraphs: any[] = [
    new docx.Paragraph({
      children: [
        new docx.TextRun({
          text: title,
          bold: true,
          size: 32,
          color: "0f766e"
        }),
      ],
      spacing: { after: 300 }
    }),
    new docx.Paragraph({
      children: [
        new docx.TextRun({
          text: "Generated by EduGenerator Pro",
          italics: true,
          size: 20,
          color: "6b7280"
        })
      ],
      spacing: { after: 400 }
    })
  ];

  // If elementId is provided, extract content with improved node processing
  if (elementId) {
    const element = document.getElementById(elementId);
    if (element) {
      // Find all SVG elements and convert them to images first
      const svgElements = element.querySelectorAll('svg');
      const svgImages: Map<SVGElement, string> = new Map();

      for (const svg of svgElements) {
        const pngBase64 = await svgToPng(svg as SVGElement);
        if (pngBase64) {
          svgImages.set(svg as SVGElement, pngBase64);
        }
      }

      // Helper function to extract all text from an element (including nested elements)
      const extractAllText = (node: Node): string => {
        let text = '';
        if (node.nodeType === Node.TEXT_NODE) {
          text += node.textContent || '';
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          const el = node as Element;
          // Skip script, style, and SVG elements
          if (el.tagName === 'SCRIPT' || el.tagName === 'STYLE' || el.tagName === 'svg' || el.tagName === 'SVG') {
            return '';
          }
          // Recursively get text from children
          for (const child of el.childNodes) {
            text += extractAllText(child);
          }
        }
        return text;
      };

      // Helper function to check if element is a block-level element
      const isBlockElement = (tagName: string): boolean => {
        const blockElements = ['DIV', 'P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'LI', 'TABLE', 'TR', 'SECTION', 'ARTICLE', 'HEADER', 'FOOTER', 'NAV', 'ASIDE', 'MAIN', 'BLOCKQUOTE', 'PRE', 'HR', 'UL', 'OL', 'DL', 'DD', 'DT', 'FIGCAPTION', 'FIGURE', 'ADDRESS'];
        return blockElements.includes(tagName.toUpperCase());
      };

      // Helper function to check if element is inline
      const isInlineElement = (tagName: string): boolean => {
        const inlineElements = ['SPAN', 'STRONG', 'B', 'I', 'EM', 'A', 'SMALL', 'MARK', 'CODE', 'SUB', 'SUP', 'LABEL'];
        return inlineElements.includes(tagName.toUpperCase());
      };

      // Process the DOM tree and create Word paragraphs
      const processElement = async (node: Node): Promise<void> => {
        if (node.nodeType === Node.TEXT_NODE) {
          // Skip whitespace-only text nodes
          const text = node.textContent?.trim();
          if (!text) return;
          return;
        }

        if (node.nodeType !== Node.ELEMENT_NODE) return;

        const el = node as Element;
        const tagName = el.tagName.toUpperCase();

        // Skip script, style elements
        if (tagName === 'SCRIPT' || tagName === 'STYLE') return;

        // Handle SVG elements - add as image
        if (tagName === 'SVG') {
          const pngData = svgImages.get(el as SVGElement);
          if (pngData) {
            try {
              paragraphs.push(new docx.Paragraph({
                children: [
                  new docx.ImageRun({
                    data: Uint8Array.from(atob(pngData), c => c.charCodeAt(0)),
                    transformation: { width: 400, height: 300 },
                    type: 'png'
                  })
                ],
                spacing: { before: 200, after: 200 }
              }));
            } catch (e) {
              console.error('Failed to add image to Word:', e);
            }
          }
          return; // Don't process SVG children
        }

        // Handle headings
        if (tagName.match(/^H[1-6]$/)) {
          const text = extractAllText(el).trim();
          if (text) {
            const headingLevel = parseInt(tagName[1]);
            const fontSize = 32 - (headingLevel - 1) * 2; // H1=32, H2=30, H3=28, etc.
            paragraphs.push(new docx.Paragraph({
              children: [new docx.TextRun({
                text,
                bold: true,
                size: fontSize,
                color: "0f766e"
              })],
              spacing: { before: 200, after: 100 }
            }));
          }
          return;
        }

        // Handle paragraphs
        if (tagName === 'P') {
          const text = extractAllText(el).trim();
          if (text) {
            paragraphs.push(new docx.Paragraph({
              children: [new docx.TextRun({
                text,
                size: 22
              })],
              spacing: { after: 150 }
            }));
          }
          return;
        }

        // Handle list items
        if (tagName === 'LI') {
          const text = extractAllText(el).trim();
          if (text) {
            paragraphs.push(new docx.Paragraph({
              children: [new docx.TextRun({
                text: `• ${text}`,
                size: 22
              })],
              spacing: { after: 80 }
            }));
          }
          return;
        }

        // Handle table cells
        if (tagName === 'TD' || tagName === 'TH') {
          const text = extractAllText(el).trim();
          if (text) {
            const isBold = tagName === 'TH';
            paragraphs.push(new docx.Paragraph({
              children: [new docx.TextRun({
                text,
                bold: isBold,
                size: 20
              })],
              spacing: { after: 50 }
            }));
          }
          return;
        }

        // Handle STRONG/B elements that are direct children
        if (tagName === 'STRONG' || tagName === 'B') {
          const text = extractAllText(el).trim();
          if (text) {
            paragraphs.push(new docx.Paragraph({
              children: [new docx.TextRun({
                text,
                bold: true,
                size: 22
              })],
              spacing: { after: 80 }
            }));
          }
          return;
        }

        // Handle DIV and other block elements - process children
        if (isBlockElement(tagName)) {
          // Check if this div has direct text content (not just in child elements)
          let hasDirectText = false;
          let directText = '';

          for (const child of el.childNodes) {
            if (child.nodeType === Node.TEXT_NODE) {
              const text = child.textContent?.trim();
              if (text) {
                hasDirectText = true;
                directText += text + ' ';
              }
            }
          }

          // If the div has direct text and no block-level children, extract all text
          if (hasDirectText) {
            const allText = extractAllText(el).trim();
            if (allText) {
              paragraphs.push(new docx.Paragraph({
                children: [new docx.TextRun({
                  text: allText,
                  size: 22
                })],
                spacing: { after: 100 }
              }));
            }
            return;
          }

          // Otherwise, check if all children are inline elements
          let allChildrenInline = true;
          for (const child of el.children) {
            if (!isInlineElement(child.tagName)) {
              allChildrenInline = false;
              break;
            }
          }

          if (allChildrenInline && el.children.length > 0) {
            const allText = extractAllText(el).trim();
            if (allText) {
              paragraphs.push(new docx.Paragraph({
                children: [new docx.TextRun({
                  text: allText,
                  size: 22
                })],
                spacing: { after: 100 }
              }));
            }
            return;
          }

          // Process block-level children recursively
          for (const child of el.childNodes) {
            await processElement(child);
          }
          return;
        }

        // Handle inline elements by extracting their text
        if (isInlineElement(tagName)) {
          const text = extractAllText(el).trim();
          if (text) {
            paragraphs.push(new docx.Paragraph({
              children: [new docx.TextRun({
                text,
                size: 22
              })],
              spacing: { after: 80 }
            }));
          }
          return;
        }

        // Default: process children for unknown elements
        for (const child of el.childNodes) {
          await processElement(child);
        }
      };

      // Start processing from the root element
      await processElement(element);
    }
  } else {
    // Fallback: process raw text content
    const textContent = content.replace(/<[^>]*>/g, '\n').replace(/\n\s*\n/g, '\n\n');
    const lines = textContent.split('\n');

    lines.forEach(line => {
      if (line.trim()) {
        if (line.includes('Subject:') || line.includes('Grade:') || line.includes('Duration:')) {
          paragraphs.push(new docx.Paragraph({
            children: [new docx.TextRun({ text: line, bold: true, size: 22 })],
            spacing: { after: 150 }
          }));
        } else if (line.trim().match(/^\d+\./)) {
          paragraphs.push(new docx.Paragraph({
            children: [new docx.TextRun({ text: line, bold: true, size: 22 })],
            spacing: { before: 200, after: 100 }
          }));
        } else {
          paragraphs.push(new docx.Paragraph({
            children: [new docx.TextRun({ text: line, size: 22 })],
            spacing: { after: 150 }
          }));
        }
      }
    });
  }

  const doc = new docx.Document({
    sections: [{
      properties: {},
      children: paragraphs
    }],
  });

  const blob = await docx.Packer.toBlob(doc);
  saveAs(blob, `${title.replace(/\s+/g, '_')}.docx`);
};

export const exportToHTML = (title: string, contentHtml: string) => {
  const fullHtml = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title}</title>
      <script src="https://cdn.tailwindcss.com"></script>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        body { font-family: 'Inter', sans-serif; max-width: 900px; margin: 0 auto; padding: 40px 20px; line-height: 1.6; color: #1f2937; background: #f9fafb; }
        .container { background: white; padding: 40px; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); }
        h1 { color: #0f766e; border-bottom: 3px solid #0f766e; padding-bottom: 12px; margin-bottom: 24px; font-size: 28px; font-weight: 700; }
        h2 { color: #0f766e; font-size: 22px; font-weight: 600; margin-top: 28px; margin-bottom: 16px; border-left: 4px solid #0f766e; padding-left: 12px; }
        h3 { color: #1f2937; font-size: 18px; font-weight: 600; margin-top: 20px; margin-bottom: 12px; }
        p { margin-bottom: 12px; }
        ul, ol { margin: 12px 0; padding-left: 24px; }
        li { margin-bottom: 6px; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
        th { background: #0f766e; color: white; padding: 12px 16px; text-align: left; font-weight: 600; }
        td { border: 1px solid #e5e7eb; padding: 12px 16px; }
        tr:nth-child(even) { background: #f9fafb; }
        .box { background: #f0fdfa; border: 1px solid #14b8a6; border-radius: 8px; padding: 16px; margin: 16px 0; }
        .note { background: #fffbeb; border-left: 4px solid #f59e0b; padding: 12px 16px; margin: 12px 0; }
        @media print {
          body { background: white; }
          .container { box-shadow: none; padding: 20px; }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>${title}</h1>
        ${contentHtml}
        <div class="note" style="margin-top: 40px; text-align: center; font-size: 14px; color: #6b7280;">
          Generated by EduGenerator Pro
        </div>
      </div>
    </body>
    </html>
  `;
  const blob = new Blob([fullHtml], { type: "text/html;charset=utf-8" });
  saveAs(blob, `${title.replace(/\s+/g, '_')}.html`);
};
