/* Discord Friends Backup — local DOM snapshot; no token or API. */
(async () => {
    if (window.discordFriendsBackup?.running) {
        return console.warn('Sběr už probíhá.');
    }

    const found = new Map();
    const selector = '[class*="peopleListItem"]';
    const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
    const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g,
        c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]);
    const first = document.querySelector(selector);
    if (!first) return console.error('Otevři Přátelé → Všichni a spusť skript znovu.');

    let el = first.parentElement;
    while (el && !(el.scrollHeight > el.clientHeight + 20 &&
        /auto|scroll/.test(getComputedStyle(el).overflowY))) {
        el = el.parentElement;
    }
    const initialTop = el?.scrollTop ?? 0;

    function collect() {
        for (const row of document.querySelectorAll(selector)) {
            const raw = row.getAttribute('data-list-item-id') ||
                row.querySelector('[data-list-item-id]')?.getAttribute('data-list-item-id') || '';
            const avatar = row.querySelector('img[src*="/avatars/"], img[src*="/embed/avatars/"]')?.src || '';
            const id = raw.match(/\d{17,20}/)?.[0] ||
                avatar.match(/\/avatars\/(\d{17,20})\//)?.[1] || '';
            const name = row.innerText.split('\n')[0]?.trim();
            if (!name) continue;
            const key = id || raw || name;
            found.set(key, { name, id, avatar });
        }
    }

    function status() {
        const friends = [...found.values()];
        const valid = friends.filter(f => f.id).length;
        return { celkem: friends.length, sID: valid, bezID: friends.length - valid };
    }

    const api = window.discordFriendsBackup = {
        running: true,
        status,
        save() {
            if (api.running) return console.warn('Sběr ještě probíhá.');
            const friends = [...found.values()];
            if (!friends.length) return console.error('Žádná data k uložení.');
            const cards = friends.map(f => {
                let avatar = '';
                try {
                    const u = new URL(f.avatar);
                    if (u.protocol === 'https:' && ['cdn.discordapp.com', 'media.discordapp.net', 'cdn.discordapp.net'].includes(u.hostname)) {
                        avatar = `<img src="${escapeHTML(u.href)}" alt="" loading="lazy" referrerpolicy="no-referrer">`;
                    }
                } catch {}
                return `<article>${avatar}<h2>${escapeHTML(f.name)}</h2><small>${escapeHTML(f.id || 'ID nezjištěno')}</small>${f.id ? `<a href="https://discord.com/users/${escapeHTML(f.id)}" target="_blank" rel="noopener noreferrer">Otevřít profil</a>` : ''}</article>`;
            }).join('\n');
            const html = `<!doctype html>
<html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Discord Friends Backup</title>
<style>
*{box-sizing:border-box}body{margin:0;padding:24px;background:#111214;color:#f2f3f5;font:16px system-ui,sans-serif}header,main{max-width:1200px;margin:auto}h1{margin-top:0}p,small{color:#b5bac1}input{width:100%;margin:12px 0 24px;padding:14px;background:#232428;color:white;border:1px solid #444;border-radius:10px;font:inherit}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:16px}article{min-width:0;background:#232428;border:1px solid #383a40;border-radius:14px;padding:20px;text-align:center;overflow-wrap:anywhere}article[hidden]{display:none}img{width:76px;height:76px;border-radius:50%;object-fit:cover}h2{font-size:18px}a{display:block;background:#5865f2;color:white;padding:10px;margin-top:12px;border-radius:8px;text-decoration:none}
</style></head><body><header><h1>Discord Friends Backup</h1><p>Celkem: ${friends.length} · S ID: ${status().sID} · Bez ID: ${status().bezID}</p><p>Vytvořeno: ${escapeHTML(new Date().toLocaleString('cs-CZ'))}</p><input id="search" type="search" placeholder="Vyhledat jméno nebo ID…" aria-label="Vyhledat přítele"></header><main>${cards}</main><script>document.getElementById('search').addEventListener('input',function(){const q=this.value.toLowerCase();document.querySelectorAll('article').forEach(a=>a.hidden=!a.textContent.toLowerCase().includes(q));});</script></body></html>`;
            const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
            const a = document.createElement('a');
            a.href = url;
            a.download = 'discord-friends-COMPLETE.html';
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            console.log('Soubor připraven ke stažení:', friends.length, 'přátel.');
        }
    };

    try {
        console.log('Záloha: zahajuji sběr. Nepřepínej stránku.');
        collect();
        if (el) {
            // Stejný směr a krok jako v původním úspěšném sběru.
            el.scrollTop = el.scrollHeight;
            await sleep(1000);
            for (let i = 0; i < 500; i++) {
                collect();
                if (i % 20 === 0) console.log('Zachyceno:', found.size);
                if (el.scrollTop <= 0) break;
                const before = el.scrollTop;
                el.scrollTop -= 60;
                await sleep(450);
                if (el.scrollTop === before) {
                    console.warn('Posun se zastavil. Ověř výsledný počet.');
                    break;
                }
            }
            collect();
            if (el.scrollTop > 0) console.warn('Seznam nebyl procházen až nahoru.');
        } else {
            console.warn('Posuvný seznam nenalezen; uloženy jsou jen načtené řádky.');
        }
        console.log('HOTOVO:', status());
        console.log('Porovnej počet s Discordem. Pro uložení: discordFriendsBackup.save()');
    } finally {
        api.running = false;
        if (el) el.scrollTop = initialTop;
    }
})();
