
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
  `;

  // Recursively clean all nodes for PDF rendering
  const cleanNode = (node: Element) => {
    if (node instanceof HTMLElement) {
      // Reset overflow and sizing
      node.style.overflow = 'visible';
      node.style.maxHeight = 'none';
      node.style.height = 'auto';
      node.style.boxSizing = 'border-box';

      // Ensure text is visible and wraps
      node.style.wordWrap = 'break-word';
      node.style.overflowWrap = 'break-word';
      node.style.whiteSpace = 'normal';
      node.style.color = '#000000';

      // Remove classes that cause issues
      node.classList.remove('bg-teal-50', 'bg-gray-50', 'shadow-sm', 'shadow-lg', 'shadow', 'border', 'overflow-y-auto', 'overflow-x-auto', 'overflow-hidden');

      // Handle grid layouts - keep as block with proper spacing
      const computed = window.getComputedStyle(node);
      if (computed.display === 'grid') {
        const gridCols = computed.gridTemplateColumns;
        const colCount = gridCols.split(' ').length;

        // Convert grid to simple block layout for PDF
        node.style.display = 'block';
        node.style.width = '100%';

        // Style grid children to display inline or stacked
        Array.from(node.children).forEach((child, index) => {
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
      }

      // Ensure table cells wrap text properly
      if (node.tagName === 'TD' || node.tagName === 'TH') {
        node.style.wordBreak = 'break-word';
        node.style.whiteSpace = 'normal';
        node.style.padding = '8px';
        node.style.verticalAlign = 'top';
      }

      // Ensure headings are visible
      if (['H1', 'H2', 'H3', 'H4'].includes(node.tagName)) {
        node.style.color = '#0f766e';
        node.style.marginTop = '16px';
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

  // Create container off-screen
  const container = document.createElement('div');
  container.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 650px;
    visibility: hidden;
    z-index: -9999;
    background-color: #ffffff;
  `;
  container.appendChild(wrapper);
  document.body.appendChild(container);

  // Wait for styles to apply
  requestAnimationFrame(() => {
    const opt = {
      margin: [10, 10, 10, 10],
      filename: `${filename.replace(/\s+/g, '_')}.pdf`,
      image: { type: 'jpeg', quality: 0.95 },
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
        backgroundColor: '#ffffff'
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

  // If elementId is provided, extract content with SVG handling
  if (elementId) {
    const element = document.getElementById(elementId);
    if (element) {
      // Find all SVG elements and convert them to images
      const svgElements = element.querySelectorAll('svg');
      const svgImages: Map<SVGElement, string> = new Map();

      for (const svg of svgElements) {
        const pngBase64 = await svgToPng(svg as SVGElement);
        if (pngBase64) {
          svgImages.set(svg as SVGElement, pngBase64);
        }
      }

      // Process the element, handling text and images
      const processNode = async (node: Node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          const text = node.textContent?.trim();
          if (text) {
            // Check parent for styling hints
            const parent = node.parentElement;
            const isHeading = parent?.tagName?.match(/^H[1-6]$/);
            const isBold = parent?.tagName === 'STRONG' || parent?.tagName === 'B';

            paragraphs.push(new docx.Paragraph({
              children: [new docx.TextRun({
                text,
                bold: !!isHeading || !!isBold,
                size: isHeading ? 28 : 22
              })],
              spacing: { after: 100 }
            }));
          }
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          const el = node as Element;

          // Handle SVG elements - add as image
          if (el.tagName === 'svg' || el.tagName === 'SVG') {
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

          // Skip script and style elements
          if (el.tagName === 'SCRIPT' || el.tagName === 'STYLE') return;

          // Recursively process children
          for (const child of el.childNodes) {
            await processNode(child);
          }
        }
      };

      await processNode(element);
    }
  } else {
    // Fallback: process raw text content
    const textContent = content.replace(/<[^>]*>/g, '\n').replace(/\n\s*\n/g, '\n\n');
    const lines = textContent.split('\n');

    lines.forEach(line => {
      if (line.trim()) {
        if (line.includes('Subject:') || line.includes('Grade:') || line.includes('Duration:')) {
          paragraphs.push(new docx.Paragraph({
            children: [new docx.TextRun({ text: line, bold: true })],
            spacing: { after: 150 }
          }));
        } else if (line.trim().match(/^\d+\./)) {
          paragraphs.push(new docx.Paragraph({
            children: [new docx.TextRun({ text: line, bold: true })],
            spacing: { before: 200, after: 100 }
          }));
        } else {
          paragraphs.push(new docx.Paragraph({
            children: [new docx.TextRun(line)],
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
