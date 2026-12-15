# Print Receiver: scan a QR code, send files, print

Customers scan a QR code, upload any file (Word, PDF, Excel, PowerPoint, photos…), choose copies, paper size, colour and sides, and get a 4-letter claim code. You see every job on the admin page and print it from there.

| Page | Who uses it | What it does |
|---|---|---|
| `/` (index.html) | Customers (opened by the QR) | Upload files + print options, shows claim code |
| `/admin.html` | You | Password-protected print queue: open, print, download, delete. Auto-refreshes every 15 s with a sound for new jobs |
| `/qr.html` | You | Printable A4 poster with the QR code for your site |

Files are stored **privately** in Vercel Blob. Customers can only upload; only the admin password can list, open or delete files.

---

## Deploy to Vercel (about 10 minutes)

### 1. Put the project on GitHub
Upload this whole folder as a new GitHub repo (you can skip `node_modules`).
Or use the CLI from this folder: `npm i -g vercel` then `vercel`.

### 2. Import into Vercel
Vercel dashboard → **Add New → Project** → pick the repo → **Deploy**.
No build settings are needed (Framework preset: **Other**).

### 3. Create the file storage
In the project: **Storage → Create Database → Blob**.
- Choose **Private** access (important: customers' documents should not be public).
- Connect it to this project. Vercel adds `BLOB_READ_WRITE_TOKEN` automatically.

### 4. Set your admin password
**Settings → Environment Variables**, add:

| Name | Value |
|---|---|
| `ADMIN_PASSWORD` | a strong password only you know |
| `MAX_FILE_MB` | optional, default `50` (if you change it, also change `MAX_MB` in index.html) |

Then **Deployments → ⋯ → Redeploy** so the new variables take effect.

### 5. Add your domain (optional)
**Settings → Domains** → add e.g. `print.yourshop.com` and follow the DNS instructions.

### 6. Print the QR poster
Open `https://YOUR-DOMAIN/qr.html`, type your shop name, click **Print poster**.
The QR points to whatever domain you open the poster from, so open it from your final domain.

---

## Daily use
1. Keep `https://YOUR-DOMAIN/admin.html` open on the shop computer.
2. New jobs beep and show up with the customer's code, name, options and notes.
3. **Print**: PDFs and images open the print dialog directly. Word / Excel / PowerPoint files download; open them and press **Ctrl+P**.
4. When the customer claims it, click **Done · delete** so files don't pile up (and storage stays free).

## Files
```
index.html          customer upload page
admin.html          print queue
qr.html             QR poster
api/upload.js       issues upload tokens (files go straight from phone → Blob, no 4.5 MB limit)
api/jobs.js         lists / deletes jobs (admin only)
api/file.js         streams a private file to the admin page (admin only)
api/_auth.js        admin password check
vendor/             bundled browser libraries (@vercel/blob client, qrcode)
```

## Notes
- Vercel Blob's free tier has storage and transfer limits; deleting finished jobs keeps you well inside them.
- Customers can add `?shop=Your%20Shop` to the link (the QR poster does this for you) to show your shop name on the upload page.
