#!/usr/bin/env python3
"""
Supabase bağlantı URI'sini bu becerinin beklediği connections.json'a çevirir.

KULLANIM:
  python .claude/skills/postgres/setup-connection.py "postgresql://KULLANICI:ŞİFRE@HOST:PORT/postgres"

NEDEN AYRI BİR BETİK: URI'yi elle JSON'a bölmek, şifrenin yanlış alana
düşmesi ya da özel karakterlerin (@ : / #) kaçırılmaması yüzünden sessizce
yanlış bağlanmakla sonuçlanıyor. Burada ayrıştırma ve URL çözme
yapılıyor, dosya da 600 haklarıyla yazılıyor.

ŞİFRE EKRANA BASILMAZ.
"""
import json, sys, os, stat
from pathlib import Path
from urllib.parse import urlparse, unquote

if len(sys.argv) != 2:
    print(__doc__)
    sys.exit(1)

u = urlparse(sys.argv[1].strip())
if u.scheme not in ("postgres", "postgresql"):
    print("HATA: URI 'postgresql://' ile başlamalı.")
    sys.exit(1)
if not (u.hostname and u.username and u.password):
    print("HATA: URI'de kullanıcı, şifre veya sunucu eksik.")
    sys.exit(1)

cfg = {
    "databases": [
        {
            "name": "supabase",
            "description": "İZ koçluk takip uygulaması — öğrenci, ödev, hizmet, finans, denetim tabloları",
            "host": u.hostname,
            "port": u.port or 5432,
            "database": (u.path or "/postgres").lstrip("/") or "postgres",
            "user": unquote(u.username),
            "password": unquote(u.password),
            "sslmode": "require",
        }
    ]
}

out = Path(__file__).parent / "connections.json"
out.write_text(json.dumps(cfg, indent=2, ensure_ascii=False), encoding="utf-8")
try:
    os.chmod(out, stat.S_IRUSR | stat.S_IWUSR)
except OSError:
    pass

d = cfg["databases"][0]
print("Yazıldı:", out)
print(f"  sunucu   : {d['host']}:{d['port']}")
print(f"  veritabanı: {d['database']}")
print(f"  kullanıcı : {d['user']}")
print("  şifre    : (kaydedildi, ekrana basılmadı)")
