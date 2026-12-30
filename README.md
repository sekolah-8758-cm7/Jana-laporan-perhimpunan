# SJK(C) CHUNG HUA TATAU — JANA LAPORAN

## GitHub Pages
Upload the contents of this folder to the repository root. Keep `index.html`, `logo.png`, and `html2pdf.bundle.min.js` together.

## Current configuration
- School: SJK(C) CHUNG HUA TATAU
- Guru Besar: KATHERINE HII SUH YIING
- Drive folder: https://drive.google.com/drive/folders/1v13ATtM8b9QNmHMZgCGPOrkR5I8Ar67o
- Apps Script Web App: https://script.google.com/macros/s/AKfycbxSZF_VnQPxtQW_MQzBSpcKmv2xOou3Tm0D5niboIgH2QQsZpdU8dbx0YN-8_DYQ7SbRA/exec

## Apps Script backend
`Code.gs` is included for reference/redeployment. The existing Web App URL is already set in `index.html`.

Before deploying a backend from this source, open Apps Script > Project Settings > Script Properties and add:
- `ADMIN_PASSWORD`: set your administrator password (do not commit it to GitHub)
- `folderUrl`: https://drive.google.com/drive/folders/1v13ATtM8b9QNmHMZgCGPOrkR5I8Ar67o (optional; the same URL is already the code default)

The backend uses the configured folder without requiring public link-edit access. Make sure the school account that owns/runs the Web App has Editor access to the folder.

Deploy as Web app, execute as the school account. Access setting must permit the intended teachers to use it. Then ensure the deployed URL is the same as the URL configured in `index.html`.

## Important
The Settings password prompt in the browser is only a user-interface gate; do not treat a password embedded in public GitHub HTML as a secure secret. Backend `ADMIN_PASSWORD` must be stored in Script Properties.


PENTING - PEMBAIKAN PASSWORD DAN SENARAI STAF
1. Dalam Apps Script sekolah, gantikan kandungan Code.gs dengan Code.gs yang disertakan dalam ZIP ini.
2. Pilih fungsi setupSchoolConfig dan tekan Run sekali. Berikan kebenaran yang diminta.
3. Deploy > Manage deployments > Edit > Version: New version > Deploy.
4. Pastikan URL /exec yang digunakan dalam index.html ialah URL deployment sekolah yang sama.
5. Senarai 23 orang staf telah dimasukkan sebagai senarai awal. Selepas backend berjaya disambungkan, perubahan melalui Tetapan akan disimpan secara pusat.
