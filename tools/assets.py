"""Export and rebuild the V104 asset packs without converting image data."""
from pathlib import Path
from hashlib import sha256
from collections import defaultdict
import argparse, json, re

base = Path(__file__).resolve().parents[1]
packs = base / 'public/packs'
profiles = {'hd':'hd.json', 'mobile':'map.json'}

def digest(data):
    return sha256(data).hexdigest()[:14]

def image_type(data):
    if data[:4] == b'RIFF' and data[8:12] == b'WEBP':
        return '.webp'
    if data.startswith(b'\x89PNG\r\n\x1a\n'):
        return '.png'
    raise ValueError('Expected a WebP or PNG image')

def process(profile, action, pattern):
    path = base / 'src' / profiles[profile]
    manifest = json.loads(path.read_text(encoding='utf-8'))
    groups = defaultdict(list)
    ids = {}
    count = changed = 0
    for name, (w,h,group,offset,n,key) in manifest.items():
        if not re.fullmatch(r'assets/(?:[A-Za-z0-9_-]+/)*[\w.-]+\.(webp|png)',name) or not re.fullmatch('[a-f0-9]{14}',key):
            raise ValueError(name)
        if ids.setdefault(group,key) != key:
            raise ValueError(group)
        groups[key].append((offset,n,name))
    for key, members in groups.items():
        src = (packs / (key+'.bin')).read_bytes()
        if digest(src) != key:
            raise ValueError('Bad pack hash '+key)
        buf = bytearray()
        last = 0
        for off,n,name in sorted(members):
            if off < last or n <= 0 or off+n > len(src):
                raise ValueError(name)
            buf.extend(src[last:off])
            img = src[off:off+n]
            ext = image_type(img)
            # A few mobile PNG aliases actually contain WebP. Always use the real suffix.
            target = (base / 'artwork' / profile / name).with_suffix(ext)
            if pattern in name:
                count += 1
                if action == 'extract' and not target.exists():
                    target.parent.mkdir(parents=True,exist_ok=True)
                    with target.open('xb') as f:
                        f.write(img)
                if action == 'repack' and target.is_file():
                    new = target.read_bytes()
                    if image_type(new) != ext:
                        raise ValueError(str(target))
                    changed += int(img != new)
                    img = new
            manifest[name][3:5] = [len(buf),len(img)]
            buf.extend(img)
            last = off+n
        buf.extend(src[last:])
        new_key = digest(buf)
        if action == 'repack' and new_key != key:
            out = packs / (new_key+'.bin')
            if not out.exists():
                with out.open('xb') as f:
                    f.write(buf)
            if out.read_bytes() != buf:
                raise ValueError('Pack conflict '+new_key)
            for _,_,name in members:
                manifest[name][5] = new_key
    if not count:
        raise ValueError('No matching assets')
    if changed:
        tmp = path.with_suffix('.json.tmp')
        tmp.write_text(json.dumps(manifest,separators=(',',':')),encoding='utf-8')
        tmp.replace(path)
        print('Run python tools/build.py to refresh public/')
    print(profile, action, count, 'images,',len(groups),'packs,',changed,'changed')

if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('action',choices=['verify','extract','repack'])
    cli.add_argument('profile',nargs='?',choices=list(profiles))
    cli.add_argument('--only',default='',help='Substring in asset key, e.g. roof94')
    args = cli.parse_args()
    if args.action != 'verify' and not args.profile:
        cli.error('Specify hd or mobile')
    for p in ([args.profile] if args.profile else profiles):
        process(p,args.action,args.only)
