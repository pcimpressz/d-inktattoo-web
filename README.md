# d-inktattoo-web

A D-INK Tattoo Fest 2026 statikus weboldalának forrása (d-inktattoo.hu),
verziókezeléssel és FTP-s deploy pipeline-nal.

A repó gyökere a webroot tartalma: `index.html`, `style.css`, `script.js`,
`data.js`, `gallery-config.js`, `favicon.ico`, `assets/`.

## Folyamat

1. Változtatás a repóban (main ág).
2. **d-ink előnézet feltöltése** workflow → a tárhely `preview/` mappájába tölt:
   https://www.d-inktattoo.hu/preview/
3. Ellenőrzés az előnézeti linken.
4. **d-ink élesítés** workflow, `elesites` mód → a webrootba tölt.

Élesítés csak kézi indítással történik, push nem deployol.

## Szükséges titkok

Repo → Settings → Secrets and variables → Actions → *New repository secret*:

- `FTP_USER` – nethely FTP felhasználónév
- `FTP_PASSWORD` – nethely FTP jelszó

A host (`ftp.nethely.hu`) a workflow-kban van beégetve.

## Workflow-k

- `import-live.yml` – az élő oldal tükrözése a repóba (egyszeri eszköz, felülírás nélkül csak a hiányzó fájlokat pótolja).
- `deploy-preview.yml` – feltöltés a `preview/` mappába.
- `deploy-production.yml` – `ellenorzes` mód: csak listáz; `elesites` mód: feltölt a webrootba.
