/* =========================================================
   faq-editor.js  —  ویرایشگر سوال‌وجواب + تب‌ها برای پنل محصولات
   در هر دو صفحه‌ی product-form.html و products.html استفاده می‌شود.
   ========================================================= */
(function (global) {
  'use strict';

  var PH = '{نام محصول}';

  var CSS = `
  .tabs-bar{display:flex;gap:6px;background:var(--surface-alt);border:1px solid var(--border);border-radius:10px;padding:4px}
  .tab-btn{flex:1;border:none;background:none;padding:9px 12px;border-radius:8px;font-weight:700;font-size:12.5px;color:var(--ink-soft);font-family:inherit;cursor:pointer}
  .tab-btn.active{background:var(--turq-deep);color:#fff}
  .tab-pane{display:none;flex-direction:column;gap:16px}
  .tab-pane.active{display:flex}

  .fq-check{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:700;color:var(--ink-soft);cursor:pointer;margin-bottom:12px}
  .fq-check input{accent-color:var(--turq);width:16px;height:16px}

  .fq-wrap{display:flex;flex-direction:column;gap:10px}
  .fq-top{display:flex;align-items:center;justify-content:space-between;font-size:12px;color:var(--ink-soft)}
  .fq-top b{font-size:13px;color:var(--ink)}
  .fq-note{font-size:11px;color:var(--ink-faint);line-height:1.8}
  .fq-sec{border:1px solid var(--border);border-radius:10px;background:#fff;overflow:hidden}
  .fq-sec-head{width:100%;display:flex;align-items:center;gap:10px;padding:12px 14px;background:var(--surface-alt);border:none;font-family:inherit;font-size:13px;font-weight:800;color:var(--ink);cursor:pointer;text-align:right}
  .fq-sec-title{flex:1}
  .fq-count{font-size:11px;font-weight:700;color:var(--turq-darker);background:var(--turq-pale);padding:2px 9px;border-radius:20px}
  .fq-chev{transition:transform .15s;color:var(--ink-faint);font-size:16px;line-height:1}
  .fq-sec.open .fq-chev{transform:rotate(-90deg)}
  .fq-sec-body{display:none;padding:12px 14px 14px;flex-direction:column;gap:14px}
  .fq-sec.open .fq-sec-body{display:flex}
  .fq-q{display:flex;flex-direction:column;gap:6px;padding-bottom:12px;border-bottom:1px dashed var(--border)}
  .fq-q:last-of-type{border-bottom:none}
  .fq-q-head{display:flex;align-items:flex-start;gap:8px}
  .fq-q-text{flex:1;font-size:12.5px;font-weight:700;color:var(--ink);line-height:1.8}
  .fq-icon-btn{flex:none;width:28px;height:28px;border-radius:7px;border:1px solid var(--border);background:var(--surface-alt);color:var(--ink-soft);cursor:pointer;font-size:13px;line-height:1;font-family:inherit}
  .fq-icon-btn:hover{border-color:var(--turq);color:var(--turq-deep)}
  .fq-icon-btn.danger:hover{border-color:var(--red);color:var(--red)}
  .fq-q-edit{display:none;flex-direction:column;gap:6px;background:var(--gold-pale);border-radius:8px;padding:10px}
  .fq-q-edit.open{display:flex}
  .fq-input,.fq-ans{width:100%;background:var(--surface-alt);border:1px solid var(--border);border-radius:8px;padding:9px 11px;font-size:12.5px;color:var(--ink);outline:none;font-family:inherit}
  .fq-ans{min-height:76px;resize:vertical;line-height:1.8}
  .fq-input:focus,.fq-ans:focus{border-color:var(--turq);background:#fff}
  .fq-hint{font-size:10.5px;color:var(--ink-soft)}
  .fq-link{background:none;border:none;color:var(--turq-deep);font-size:11.5px;font-weight:700;cursor:pointer;padding:0;font-family:inherit;align-self:flex-start}
  .fq-add{align-self:flex-start;background:var(--turq-pale);color:var(--turq-darker);border:1px dashed var(--turq);border-radius:8px;padding:8px 14px;font-size:12px;font-weight:700;cursor:pointer;font-family:inherit}
  .fq-newform{display:none;flex-direction:column;gap:8px;background:var(--turq-pale);border-radius:10px;padding:12px}
  .fq-newform.open{display:flex}
  .fq-row{display:flex;gap:8px}
  .fq-btn{border:none;border-radius:8px;padding:8px 16px;font-size:12px;font-weight:700;cursor:pointer;font-family:inherit}
  .fq-btn.primary{background:var(--turq-deep);color:#fff}
  .fq-btn.ghost{background:#fff;color:var(--ink-soft);border:1px solid var(--border)}
  .fq-msg{font-size:12px;color:var(--ink-faint);padding:14px;text-align:center}
  .fq-msg.err{color:var(--red)}
  `;

  function injectCss() {
    if (document.getElementById('fq-style')) return;
    var s = document.createElement('style');
    s.id = 'fq-style';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function fill(t, name) { return String(t || '').split(PH).join(name); }
  function fa(n) { return Number(n).toLocaleString('fa-IR'); }

  /* ---------------- tabs ---------------- */
  function showTab(scope, name) {
    scope.querySelectorAll('.tab-btn').forEach(function (b) {
      b.classList.toggle('active', b.dataset.tab === name);
    });
    scope.querySelectorAll('.tab-pane').forEach(function (p) {
      p.classList.toggle('active', p.dataset.pane === name);
    });
  }
  function initTabs(scope) {
    scope.querySelectorAll('.tab-btn').forEach(function (b) {
      b.addEventListener('click', function () { showTab(scope, b.dataset.tab); });
    });
  }

  /* ---------------- bank loader ---------------- */
  var bankPromise = null;
  function loadBank(apiBase) {
    if (!bankPromise) {
      bankPromise = fetch(apiBase + '/faq-bank/')
        .then(function (r) { if (!r.ok) throw new Error('bank'); return r.json(); })
        .then(function (d) { return d.sections || []; })
        .catch(function (e) { bankPromise = null; throw e; });
    }
    return bankPromise;
  }

  /* ---------------- editor ---------------- */
  function mount(root, opts) {
    opts = opts || {};
    injectCss();

    var st = {
      sections: [], answers: {}, overrides: {}, custom: [],
      open: {}, raw: [], loaded: false, failed: false
    };

    function nm() {
      var v = '';
      try { v = (opts.getName && opts.getName()) || ''; } catch (e) {}
      return v || 'نام محصول';
    }

    function ingest(items) {
      st.answers = {}; st.overrides = {}; st.custom = [];
      (items || []).forEach(function (it) {
        if (!it || !it.id) return;
        if (String(it.id).indexOf('custom-') === 0) {
          st.custom.push({ id: it.id, section: it.section, question: it.question || '', answer: it.answer || '' });
        } else {
          if (it.answer) st.answers[it.id] = it.answer;
          if (it.question) st.overrides[it.id] = it.question;
        }
      });
      // تنها جواب پیش‌فرض (سوال ۲۸) اگر خالی بود پر می‌شود
      st.sections.forEach(function (sec) {
        sec.questions.forEach(function (q) {
          if (q.default_answer && !st.answers[q.id]) st.answers[q.id] = q.default_answer;
        });
      });
    }

    function findBank(id) {
      for (var i = 0; i < st.sections.length; i++) {
        var qs = st.sections[i].questions;
        for (var j = 0; j < qs.length; j++) if (qs[j].id === id) return qs[j];
      }
      return null;
    }
    function findCustom(id) {
      for (var i = 0; i < st.custom.length; i++) if (st.custom[i].id === id) return st.custom[i];
      return null;
    }
    function filled(s) { return String(s || '').trim().length > 0; }

    function labelFor(id) {
      var c = findCustom(id);
      var raw = c ? c.question : (st.overrides[id] || (findBank(id) || {}).text || '');
      return fill(raw, nm());
    }

    /* ---- render ---- */
    function qHtml(id, rawText, answer, isCustom) {
      return '' +
        '<div class="fq-q" data-id="' + esc(id) + '">' +
          '<div class="fq-q-head">' +
            '<span class="fq-q-text" data-id="' + esc(id) + '"></span>' +
            '<button type="button" class="fq-icon-btn fq-edit" data-id="' + esc(id) + '" title="ویرایش متن این سوال (فقط برای همین محصول)">✎</button>' +
            (isCustom ? '<button type="button" class="fq-icon-btn danger fq-del" data-id="' + esc(id) + '" title="حذف این سوال">✕</button>' : '') +
          '</div>' +
          '<div class="fq-q-edit" data-id="' + esc(id) + '">' +
            '<input class="fq-input fq-qinput" data-id="' + esc(id) + '" value="' + esc(rawText) + '">' +
            '<div class="fq-hint">عبارت ' + esc(PH) + ' را نگه دار تا خودکار با اسم محصول جایگزین شود. این تغییر فقط روی همین محصول اثر دارد.</div>' +
            (isCustom ? '' : '<button type="button" class="fq-link fq-reset" data-id="' + esc(id) + '">بازگردانی متن اصلی سوال</button>') +
          '</div>' +
          '<textarea class="fq-ans" data-id="' + esc(id) + '" placeholder="جواب را اینجا بنویس… (اختیاری)">' + esc(answer) + '</textarea>' +
        '</div>';
    }

    function render() {
      if (st.failed) {
        root.innerHTML = '<div class="fq-msg err">خطا در دریافت لیست سوال‌ها. صفحه را رفرش کن.</div>';
        return;
      }
      if (!st.loaded) {
        root.innerHTML = '<div class="fq-msg">در حال بارگذاری سوال‌ها…</div>';
        return;
      }
      var html = '<div class="fq-wrap">' +
        '<div class="fq-top"><b>سوال و جواب‌های محصول</b><span class="fq-total"></span></div>' +
        '<div class="fq-note">همه‌ی فیلدها اختیاری‌اند. سوالی که جوابش خالی بماند در سایت نمایش داده نمی‌شود. اسم محصول خودکار در سوال‌ها قرار می‌گیرد.</div>';

      st.sections.forEach(function (sec) {
        var isOpen = !!st.open[sec.key];
        html += '<div class="fq-sec' + (isOpen ? ' open' : '') + '" data-sec="' + esc(sec.key) + '">' +
          '<button type="button" class="fq-sec-head" data-sec="' + esc(sec.key) + '">' +
            '<span class="fq-sec-title">' + esc(sec.title) + '</span>' +
            '<span class="fq-count" data-sec="' + esc(sec.key) + '"></span>' +
            '<span class="fq-chev">‹</span>' +
          '</button>' +
          '<div class="fq-sec-body">';
        sec.questions.forEach(function (q) {
          html += qHtml(q.id, st.overrides[q.id] || q.text, st.answers[q.id] || '', false);
        });
        st.custom.filter(function (c) { return c.section === sec.key; }).forEach(function (c) {
          html += qHtml(c.id, c.question, c.answer, true);
        });
        html += '<button type="button" class="fq-add" data-sec="' + esc(sec.key) + '">+ افزودن سوال جدید به این بخش</button>' +
          '<div class="fq-newform" data-sec="' + esc(sec.key) + '">' +
            '<input class="fq-input fq-new-q" placeholder="متن سوال جدید (می‌توانی از ' + esc(PH) + ' استفاده کنی)">' +
            '<textarea class="fq-ans fq-new-a" placeholder="جواب این سوال…"></textarea>' +
            '<div class="fq-row">' +
              '<button type="button" class="fq-btn primary fq-newsave" data-sec="' + esc(sec.key) + '">افزودن</button>' +
              '<button type="button" class="fq-btn ghost fq-newcancel" data-sec="' + esc(sec.key) + '">انصراف</button>' +
            '</div>' +
          '</div>' +
          '</div></div>';
      });
      html += '</div>';
      root.innerHTML = html;
      updateLabels();
      updateCounts();
    }

    function updateLabels() {
      root.querySelectorAll('.fq-q-text').forEach(function (el) {
        el.textContent = labelFor(el.dataset.id);
      });
    }

    function updateCounts() {
      var total = 0, done = 0;
      st.sections.forEach(function (sec) {
        var n = sec.questions.length, d = 0;
        sec.questions.forEach(function (q) { if (filled(st.answers[q.id])) d++; });
        st.custom.forEach(function (c) {
          if (c.section === sec.key) { n++; if (filled(c.answer)) d++; }
        });
        total += n; done += d;
        var badge = root.querySelector('.fq-count[data-sec="' + sec.key + '"]');
        if (badge) badge.textContent = fa(d) + ' از ' + fa(n);
      });
      var t = root.querySelector('.fq-total');
      if (t) t.textContent = fa(done) + ' جواب از ' + fa(total) + ' سوال';
    }

    /* ---- events ---- */
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b || !root.contains(b)) return;
      var id = b.dataset.id, sec = b.dataset.sec;

      if (b.classList.contains('fq-sec-head')) {
        var box = b.closest('.fq-sec');
        box.classList.toggle('open');
        st.open[sec] = box.classList.contains('open');
      } else if (b.classList.contains('fq-edit')) {
        var ed = root.querySelector('.fq-q-edit[data-id="' + id + '"]');
        if (ed) ed.classList.toggle('open');
      } else if (b.classList.contains('fq-reset')) {
        delete st.overrides[id];
        render();
      } else if (b.classList.contains('fq-del')) {
        st.custom = st.custom.filter(function (c) { return c.id !== id; });
        render();
      } else if (b.classList.contains('fq-add')) {
        var f = root.querySelector('.fq-newform[data-sec="' + sec + '"]');
        if (f) { f.classList.add('open'); var qi = f.querySelector('.fq-new-q'); if (qi) qi.focus(); }
        b.style.display = 'none';
      } else if (b.classList.contains('fq-newcancel')) {
        render();
      } else if (b.classList.contains('fq-newsave')) {
        var form = root.querySelector('.fq-newform[data-sec="' + sec + '"]');
        var q = form.querySelector('.fq-new-q').value.trim();
        var a = form.querySelector('.fq-new-a').value.trim();
        if (!q || !a) {
          alert('هم متن سوال و هم جواب را بنویس.');
          return;
        }
        st.custom.push({
          id: 'custom-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
          section: sec, question: q, answer: a
        });
        st.open[sec] = true;
        render();
      }
    });

    root.addEventListener('input', function (e) {
      var el = e.target, id = el.dataset ? el.dataset.id : null;
      if (!id) return;
      var c = findCustom(id);
      if (el.classList.contains('fq-ans')) {
        if (c) c.answer = el.value; else st.answers[id] = el.value;
        updateCounts();
      } else if (el.classList.contains('fq-qinput')) {
        if (c) {
          c.question = el.value;
        } else {
          var orig = (findBank(id) || {}).text || '';
          if (el.value.trim() === orig || !el.value.trim()) delete st.overrides[id];
          else st.overrides[id] = el.value;
        }
        updateLabels();
      }
    });

    /* ---- public api ---- */
    function setItems(items) {
      st.raw = items || [];
      if (st.loaded) { ingest(st.raw); render(); }
    }
    function getItems() {
      // اگر لیست سوال‌ها لود نشده، داده‌ی قبلی را دست‌نخورده برمی‌گردانیم تا چیزی پاک نشود
      if (!st.loaded) return st.raw;
      var out = [];
      st.sections.forEach(function (sec) {
        sec.questions.forEach(function (q) {
          var a = String(st.answers[q.id] || '').trim();
          var o = String(st.overrides[q.id] || '').trim();
          if (a || o) out.push({ id: q.id, question: o, answer: a });
        });
      });
      st.custom.forEach(function (c) {
        var q = String(c.question || '').trim(), a = String(c.answer || '').trim();
        if (q && a) out.push({ id: c.id, section: c.section, question: q, answer: a });
      });
      return out;
    }
    function reset() { setItems([]); }
    function refreshName() { if (st.loaded) updateLabels(); }

    render();
    loadBank(opts.apiBase).then(function (sections) {
      st.sections = sections;
      st.loaded = true;
      ingest(st.raw);
      render();
    }).catch(function () {
      st.failed = true;
      render();
    });

    return { setItems: setItems, getItems: getItems, reset: reset, refreshName: refreshName };
  }

  global.FaqEditor = { mount: mount, initTabs: initTabs, showTab: showTab };
})(window);
