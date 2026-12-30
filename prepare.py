"""Verify the pre-signed APK and populate the source tree with the offline speech assets."""
import hashlib
import io
import re
from pathlib import Path
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parent
SHA = '9f90f1b13151d431ca647181bcb060dd16b79ded62f4f653ffadcf6825466a16'


def prepare():
    parts = ROOT / 'distribution' / '2.0.0'
    payload = b''.join((parts / ('part%02d' % i)).read_bytes() for i in range(9))
    if hashlib.sha256(payload).hexdigest() != SHA:
        raise SystemExit("Wrong APK digest. Check all nine parts.")
    out = ROOT / 'AryCat-2.0.0.apk'
    if out.exists() and out.read_bytes() != payload:
        raise SystemExit("Move the existing APK before continuing.")
    out.write_bytes(payload)
    with ZipFile(io.BytesIO(payload)) as apk:
        tracks = [name for name in apk.namelist()
                  if re.fullmatch(r'assets/voice/[fmdq]/[0-9a-f]{16}\.ogg', name)]
        if len(set(tracks)) != 1727:
            raise SystemExit("Voice pack incomplete.")
        for name in tracks:
            target = ROOT / name
            if not target.exists():
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_bytes(apk.read(name))
    print('Verified', out.name, SHA, 'and restored offline audio.')


if __name__ == '__main__':
    prepare()
