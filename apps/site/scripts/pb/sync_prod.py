#!/usr/bin/env python3
"""Sync products + projects from local PB → prod PB via curl."""
import json, subprocess, sys, os, tempfile

LOCAL = "http://localhost:8092"
PROD  = "https://admin.istokmebel.by"
EMAIL = "istok-mebel@mail.ru"
PASS  = "CNJEd0Itsh4gqHu3Pg"

SKIP = {"id","collectionId","collectionName","created","updated","expand"}

def curl(*args, data=None, method=None):
    cmd = ["curl","-s","--compressed"]
    if method:
        cmd += ["-X", method]
    if data is not None:
        cmd += ["-H","Content-Type: application/json","-d", json.dumps(data, ensure_ascii=False)]
    cmd += list(args)
    r = subprocess.run(cmd, capture_output=True, text=True)
    return json.loads(r.stdout)

def auth(base, email, password):
    r = curl(f"{base}/api/collections/_superusers/auth-with-password",
             data={"identity": email, "password": password})
    return r["token"]

def get_all(base, token, collection):
    r = curl(f"{base}/api/collections/{collection}/records?perPage=100",
             "-H", f"Authorization: {token}")
    return r["items"]

def find_in_prod(prod_token, collection, slug):
    import urllib.parse
    f = urllib.parse.quote(f'slug="{slug}"')
    r = curl(f"{PROD}/api/collections/{collection}/records?filter={f}&perPage=1",
             "-H", f"Authorization: {prod_token}")
    items = r.get("items", [])
    return items[0]["id"] if items else None

def upsert(prod_token, collection, payload, existing_id=None):
    if existing_id:
        r = curl(f"{PROD}/api/collections/{collection}/records/{existing_id}",
                 "-H", f"Authorization: {prod_token}",
                 method="PATCH", data=payload)
    else:
        r = curl(f"{PROD}/api/collections/{collection}/records",
                 "-H", f"Authorization: {prod_token}",
                 method="POST", data=payload)
    return r

def upload_photos(prod_token, collection, record_id, photo_field, local_id, filenames):
    if not filenames:
        return 0
    cmd = ["curl","-s","-X","PATCH",
           f"{PROD}/api/collections/{collection}/records/{record_id}",
           "-H", f"Authorization: {prod_token}"]
    tmpfiles = []
    for fname in filenames:
        url = f"{LOCAL}/api/files/{collection}/{local_id}/{fname}"
        tmp = os.path.join(tempfile.gettempdir(), f"pbsync_{fname}")
        result = subprocess.run(["curl","-s","-o",tmp, url], capture_output=True)
        if result.returncode == 0 and os.path.exists(tmp) and os.path.getsize(tmp) > 0:
            cmd += ["-F", f"{photo_field}=@{tmp}"]
            tmpfiles.append(tmp)
        else:
            print(f" ⚠dl({fname})", end="", flush=True)
    if not tmpfiles:
        return 0
    cmd += ["--max-time", "120"]
    out = subprocess.run(cmd, capture_output=True, text=True)
    for t in tmpfiles:
        try: os.unlink(t)
        except: pass
    if not out.stdout.strip():
        print(" ⚠upload-timeout", end="")
        return 0
    try:
        resp = json.loads(out.stdout)
    except Exception:
        print(f" ⚠bad-json({out.stdout[:60]})", end="")
        return 0
    ph = resp.get(photo_field, [])
    return len(ph) if isinstance(ph, list) else (1 if ph else 0)

def sync_collection(local_token, prod_token, collection, photo_field, multi_photo):
    print(f"\n── {collection} {'─'*30}")
    records = get_all(LOCAL, local_token, collection)
    print(f"Local: {len(records)} records")

    for rec in records:
        slug = rec.get("slug", "?")
        print(f"  {slug}: ", end="", flush=True)

        payload = {k: v for k, v in rec.items()
                   if k not in SKIP | {photo_field} and v is not None and v != ""}

        existing_id = find_in_prod(prod_token, collection, slug)
        resp = upsert(prod_token, collection, payload, existing_id)

        if "id" not in resp:
            print(f"ERR {resp.get('message','')} {json.dumps(resp.get('data',{}))[:120]}")
            continue

        record_id = resp["id"]
        print("updated" if existing_id else "created", end="", flush=True)

        photos = rec.get(photo_field, [])
        if isinstance(photos, str) and photos:
            photos = [photos]
        elif not isinstance(photos, list):
            photos = []

        if photos:
            n = upload_photos(prod_token, collection, record_id, photo_field, rec["id"], photos)
            if n:
                print(f" +{n}📷", end="")
        print("")

def main():
    print("Authenticating...")
    local_token = auth(LOCAL, EMAIL, PASS)
    print(f"✓ local ({LOCAL})")
    prod_token = auth(PROD, EMAIL, PASS)
    print(f"✓ prod  ({PROD})")

    sync_collection(local_token, prod_token, "products", "photos", True)
    sync_collection(local_token, prod_token, "projects", "photo",  False)

    print("\n✓ Sync complete")

main()
