#!/usr/bin/env python3
"""Print package name, version, SDK levels, permissions and SHA-256 of an APK.

Usage:  python tools/apk-info.py path/to/app.apk
Uses only the Python standard library. It reads AndroidManifest.xml from the APK;
it does NOT validate the signing certificate (use Android's apksigner for that).
"""
import sys, zipfile, struct, hashlib, os
def parse_axml(data):
    # minimal Android binary XML parser: returns first START_TAG attrs per element
    assert struct.unpack('<H', data[:2])[0] == 3
    pos = 8
    strings = []
    out = []
    while pos < len(data):
        t, hs, sz = struct.unpack('<HHI', data[pos:pos+8])
        if t == 0x0001:
            cnt, sc, flags, sstart, _ = struct.unpack('<IIIII', data[pos+8:pos+28])
            offs = struct.unpack('<%dI' % cnt, data[pos+28:pos+28+4*cnt])
            base = pos + sstart
            utf8 = flags & 0x100
            for o in offs:
                p = base + o
                if utf8:
                    l = data[p]; p += 1 if l < 0x80 else 2
                    l2 = data[p]; p += 1
                    if l2 & 0x80: l2 = ((l2 & 0x7f) << 8) | data[p]; p += 1
                    strings.append(data[p:p+l2].decode('utf8', 'replace'))
                else:
                    l = struct.unpack('<H', data[p:p+2])[0]
                    strings.append(data[p+2:p+2+l*2].decode('utf-16le', 'replace'))
        elif t == 0x0102:
            _line, _cm, nsi, namei, astart, asize, acount = struct.unpack('<IIiiHHH', data[pos+8:pos+8+22])
            name = strings[namei] if namei >= 0 else ''
            attrs = {}
            ap = pos + 16 + astart
            for i in range(acount):
                ans, an, raw, vsz, _r, vt, vd = struct.unpack('<iiiHBBI', data[ap:ap+20])
                key = strings[an] if an >= 0 else ''
                if vt == 3: val = strings[raw]
                elif vt == 0x10: val = vd
                elif vt == 0x12: val = bool(vd)
                elif vt == 1: val = '@res:0x%08x' % vd
                else: val = vd
                attrs[key] = val
                ap += 20
            out.append((name, attrs))
        pos += sz
    return out
p = sys.argv[1]
z = zipfile.ZipFile(p)
m = parse_axml(z.read('AndroidManifest.xml'))
man = [a for n, a in m if n == 'manifest'][0]
app = [a for n, a in m if n == 'application']
uses = [a for n, a in m if n == 'uses-sdk']
perms = [a.get('name') for n, a in m if n == 'uses-permission']
raw = open(p, 'rb').read()
print('file        :', os.path.basename(p))
print('size bytes  :', len(raw))
print('sha256      :', hashlib.sha256(raw).hexdigest().upper())
print('package     :', man.get('package'))
print('versionName :', man.get('versionName'))
print('versionCode :', man.get('versionCode'))
print('uses-sdk    :', uses[0] if uses else None)
print('app label   :', app[0].get('label') if app else None, '| icon:', app[0].get('icon') if app else None)
print('debuggable  :', app[0].get('debuggable') if app else None)
print('permissions :', perms)
print('v2/v3 sig block magic present:', b'APK Sig Block 42' in raw)
print('v1 META-INF sig files:', [n for n in z.namelist() if n.startswith('META-INF/') and n.endswith(('.RSA','.DSA','.EC','.SF'))])
