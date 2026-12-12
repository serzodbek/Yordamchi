
(() => {
  'use strict';

  if (window.OWNER) {
    window.OWNER.open();
    return;
  }

  const initData = window.Telegram?.WebApp?.initData || '';
  const root = document.createElement('div');
  root.id = 'yordamchi-owner';

  let data = null;

  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  }[c]));

  const api = async (name, extra = {}) => {
    const r = await fetch('/api/owner/' + name, {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({...extra, initData})
    });
    const result = await r.json();
    if (!r.ok || result.ok === false) {
      throw new Error(result.error || 'Xatolik yuz berdi');
    }
    return result;
  };

  const css = `
    #yordamchi-owner {
      position:fixed; inset:0; z-index:999999;
      overflow:auto; background:#080e18; color:#edf3ff;
      font:14px system-ui,sans-serif;
    }
    #yordamchi-owner * {box-sizing:border-box}
    #yordamchi-owner .wrap {
      max-width:850px; margin:auto; padding:16px;
    }
    #yordamchi-owner .head {
      display:flex; justify-content:space-between;
      align-items:center; margin-bottom:20px;
    }
    #yordamchi-owner h2 {font-size:21px;margin:0}
    #yordamchi-owner .muted {color:#94a3b8;font-size:12px}
    #yordamchi-owner .tabs {
      display:flex; gap:7px; overflow:auto;margin-bottom:15px;
    }
    #yordamchi-owner button {
      cursor:pointer; border:0; border-radius:10px;
      padding:11px 13px; background:#2469d8;color:white;
      font-weight:650;
    }
    #yordamchi-owner .tab {
      background:#172538;color:#cbd5e1;white-space:nowrap;
    }
    #yordamchi-owner .tab.active {background:#245bb2;color:white}
    #yordamchi-owner .card {
      background:#111c2b;border:1px solid #26374c;
      padding:15px;border-radius:14px;margin-bottom:12px;
    }
    #yordamchi-owner .grid {
      display:grid;grid-template-columns:repeat(2,1fr);gap:9px;
    }
    #yordamchi-owner .stat {
      background:#111c2b;padding:14px;border-radius:13px;
      border:1px solid #26374c;
    }
    #yordamchi-owner .stat b {display:block;font-size:23px;margin-top:8px}
    #yordamchi-owner input,
    #yordamchi-owner textarea,
    #yordamchi-owner select {
      display:block;width:100%;padding:12px;
      margin-top:6px;border-radius:9px;
      border:1px solid #34465e;background:#0b1420;
      color:white;font:inherit;
    }
    #yordamchi-owner textarea {min-height:85px;resize:vertical}
    #yordamchi-owner label {display:block;margin-top:14px}
    #yordamchi-owner .row {
      display:flex;justify-content:space-between;
      align-items:center;gap:10px;padding:12px 0;
      border-bottom:1px solid #29384a;
    }
    #yordamchi-owner .danger {background:#8c2938}
    #yordamchi-owner .secondary {background:#26384e}
    #yordamchi-owner .notice {
      background:#382d1b;color:#f5d99e;
      padding:12px;border-radius:10px;margin:12px 0;
    }
    #yordamchi-owner .hidden {display:none}
    @media(min-width:600px) {
      #yordamchi-owner .grid {grid-template-columns:repeat(4,1fr)}
    }
  `;

  root.innerHTML = `
    <style>${css}</style>
    <div class="wrap">
      <div class="head">
        <div>
          <h2>👑 Ega paneli</h2>
          <div class="muted">Yordamchi bot boshqaruvi</div>
        </div>
        <button class="secondary" id="close">✕</button>
      </div>

      <div class="tabs">
        <button class="tab active" data-page="home">Umumiy</button>
        <button class="tab" data-page="settings">Sozlamalar</button>
        <button class="tab" data-page="groups">Guruhlar</button>
        <button class="tab" data-page="broadcast">Xabar</button>
      </div>

      <main id="content">Yuklanmoqda...</main>
    </div>
  `;

  document.body.appendChild(root);

  const $ = id => root.querySelector('#' + id);
  const number = n => Number(n || 0).toLocaleString('uz-UZ');

  function renderHome() {
    const s = data.stats || {};
    $('content').innerHTML = `
      <div class="grid">
        ${stat('Foydalanuvchilar',s.users)}
        ${stat('Bugun qo‘shilgan',s.users_today)}
        ${stat('Guruhlar',s.groups)}
        ${stat('Kanallar',s.channels)}
        ${stat('Jami a’zolar',s.members)}
        ${stat('PRO',s.pro)}
        ${stat('Referallar',s.refs)}
        ${stat('Bugungi spam',s.spam_today)}
      </div>
      <div class="card" style="margin-top:12px">
        <h3>Tizim holati</h3>
        <div class="row">
          <span>Doimiy xotira</span>
          <b>${data.volume ? 'Ulangan' : 'Ulanmagan'}</b>
        </div>
        <div class="row">
          <span>Bloklaganlar</span>
          <b>${number(s.blocked)}</b>
        </div>
        <div class="row">
          <span>Avto xabar akkauntlari</span>
          <b>${number(s.ah?.acc)}</b>
        </div>
      </div>
    `;
  }

  function stat(name, value) {
    return `<div class="stat">
      <span class="muted">${esc(name)}</span>
      <b>${number(value)}</b>
    </div>`;
  }

  const labels = {
    bot_name:'Bot nomi',
    txt_force:'Majburiy obuna xabari',
    txt_wel:'Xush kelibsiz xabari',
    txt_join_ok:'Qabul qilingan zayavka',
    txt_join_wait:'Kutilayotgan zayavka',
    txt_captcha:'Captcha xabari'
  };

  function renderSettings() {
    const s = data.settings || {};

    $('content').innerHTML = `
      <div class="card">
        <h3>Bot sozlamalari</h3>
        ${Object.entries(labels).map(([key,label]) => `
          <label>${label}
            ${key === 'bot_name'
              ? `<input id="f-${key}" value="${esc(s[key] || '')}">`
              : `<textarea id="f-${key}">${esc(s[key] || '')}</textarea>`
            }
          </label>
        `).join('')}

        <label>Imkoniyatlar (har biri yangi qatorda)
          <textarea id="f-features">${esc(
            Array.isArray(s.features) ? s.features.join('\n') : ''
          )}</textarea>
        </label>

        <button id="save">Saqlash</button>
      </div>

      <div class="card">
        <h3>Video qo‘llanmalar</h3>
        ${(data.videos || []).map(v => `
          <div class="row">
            <span>${esc(v.t)}</span>
            <b>${v.has ? 'Yuklangan' : 'Mavjud emas'}</b>
          </div>
        `).join('')}
      </div>
    `;

    $('save').onclick = async () => {
      const settings = {};
      for (const key of Object.keys(labels)) {
        settings[key] = $('f-' + key).value;
      }

      settings.features = $('f-features').value
        .split('\n').map(x => x.trim()).filter(Boolean);

      try {
        $('save').disabled = true;
        await api('save',{settings});
        data = await api('state');
        renderSettings();
        alert('Sozlamalar saqlandi!');
      } catch(e) {
        alert(e.message);
        $('save').disabled = false;
      }
    };
  }

  function renderGroups() {
    const groups = data.groups || [];

    $('content').innerHTML = `
      <div class="card">
        <h3>Guruhlar va kanallar (${groups.length})</h3>
        ${groups.length ? groups.map(g => `
          <div class="row">
            <div style="min-width:0;flex:1">
              <b>${esc(g.name)}</b>
              <div class="muted">
                ${esc(g.type)} · ${number(g.mem)} a’zo
              </div>
            </div>
            <div>
              <button class="danger"
                data-leave="${esc(g.id)}"
                ${!g.active ? 'disabled' : ''}>
                Chiqarish
              </button>
            </div>
          </div>
        `).join('') : '<p>Guruhlar mavjud emas.</p>'}
      </div>
    `;

    root.querySelectorAll('[data-leave]').forEach(btn => {
      btn.onclick = async () => {
        if (!confirm('Botni ushbu guruhdan chiqarasizmi?')) return;
        try {
          await api('leave',{gid:Number(btn.dataset.leave)});
          data = await api('state');
          renderGroups();
          alert('Bajarildi!');
        } catch(e) {
          alert(e.message);
        }
      };
    });
  }

  function renderBroadcast() {
    $('content').innerHTML = `
      <div class="card">
        <h3>Ommaviy xabar yuborish</h3>

        <div class="notice">
          Yuborishdan oldin qabul qiluvchilarni tekshiring.
        </div>

        <label>Qabul qiluvchilar
          <select id="target">
            <option value="users">Foydalanuvchilar</option>
            <option value="groups">Faol guruhlar</option>
          </select>
        </label>

        <label>Xabar matni
          <textarea id="message" maxlength="3500"
            placeholder="Xabarni yozing..."></textarea>
        </label>

        <button id="send">Yuborishni boshlash</button>
      </div>
    `;

    $('send').onclick = async () => {
      const text = $('message').value.trim();
      const target = $('target').value;

      if (!text) return alert('Xabar matnini kiriting.');

      if (!confirm('Xabar yuborilsinmi?')) return;

      try {
        $('send').disabled = true;
        await api('broadcast',{text,target});
        alert('Xabar yuborish boshlandi!');
      } catch(e) {
        alert(e.message);
      } finally {
        $('send').disabled = false;
      }
    };
  }

  function show(page) {
    root.querySelectorAll('.tab').forEach(btn => {
      btn.classList.toggle('active',btn.dataset.page === page);
    });

    if (page === 'settings') renderSettings();
    else if (page === 'groups') renderGroups();
    else if (page === 'broadcast') renderBroadcast();
    else renderHome();
  }

  async function open() {
    root.classList.remove('hidden');

    $('content').textContent = 'Ma’lumotlar yuklanmoqda...';

    try {
      data = await api('state');
      show('home');
    } catch(e) {
      $('content').innerHTML = `
        <div class="notice">${esc(e.message)}</div>
        <button id="retry">Qayta urinish</button>
      `;
      $('retry').onclick = open;
    }
  }

  function close() {
    root.classList.add('hidden');
  }

  root.querySelectorAll('.tab').forEach(btn => {
    btn.onclick = () => show(btn.dataset.page);
  });

  $('close').onclick = close;

  window.OWNER = {open,close};
})();
