/* =====================================================================
   scorm.js · Genera en el navegador el paquete SCORM 1.2 de una actividad
   ---------------------------------------------------------------------
   Hace lo mismo que scorm/empaquetar_scorm.py (ver guía del paquete SCORM):
     1. Descarga los HTML de la actividad y scorm/scorm_bridge.js.
     2. Comprueba que cada HTML cumple el contrato SIM v1.
     3. Copia cada HTML como sco01.html, sco02.html… con el puente insertado
        en <!-- SIM:HOST_SLOT --> y su peso de nota (100/N, el último ajusta).
     4. Escribe imsmanifest.xml y lo comprime todo en un .zip.
   Necesita que la web se abra desde un servidor (GitHub Pages o
   «python -m http.server»): con file:// el navegador no deja leer archivos.
   ===================================================================== */
(function () {
  'use strict';

  const BRIDGE_URL = 'scorm/scorm_bridge.js';

  /* ---- Reparto de la nota: 2 decimales, el último ajusta la diferencia ---- */
  function equalWeights(n) {
    const base = Math.floor(10000 / n) / 100;
    const w = Array(n).fill(base);
    w[n - 1] = Math.round((100 - base * (n - 1)) * 100) / 100;
    return w;
  }

  const xml = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function cumpleContrato(src) {
    return /<meta\s+name="sim-contract"\s+content="1"/.test(src) && src.includes('<!-- SIM:HOST_SLOT -->');
  }

  function manifest(titulo, scos) {
    const id = Array.from(crypto.getRandomValues(new Uint8Array(6)), b => b.toString(16).padStart(2, '0')).join('');
    const items = scos.map(s => `      <item identifier="ITEM-${s.sco}" identifierref="RES-${s.sco}" isvisible="true">
        <title>${xml(s.titulo)}</title>
      </item>`).join('\n');
    const res = scos.map(s => `    <resource identifier="RES-${s.sco}" type="webcontent" adlcp:scormtype="sco" href="${s.sco}.html">
      <file href="${s.sco}.html"/>
      <dependency identifierref="RES-bridge"/>
    </resource>`).join('\n');
    return `<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="MANIFEST-${id}" version="1.0"
  xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"
  xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd http://www.imsglobal.org/xsd/imsmd_rootv1p2p1 imsmd_rootv1p2p1.xsd http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd">
  <metadata>
    <schema>ADL SCORM</schema>
    <schemaversion>1.2</schemaversion>
  </metadata>
  <organizations default="ORG-1">
    <organization identifier="ORG-1">
      <title>${xml(titulo)}</title>
${items}
    </organization>
  </organizations>
  <resources>
${res}
    <resource identifier="RES-bridge" type="webcontent" adlcp:scormtype="asset">
      <file href="scorm_bridge.js"/>
    </resource>
  </resources>
</manifest>
`;
  }

  /* ---- ZIP mínimo (deflate si el navegador lo permite; si no, sin comprimir) ---- */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u8) { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  async function deflate(u8) {
    if (typeof CompressionStream !== 'function') return null;
    try {
      const s = new Blob([u8]).stream().pipeThrough(new CompressionStream('deflate-raw'));
      return new Uint8Array(await new Response(s).arrayBuffer());
    } catch (e) { return null; }
  }
  async function zip(files) {
    const enc = new TextEncoder(), parts = [], central = [];
    const d = new Date();
    const time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    const date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    let offset = 0;
    for (const f of files) {
      const name = enc.encode(f.name), data = typeof f.data === 'string' ? enc.encode(f.data) : f.data;
      const crc = crc32(data), def = await deflate(data);
      const useDef = def && def.length < data.length, body = useDef ? def : data, method = useDef ? 8 : 0;
      const lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, method, true);
      lh.setUint16(10, time, true); lh.setUint16(12, date, true); lh.setUint32(14, crc, true);
      lh.setUint32(18, body.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, name.length, true); lh.setUint16(28, 0, true);
      parts.push(new Uint8Array(lh.buffer), name, body);
      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, method, true);
      ch.setUint16(12, time, true); ch.setUint16(14, date, true); ch.setUint32(16, crc, true); ch.setUint32(20, body.length, true); ch.setUint32(24, data.length, true);
      ch.setUint16(28, name.length, true); ch.setUint32(42, offset, true);
      central.push(new Uint8Array(ch.buffer), name);
      offset += 30 + name.length + body.length;
    }
    const csize = central.reduce((a, p) => a + p.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
    end.setUint32(12, csize, true); end.setUint32(16, offset, true);
    return new Blob([...parts, ...central, new Uint8Array(end.buffer)], { type: 'application/zip' });
  }

  async function getText(url) {
    const r = await fetch(url, { cache: 'no-cache' });
    if (!r.ok) throw new Error(`No se pudo leer ${url} (${r.status})`);
    return r.text();
  }

  /**
   * Crea el paquete. sims = [{ url, titulo }] en el orden de las pestañas.
   * Devuelve { blob, scos:[{sco,titulo,peso}] }.
   */
  async function crearPaquete(titulo, sims) {
    if (location.protocol === 'file:') {
      throw new Error('Para generar el paquete abre la web desde GitHub Pages o con un servidor local (python -m http.server). Abierta con doble clic, el navegador no deja leer los archivos.');
    }
    const [bridge, ...srcs] = await Promise.all([getText(BRIDGE_URL), ...sims.map(s => getText(s.url))]);
    const malos = sims.filter((s, i) => !cumpleContrato(srcs[i]));
    if (malos.length) throw new Error('No cumplen el contrato SIM v1: ' + malos.map(s => s.url.split('/').pop()).join(', '));
    const pesos = equalWeights(sims.length);
    const files = [], scos = [];
    sims.forEach((s, i) => {
      const sco = 'sco' + String(i + 1).padStart(2, '0');
      const tag = `<script src="scorm_bridge.js" data-weight="${pesos[i].toFixed(2)}" data-sco="${sco}"></script>`;
      files.push({ name: sco + '.html', data: srcs[i].replace('<!-- SIM:HOST_SLOT -->', tag) });
      scos.push({ sco, titulo: s.titulo, peso: pesos[i] });
    });
    files.unshift({ name: 'imsmanifest.xml', data: manifest(titulo, scos) });
    files.push({ name: 'scorm_bridge.js', data: bridge });
    return { blob: await zip(files), scos };
  }

  window.SCORM = { crearPaquete, equalWeights };
})();
