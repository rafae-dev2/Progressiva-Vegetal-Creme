(function () {
  'use strict';

  var PIXEL_CONFIG = {
    contentName: 'Progressiva Vegetal Creme Havana 500ml',
    contentCategory: 'Cuidados Capilares',
    checkoutPlatform: 'logzz',
    value: 198.00,
    currency: 'BRL'
  };

  function trackMeta(method, eventName, params) {
    if (typeof window.fbq === 'function') {
      window.fbq(method, eventName, params || {});
    }
  }

  function getSectionName(el) {
    var sec = el.closest('header, aside, section, footer, .mobile-bar');
    if (!sec) return 'pagina';
    if (sec.id) return sec.id;
    if (sec.classList.contains('buy-box')) return 'buy_box';
    if (sec.tagName === 'HEADER') return 'header';
    if (sec.tagName === 'FOOTER') return 'footer';
    if (sec.classList.contains('mobile-bar')) return 'barra_mobile';
    return sec.className.split(' ')[0] || 'pagina';
  }

  function buildPayload() {
    return {
      content_name: PIXEL_CONFIG.contentName,
      content_category: PIXEL_CONFIG.contentCategory,
      content_type: 'product',
      value: PIXEL_CONFIG.value,
      currency: PIXEL_CONFIG.currency
    };
  }

  // Interactive marketplace gallery switcher (photos + video)
  var thumbBtns = Array.prototype.slice.call(document.querySelectorAll('.thumb-btn'));
  var mainImg = document.getElementById('mainProductImage');
  var mainVid = document.getElementById('mainProductVideo');
  var counter = document.getElementById('galleryCounter');

  thumbBtns.forEach(function (btn, idx) {
    btn.addEventListener('click', function () {
      thumbBtns.forEach(function (b) {
        b.classList.remove('is-active');
      });
      btn.classList.add('is-active');

      if (counter) {
        counter.textContent = (idx + 1) + ' / ' + thumbBtns.length;
      }

      var type = btn.getAttribute('data-type');
      var src = btn.getAttribute('data-src');

      if (type === 'video' && mainVid && mainImg) {
        mainImg.hidden = true;
        mainVid.hidden = false;
        mainVid.setAttribute('poster', btn.getAttribute('data-poster') || '');
        var sourceEl = mainVid.querySelector('source');
        if (sourceEl && sourceEl.getAttribute('src') !== src) {
          sourceEl.setAttribute('src', src);
          mainVid.load();
        }
      } else if (mainImg && mainVid) {
        try { mainVid.pause(); } catch (_) {}
        mainVid.hidden = true;
        mainImg.hidden = false;
        mainImg.setAttribute('src', src);
        mainImg.setAttribute('alt', btn.getAttribute('data-alt') || '');
      }
    });
  });

  // FAQ accordion
  document.querySelectorAll('.faq-trigger').forEach(function (button) {
    button.addEventListener('click', function () {
      var item = button.closest('.faq-item');
      var isOpen = item.classList.contains('is-open');
      item.classList.toggle('is-open', !isOpen);
      button.setAttribute('aria-expanded', String(!isOpen));
    });
  });

  // Standard ViewContent event
  trackMeta('track', 'ViewContent', buildPayload());

  // Checkout click tracking (Standard InitiateCheckout + Custom CliqueCheckout)
  document.querySelectorAll('a[href*="entrega.logzz.com.br"]').forEach(function (link) {
    link.addEventListener('click', function () {
      trackMeta('track', 'InitiateCheckout', buildPayload());
      trackMeta('trackCustom', 'CliqueCheckout', {
        produto: PIXEL_CONFIG.contentName,
        plataforma_checkout: PIXEL_CONFIG.checkoutPlatform,
        texto_botao: (link.textContent || '').replace(/\s+/g, ' ').trim(),
        secao: getSectionName(link),
        url_destino: link.href,
        value: PIXEL_CONFIG.value,
        currency: PIXEL_CONFIG.currency
      });
    });
  });

  // Custom event when user plays any product video
  document.querySelectorAll('video').forEach(function (video, idx) {
    var tracked = false;
    video.addEventListener('play', function () {
      if (tracked) return;
      tracked = true;
      var srcEl = video.querySelector('source');
      trackMeta('trackCustom', 'AssistiuVideo', {
        produto: PIXEL_CONFIG.contentName,
        video: srcEl ? srcEl.getAttribute('src') : 'video_' + (idx + 1)
      });
    });
  });
})();
