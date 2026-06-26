// Rasterize the circuit SVG to a PNG data URL so a vision model can SEE what was built and adjust
// (BUILD_SPEC: the model sees the rendered result, not just text). Best-effort; returns null on failure.
export async function captureCircuitPng(svg: SVGSVGElement | null, scale = 1.2): Promise<string | null> {
  if (!svg) return null;
  try {
    const vb = svg.viewBox.baseVal;
    const w = vb && vb.width ? vb.width : svg.clientWidth || 800;
    const h = vb && vb.height ? vb.height : svg.clientHeight || 500;

    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', String(w));
    clone.setAttribute('height', String(h));

    const serialized = new XMLSerializer().serializeToString(clone);
    const svgUrl = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(serialized)))}`;

    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('svg load failed'));
      img.src = svgUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = '#FDFBF5';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

export function netlistsDiffer(a: { parts: unknown[]; nets: unknown[] }, b: { parts: unknown[]; nets: unknown[] }): boolean {
  return JSON.stringify({ p: a.parts, n: a.nets }) !== JSON.stringify({ p: b.parts, n: b.nets });
}
