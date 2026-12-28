(function () {
  const blocks = Array.from(document.querySelectorAll('.biz-sub-block[data-src]'));
  const aside = document.getElementById('mAside');
  const backdrop = document.getElementById('bizAsideBackdrop');
  const menuBtn = document.querySelector('.biz-fixed-header .menu_btn');

  const VR_URLS = {
    '59C': 'https://xn--hc0bq2kuvj34cq4b2zgs8cp43a36a.com/vtour_publish3/tour1.html',
    '84A': 'https://xn--hc0bq2kuvj34cq4b2zgs8cp43a36a.com/vtour_publish3/tour2.html',
  };

  function setAsideState(open) {
    if (!aside) return;
    aside.classList.toggle('open', open);
    aside.classList.toggle('active', open);
    aside.setAttribute('aria-hidden', String(!open));
    if (backdrop) {
      backdrop.classList.toggle('is-open', open);
      backdrop.setAttribute('aria-hidden', String(!open));
    }
    if (menuBtn) {
      menuBtn.setAttribute('aria-expanded', String(open));
    }
    document.documentElement.style.overflow = open ? 'hidden' : '';
  }

  function scrollToBlock(id) {
    const target = document.getElementById(id);
    if (!target) return;
    const y = target.getBoundingClientRect().top + window.scrollY - 104;
    window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
  }

  function isProtectedUnitEl(el) {
    if (!el) return false;
    if (el.closest('iframe, [data-vr], [class*="vr"], [id*="vr"], [class*="tab"], [class*="type_btn"]')) {
      return true;
    }
    const href = (el.getAttribute('href') || '').toLowerCase();
    const onclick = (el.getAttribute('onclick') || '').toLowerCase();
    return /vr|tour|360|pano|unit|type/.test(href + ' ' + onclick);
  }

  function stripDisclaimer(root) {
    if (!root) return;
    root
      .querySelectorAll(
        'footer, .footer, .sub_f, .pharases, .disclaimer, .caution, .notice_txt, .route_menu, .header, aside, .m_fixed_wrap'
      )
      .forEach((el) => {
        if (!isProtectedUnitEl(el)) el.remove();
      });

    const disclaimerRe =
      /※|제작과정상|변경될 수 있|오류가 있을 수|CG\s*및\s*그림|실제와\s*차이|견본주택|인·?허가|유의하시기|홍보용|소구의\s*자료/;

    root.querySelectorAll('dl').forEach((dl) => {
      if (isProtectedUnitEl(dl)) return;
      const txt = (dl.textContent || '').trim();
      if (txt && disclaimerRe.test(txt)) dl.remove();
    });

    root.querySelectorAll('p, div, span, li, dt, dd').forEach((el) => {
      if (isProtectedUnitEl(el)) return;
      const txt = (el.textContent || '').trim();
      if (!txt) return;
      if (
        txt.length <= 260 &&
        disclaimerRe.test(txt) &&
        el.querySelectorAll('table, img, iframe, button, a').length === 0
      ) {
        el.remove();
      }
    });
  }

  function mountVrIframe(slot, typeKey) {
    const url = VR_URLS[typeKey] || VR_URLS['59C'];
    const wrap = slot.querySelector('.vr_frame_wrap');
    if (!wrap) return;

    slot.querySelectorAll('.vr_fallback_bar').forEach((el) => el.remove());

    let iframe = wrap.querySelector('iframe');
    if (!iframe) {
      iframe = document.createElement('iframe');
      iframe.allow = 'fullscreen; xr-spatial-tracking; gyroscope; accelerometer';
      iframe.setAttribute('allowfullscreen', '');
      iframe.style.cssText =
        'position:absolute;inset:0;width:100%;height:100%;border:0;display:block;';
      wrap.appendChild(iframe);
    }

    iframe.title = `${typeKey} E모델하우스 VR`;
    // 동일 URL 재클릭이 아니면 src만 교체 (about:blank 초기화 제거)
    if (iframe.dataset.vrUrl !== url) {
      iframe.dataset.vrUrl = url;
      iframe.src = url;
    }
  }

  function bindVrTabs(slot) {
    const tabList = slot.querySelector('ul.tab');
    if (!tabList || tabList.dataset.vrBound === '1') return;
    tabList.dataset.vrBound = '1';

    const items = Array.from(tabList.querySelectorAll('li')).filter((li) =>
      li.querySelector('a[href*="vr.php"]')
    );
    if (!items.length) return;

    const getType = (li) => {
      const a = li.querySelector('a');
      const t = (li.textContent || '').toUpperCase();
      const h = (a?.getAttribute('href') || '').toLowerCase();
      return t.includes('84') || h.includes('vr.php-1') || h.includes('cate=02') ? '84A' : '59C';
    };

    const activate = (targetLi) => {
      const typeKey = getType(targetLi);
      items.forEach((li) => {
        const on = li === targetLi;
        li.classList.toggle('active', on);
        li.classList.toggle('on', on);
        const a = li.querySelector('a');
        a?.classList.toggle('active', on);
        a?.classList.toggle('on', on);
      });
      mountVrIframe(slot, typeKey);
    };

    const onSelect = (e) => {
      const li = e.target.closest('li');
      if (!li || !tabList.contains(li)) return;
      const a = li.querySelector('a[href*="vr.php"]');
      if (!a) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      activate(li);
    };

    tabList.addEventListener('click', onSelect, true);

    const initial = items.find((li) => li.classList.contains('active')) || items[0];
    activate(initial);
  }

  function bindStreamTabs(slot) {
    if (slot.querySelector('ul.tab a[href*="vr.php"]')) return;

    const tabs = Array.from(slot.querySelectorAll('ul.tab > li[rel]'));
    const contents = Array.from(slot.querySelectorAll('.tab-content'));
    if (!tabs.length || !contents.length) return;

    function activateTab(rel) {
      tabs.forEach((li) => {
        const active = li.getAttribute('rel') === rel;
        li.classList.toggle('active', active);
        li.classList.toggle('on', active);
      });
      contents.forEach((panel) => {
        panel.style.display = panel.id === rel ? 'block' : 'none';
      });
    }

    const initialRel =
      tabs.find((li) => li.classList.contains('active'))?.getAttribute('rel') ||
      tabs[0].getAttribute('rel');
    activateTab(initialRel);

    tabs.forEach((li) => {
      li.addEventListener('click', (e) => {
        e.preventDefault();
        const rel = li.getAttribute('rel');
        if (rel) activateTab(rel);
      });
    });
  }

  function bindUnitTypeButtons(slot) {
    if (slot.dataset.typeBound === '1') return;
    slot.dataset.typeBound = '1';

    slot.addEventListener('click', (e) => {
      const btn = e.target.closest('button, a, li');
      if (!btn || !slot.contains(btn)) return;

      const href = btn.getAttribute('href') || '';
      if (btn.closest('ul.tab') && /vr\.php/i.test(href)) return;

      const isVrLink =
        btn.tagName === 'A' &&
        (btn.target === '_blank' || /vr|tour|360|pano/i.test(href));
      if (isVrLink) return;

      const text = (btn.textContent || '').trim();
      if (href.startsWith('#') || /59|74|84|타입|type/i.test(text + ' ' + href)) {
        const group = btn.closest('ul, .tab_wrap, .btn_wrap, .type_box') || slot;
        group.querySelectorAll('.active, .on, .is-active').forEach((el) => {
          el.classList.remove('active', 'on', 'is-active');
        });
        btn.classList.add('active', 'on');
        if (btn.parentElement && btn.parentElement.tagName === 'LI') {
          btn.parentElement.classList.add('active', 'on');
        }
        if (href.startsWith('#')) {
          e.preventDefault();
          const target = slot.querySelector(href);
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }
    });
  }

  async function loadBlock(block) {
    const slot = block.querySelector('[data-slot]');
    const src = block.dataset.src;
    if (!slot || !src) return;

    slot.innerHTML =
      '<div style="padding:28px;text-align:center;color:#64748b;font-size:18px;">불러오는 중...</div>';

    try {
      const res = await fetch(src, { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const html = await res.text();
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const content =
        doc.querySelector('#fullpage, .sub_wrap, .container, main') ||
        doc.body;
      if (!content) throw new Error('EMPTY');

      stripDisclaimer(content);
      slot.innerHTML = content.innerHTML;
      content.querySelectorAll('style').forEach((s) => s.remove());

      bindVrTabs(slot);
      bindStreamTabs(slot);
      bindUnitTypeButtons(slot);
    } catch (err) {
      slot.innerHTML =
        '<div style="padding:24px;text-align:center;color:#991b1b;font-size:18px;">로드 실패: ' +
        src +
        ' (' +
        err.message +
        ')</div>';
    }
  }

  blocks.forEach(loadBlock);

  const LEGACY_TO_STREAM = {
  'business.php.html': 'business-stream.html#biz-sec-0',
  'brand.php.html': 'business-stream.html#biz-sec-1',
  'position.php.html': 'business-stream.html#biz-sec-2',
  'premium.php.html': 'business-stream.html#biz-sec-3',
  'location.php.html': 'business-stream.html#biz-sec-4',
  'cpx_layout.php.html': 'complex-stream.html#cpx-sec-0',
  'no_layout.php.html': 'complex-stream.html#cpx-sec-1',
  'community.php.html': 'complex-stream.html#cpx-sec-2',
  'system.php.html': 'complex-stream.html#cpx-sec-3',
  'agreement.php.html': 'complex-stream.html#cpx-sec-4',
  'unitplan.php.html': 'unitplan-stream.html#unit-sec-0',
  'vr.php.html': 'unitplan-stream.html#unit-sec-1',
  'interior.php.html': 'unitplan-stream.html#unit-sec-2',
  'finishing.php.html': 'unitplan-stream.html#unit-sec-3',
  'member_rec_anc.php.html': 'sales-stream.html#sales-sec-0',
  'news.php.html': 'news-stream.html#news-sec-0',
  'promotion.php.html': 'news-stream.html#news-sec-1',
  'winner.php.html': 'news-stream.html#news-sec-2',
};

// 1) 사이드메뉴 구형 링크 인터셉트
document.addEventListener(
  'click',
  (e) => {
    const link = e.target.closest('#mAside a[href]');
    if (!link) return;
    const href = (link.getAttribute('href') || '').trim();
    const mapped = LEGACY_TO_STREAM[href];
    if (!mapped) return;

    const [targetPage, targetHash] = mapped.split('#');
    const currentPage = (location.pathname.split('/').pop() || '').toLowerCase();
    e.preventDefault();
    e.stopImmediatePropagation();
    setAsideState(false);

    if (currentPage === targetPage.toLowerCase() && targetHash) {
      setTimeout(() => scrollToBlock(targetHash), 120);
    } else {
      location.href = mapped;
    }
  },
  true
);

// 2) 해시로 스트림 진입 시 섹션 이동
window.addEventListener('load', () => {
  const hashId = (location.hash || '').replace(/^#/, '');
  if (!hashId) return;
  setTimeout(() => scrollToBlock(hashId), 350);
});

  document.addEventListener(
    'click',
    (e) => {
      const openTrigger = e.target.closest('.biz-fixed-header .menu_btn');
      if (openTrigger) {
        e.preventDefault();
        e.stopImmediatePropagation();
        setAsideState(!aside?.classList.contains('open'));
        return;
      }

      const closeTrigger = e.target.closest('#mAside .m_close_btn');
      if (closeTrigger) {
        e.preventDefault();
        e.stopImmediatePropagation();
        setAsideState(false);
        return;
      }

      if (backdrop && e.target === backdrop) {
        setAsideState(false);
        return;
      }

      const sectionLink = e.target.closest('#mAside .sub-menu a[data-target]');
      if (sectionLink) {
        e.preventDefault();
        e.stopImmediatePropagation();
        const targetId = sectionLink.dataset.target;
        setAsideState(false);
        setTimeout(() => scrollToBlock(targetId), 120);
        return;
      }

      const subGroupToggle = e.target.closest('#mAside .aside_inner > li > a');
      if (subGroupToggle) {
        const li = subGroupToggle.parentElement;
        const nextSub = li?.nextElementSibling;
        if (nextSub && nextSub.classList.contains('sub-menu')) {
          e.preventDefault();
          e.stopImmediatePropagation();
          const isOpen = li.classList.contains('active');
          li.classList.toggle('active', !isOpen);
          nextSub.style.display = isOpen ? 'none' : 'block';
        }
      }
    },
    true
  );

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && aside?.classList.contains('open')) {
      setAsideState(false);
    }
  });
})();