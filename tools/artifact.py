"""Tạo bản đăng web tĩnh từ public/: tách mỗi gói .bin thành từng ảnh gốc (giữ nguyên byte, không nén lại),
vì artifact chỉ nhận ảnh có đuôi thật. Không sửa src/ hay public/.
  python -X utf8 tools/artifact.py THU_MUC_RA [DA_CO.json]
DA_CO.json: {đường dẫn: sha256} các tệp đang có trên artifact; ảnh trùng nội dung thì dùng lại đường dẫn cũ, khỏi đăng lại."""
import json, re, shutil, sys
from collections import defaultdict
from hashlib import sha256
from pathlib import Path
base = Path(__file__).resolve().parents[1]; web = base / 'public'; out = Path(sys.argv[1]).resolve()
(out / 'a').mkdir(parents=True, exist_ok=True)
have = {v: k for k, v in json.loads(Path(sys.argv[2]).read_text(encoding='utf-8')).items()} if len(sys.argv) > 2 else {}
META = '<meta name="claude:search" content="Game hành động 2D đi ngang (side-scroller, chém kiếm) chạy trong trình duyệt, máy tính và điện thoại. Người chơi điều khiển một samurai đi qua rừng tre, cầu gỗ, sông có cá sấu, rồi vào đại sảnh đánh trùm và con chó khổng lồ. Hình vẽ tay kiểu hoạt hình, có menu chọn 6 màn.">'
names = {}; reused = set()
for folder, prof in (('mobile', 'map.json'), ('high', 'hd.json')):
    raw = (base / 'src' / prof).read_text(encoding='utf-8'); m = json.loads(raw); packs = {}; seq = defaultdict(int)
    for name, v in m.items():
        w, h, group, off, n, key = v
        if key not in packs: packs[key] = (web / 'packs' / (key + '.bin')).read_bytes()
        d = packs[key][off:off + n]
        ext = '.png' if d[:4] == b'\x89PNG' else '.webp' if d[:4] == b'RIFF' and d[8:12] == b'WEBP' else None
        assert ext and len(d) == n, name
        sha = sha256(d).hexdigest(); f = have.get(sha)
        if f: assert f.endswith(ext), f; reused.add(f)
        else:
            f = f'a/{sha[:6]}{ext}'; assert names.setdefault(f, sha) == sha, 'trùng tên ' + f
            (out / f).write_bytes(d)
        g = group.split('-')[0]; m[name] = [w, h, f'{g}-{seq[g]}', 0, n, f]; seq[g] += 1   # mỗi ảnh là một gói riêng, vẫn đúng nhóm tải
    js = (web / folder / 'play.js').read_text(encoding='utf-8')
    for a, b in ((raw, json.dumps(m, separators=(',', ':'))), ("fetch('packs/'+hashed[id]+'.bin'", "fetch(hashed[id]")):
        assert js.count(a) == 1, (folder, a[:60], js.count(a)); js = js.replace(a, b)
    (out / folder).mkdir(exist_ok=True); (out / folder / 'play.js').write_text(js, encoding='utf-8')
shutil.copytree(web / 'fonts', out / 'fonts', dirs_exist_ok=True)
html = (web / 'index.html').read_text(encoding='utf-8'); assert html.count('</title>') == 1
(out / 'index.html').write_text(html.replace('</title>', '</title>\n' + META), encoding='utf-8')
print(len(names), 'ảnh mới', sum((out / f).stat().st_size for f in names), 'byte; dùng lại', len(reused))
print('Tệp cũ không còn dùng:', *sorted(set(have.values()) - reused - {'index.html'}))
