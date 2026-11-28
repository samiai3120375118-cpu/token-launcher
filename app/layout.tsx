:root{--bg:#f3efe6;--card:#fff;--ink:#1d2433;--muted:#667085;--brand:#1f6f5c;--line:#d9d3c3;--bad:#b42318}
@media (prefers-color-scheme:dark){:root{--bg:#111a17;--card:#18241f;--ink:#e9efe9;--muted:#9bb0a5;--brand:#47c2a1;--line:#2a3b34;--bad:#ff8a7a}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,sans-serif}
.top{display:flex;align-items:center;gap:16px;padding:12px 20px;border-bottom:1px solid var(--line);flex-wrap:wrap}
.brand{font-weight:800;font-size:22px;color:var(--ink);text-decoration:none;margin-right:auto}
nav{display:flex;gap:14px}nav a{color:var(--ink)}
.net{font-size:13px;color:var(--muted);border:1px solid var(--line);padding:2px 8px;border-radius:8px}
main{max-width:560px;margin:24px auto;padding:0 16px 60px}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:20px;margin-bottom:18px}
h1{font-size:28px;margin:0 0 4px}h2{font-size:20px;margin:0 0 8px}
label{display:block;font-weight:600;margin:14px 0 4px}
input,textarea{width:100%;font:inherit;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink)}
.row{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.check{display:flex;gap:8px;align-items:center;font-weight:400;margin:10px 0}.check input{width:auto}
button.main{margin-top:16px;width:100%;padding:12px;font:700 16px system-ui;border:0;border-radius:10px;background:var(--brand);color:#fff;cursor:pointer}
button.main:disabled{opacity:.5;cursor:not-allowed}
.muted{color:var(--muted);font-size:14px}.err{color:var(--bad);font-weight:600;margin-top:10px}.ok{margin-top:10px;word-break:break-all}
