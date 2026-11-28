#!/usr/bin/env python3
"""
empaquetar_scorm.py · Crea un paquete SCORM 1.2 para Moodle con N simuladores.

Cada simulador HTML es un SCO (una entrada en la estructura del paquete).
Al terminar todos sus bloques, el SCO queda "completed" y envía una puntuación
de 100/N (o el peso indicado), de modo que con todos completados la nota es 100.

Uso:
  python3 empaquetar_scorm.py -t "Título del paquete" -o paquete.zip \\
      sim1.html "sim2.html=Título del SCO 2" sim3.html

  - El orden de los argumentos es el orden de las pestañas.
  - "archivo=Título" fija el título de la pestaña; si no, se usa el <title> del HTML.
  - --pesos 20,30,50  reparte la nota a mano (debe sumar 100).
  - --puente RUTA     ruta de scorm_bridge.js (por defecto, junto a este script).

Requisito: cada HTML debe cumplir el contrato SIM v1:
  <meta name="sim-contract" content="1">  y el hueco  <!-- SIM:HOST_SLOT -->
"""
import argparse, html, os, re, sys, uuid, zipfile
from xml.sax.saxutils import escape

HERE = os.path.dirname(os.path.abspath(__file__))


def parse_args():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('-t', '--titulo', required=True, help='Título del paquete (organización SCORM)')
    ap.add_argument('-o', '--salida', required=True, help='Archivo .zip de salida')
    ap.add_argument('--pesos', help='Pesos separados por comas (suman 100)')
    ap.add_argument('--puente', default=os.path.join(HERE, 'scorm_bridge.js'))
    ap.add_argument('simuladores', nargs='+', help='archivo.html o archivo.html=Título')
    return ap.parse_args()


def equal_weights(n):
    base = int(10000 / n) / 100
    w = [base] * n
    w[-1] = round(100 - base * (n - 1), 2)
    return w


def main():
    a = parse_args()
    items = []
    for spec in a.simuladores:
        path, _, title = spec.partition('=')
        if not os.path.isfile(path):
            sys.exit(f'No existe: {path}')
        src = open(path, encoding='utf-8').read()
        if not re.search(r'<meta\s+name="sim-contract"\s+content="1"', src) or '<!-- SIM:HOST_SLOT -->' not in src:
            sys.exit(f'{path}: no cumple el contrato SIM v1 (falta <meta name="sim-contract" content="1"> o <!-- SIM:HOST_SLOT -->).')
        if not title:
            m = re.search(r'<title>(.*?)</title>', src, re.S)
            title = html.unescape(m.group(1)).strip() if m else os.path.basename(path)
        items.append((path, title, src))
    n = len(items)
    if a.pesos:
        weights = [float(x) for x in a.pesos.split(',')]
        if len(weights) != n or abs(sum(weights) - 100) > 0.01:
            sys.exit('--pesos debe tener un valor por simulador y sumar 100')
    else:
        weights = equal_weights(n)
    bridge = open(a.puente, encoding='utf-8').read()

    files = {'scorm_bridge.js': bridge}
    org_items, resources = [], []
    for i, ((path, title, src), w) in enumerate(zip(items, weights), 1):
        sco = f'sco{i:02d}'
        name = f'{sco}.html'
        tag = f'<script src="scorm_bridge.js" data-weight="{w:.2f}" data-sco="{sco}"></script>'
        files[name] = src.replace('<!-- SIM:HOST_SLOT -->', tag, 1)
        org_items.append(f'''      <item identifier="ITEM-{sco}" identifierref="RES-{sco}" isvisible="true">
        <title>{escape(title)}</title>
      </item>''')
        resources.append(f'''    <resource identifier="RES-{sco}" type="webcontent" adlcp:scormtype="sco" href="{name}">
      <file href="{name}"/>
      <dependency identifierref="RES-bridge"/>
    </resource>''')
        print(f'  {i}. {title}  ->  {name}  (puntuación al completar: {w:.2f})')
    resources.append('''    <resource identifier="RES-bridge" type="webcontent" adlcp:scormtype="asset">
      <file href="scorm_bridge.js"/>
    </resource>''')

    manifest = f'''<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="MANIFEST-{uuid.uuid4().hex[:12]}" version="1.0"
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
      <title>{escape(a.titulo)}</title>
{chr(10).join(org_items)}
    </organization>
  </organizations>
  <resources>
{chr(10).join(resources)}
  </resources>
</manifest>
'''
    files['imsmanifest.xml'] = manifest
    with zipfile.ZipFile(a.salida, 'w', zipfile.ZIP_DEFLATED) as z:
        z.writestr('imsmanifest.xml', manifest)
        for k, v in files.items():
            if k != 'imsmanifest.xml':
                z.writestr(k, v)
    print(f'Paquete creado: {a.salida}  ({n} SCO, suma de puntuaciones {sum(weights):.2f})')


if __name__ == '__main__':
    main()
