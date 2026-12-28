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

  function stripNoise(root) {
    if (!root) return;
    root
      .querySelectorAll(
        'footer, .footer, .sub_f, .pharases, .disclaimer, .route_menu, .route_menu_wrap, .parallax, header, aside, .m_fixed_wrap, script'
      )
      .forEach((el) => el.remove());
  }

  function setIframeAutoplay(iframe, enable) {
    const baseSrc = iframe.dataset.baseSrc || iframe.getAttribute('src') || '';
    if (!baseSrc) return;
    iframe.dataset.baseSrc = baseSrc;
    if (enable && iframe.dataset.autoplayApplied === '1') return;

    try {
      const url = new URL(baseSrc, window.location.href);
      if (enable) {
        url.searchParams.set('autoplay', '1');
        url.searchParams.set('mute', '1');
        iframe.dataset.autoplayApplied = '1';
      } else {
        url.searchParams.set('autoplay', '0');
      }
      const nextSrc = url.toString();
      if (iframe.getAttribute('src') !== nextSrc) {
        iframe.setAttribute('src', nextSrc);
      }
    } catch (_) {}
  }

  function setupVideoObserver(slot) {
    const section = slot.closest('.biz-sub-block');
    const iframes = Array.from(slot.querySelectorAll('.video-container iframe'));
    if (!section || !iframes.length) return;

    iframes.forEach((iframe) => setIframeAutoplay(iframe, false));

    if (section.dataset.videoObserved === '1') return;
    section.dataset.videoObserved = '1';

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const currentIframes = Array.from(section.querySelectorAll('.video-container iframe'));
          currentIframes.forEach((iframe) => setIframeAutoplay(iframe, entry.isIntersecting));
        });
      },
      { threshold: 0.25 }
    );

    observer.observe(section);
  }

  function bindNewsPagination(slot, block) {
    const indicator = slot.querySelector('.indicator');
    if (!indicator || indicator.dataset.pagedBound === '1') return;
    indicator.dataset.pagedBound = '1';

    indicator.addEventListener('click', async (e) => {
      const a = e.target.closest('a');
      if (!a) return;
      const href = (a.getAttribute('href') || '').trim();
      if (!href || href === '#' || href.startsWith('javascript:')) {
        e.preventDefault();
        return;
      }
      e.preventDefault();
      await loadIntoSlot(slot, href, block, true);
    });
  }

 function bindWinnerTabs(slot, block) {
  const scope = block || slot.closest('.biz-sub-block') || document;
  const staticBtns = Array.from(scope.querySelectorAll('.winner-round-btn'));
  const panels = Array.from(slot.querySelectorAll('.tab-content'));
  if (!panels.length) return;

  // 원본 ul.tab 중복 노출 제거
  slot.querySelectorAll('ul.tab').forEach((el) => el.remove());

  const showIndex = (targetIdx) => {
    panels.forEach((panel, i) => {
      panel.style.display = i === targetIdx ? 'block' : 'none';
    });
    staticBtns.forEach((btn, i) => {
      const active = i === targetIdx;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  };

  showIndex(0);

  if (staticBtns.length && scope.dataset && !scope.dataset.winnerStaticBound) {
    scope.dataset.winnerStaticBound = '1';
    staticBtns.forEach((btn, idx) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        showIndex(idx);
      });
    });
  }
}

  async function loadIntoSlot(slot, src, block, shouldScroll) {
    slot.innerHTML =
      '<div style="padding:28px;text-align:center;color:#64748b;font-size:18px;">불러오는 중...</div>';

    try {
      const res = await fetch(src, { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const html = await res.text();
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const content = doc.querySelector('.container') || doc.body;
      if (!content) throw new Error('EMPTY');

      stripNoise(content);
      slot.innerHTML = content.innerHTML;

      slot.querySelectorAll('.news-zone a[href]').forEach((a) => {
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener noreferrer');
      });

      slot.querySelectorAll('.video-container iframe').forEach((iframe, idx) => {
        iframe.removeAttribute('id');
        iframe.dataset.ytbIndex = String(idx);
        iframe.style.width = '100%';
        iframe.style.border = '0';
      });
      setupVideoObserver(slot);

      bindNewsPagination(slot, block);
      bindWinnerTabs(slot, block);

      if (shouldScroll && block) {
        scrollToBlock(block.id);
      }
    } catch (err) {
      slot.innerHTML =
        '<div style="padding:24px;text-align:center;color:#991b1b;font-size:18px;">로드 실패: ' +
        src +
        ' (' +
        err.message +
        ')</div>';
    }
  }

  blocks.forEach((block) => {
    const slot = block.querySelector('[data-slot]');
    const src = block.dataset.src;
    if (slot && src) loadIntoSlot(slot, src, block, false);
  });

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