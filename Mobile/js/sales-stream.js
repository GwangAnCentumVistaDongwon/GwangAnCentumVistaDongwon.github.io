(function () {
  const blocks = Array.from(document.querySelectorAll('.biz-sub-block[data-src]'));
  const aside = document.getElementById('mAside');
  const backdrop = document.getElementById('bizAsideBackdrop');
  const menuBtn = document.querySelector('.biz-fixed-header .menu_btn');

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

  function stripDisclaimer(root) {
    if (!root) return;
    root
      .querySelectorAll(
        'footer, .footer, .sub_f, .pharases, .disclaimer, .caution, .notice_txt, .route_menu, .header, aside, .m_fixed_wrap'
      )
      .forEach((el) => el.remove());

    const disclaimerRe =
      /※|제작과정상|변경될 수 있|오류가 있을 수|CG\s*및\s*그림|실제와\s*차이|견본주택|인·?허가|유의하시기|홍보용|소구의\s*자료/;

    root.querySelectorAll('dl').forEach((dl) => {
      const txt = (dl.textContent || '').trim();
      if (txt && disclaimerRe.test(txt)) dl.remove();
    });
  }

  function refreshImageMaps(slot) {
    if (!window.jQuery || typeof window.jQuery.fn.rwdImageMaps !== 'function') return;
    const $imgs = window.jQuery(slot).find('img[usemap]');
    if (!$imgs.length) return;
    $imgs.each(function () {
      this.removeAttribute('data-rwd-image-maps-initialized');
    });
    $imgs.rwdImageMaps();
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
      const content = doc.querySelector('.container') || doc.body;
      if (!content) throw new Error('EMPTY');

      stripDisclaimer(content);
      slot.innerHTML = content.innerHTML;

      slot.querySelectorAll('map area[href*=".pdf"], map area[href*="adobe.com"]').forEach((area) => {
        area.setAttribute('target', '_blank');
        area.setAttribute('rel', 'noopener noreferrer');
      });

      const img = slot.querySelector('img[usemap]');
      if (img && !img.complete) {
        img.addEventListener('load', () => refreshImageMaps(slot), { once: true });
      }
      refreshImageMaps(slot);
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