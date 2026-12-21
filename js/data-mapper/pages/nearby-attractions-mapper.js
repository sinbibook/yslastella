(function (global) {
  'use strict';

  // 줄바꿈(\n) → <br>, HTML 이스케이프.
  // 좁은 화면에서는 CSS 가 카드의 <br> 을 숨기므로, 앞뒤 문장이 붙지 않게 줄바꿈 문자를 남긴다.
  function nl2br(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br />\n');
  }

  function NearbyAttractionsMapper() {
    BaseDataMapper.call(this);
  }
  NearbyAttractionsMapper.prototype = Object.create(BaseDataMapper.prototype);
  NearbyAttractionsMapper.prototype.constructor = NearbyAttractionsMapper;

  NearbyAttractionsMapper.prototype.mapPage = function () {
    var section = this.getSection();
    // enabled=false(또는 섹션 없음)면 404로 리다이렉트 (c/l/e 동일)
    if (!section || section.enabled === false) {
      window.location.href = '404.html';
      return;
    }
    this.mapHeroSlides(section);
    this.mapAboutBlocks(section);
    this.mapClosing();
    this.refreshSwipers();
  };

  // customFields.pages.index.sections[0].closing (main_reserve 공용, index/main 동일)
  NearbyAttractionsMapper.prototype.mapClosing = function () {
    var pages = this.getPages();
    var sec = pages.index && pages.index.sections && pages.index.sections[0];
    var closing = (sec && sec.closing) || {};
    var descEl = document.querySelector('[data-nearby-closing-description]');
    if (descEl && closing.description) descEl.innerHTML = nl2br(closing.description);
  };

  // customFields.pages.nearbyAttractions.sections[0]
  NearbyAttractionsMapper.prototype.getSection = function () {
    var pages = this.getPages();
    return (
      (pages.nearbyAttractions &&
        pages.nearbyAttractions.sections &&
        pages.nearbyAttractions.sections[0]) ||
      null
    );
  };

  NearbyAttractionsMapper.prototype.refreshSwipers = function () {
    if (typeof window.initSwipers === 'function') window.initSwipers();
    if (window.locoScroll && typeof window.locoScroll.update === 'function') {
      window.setTimeout(function () {
        window.locoScroll.update();
      }, 200);
    }
  };

  // MAPPER: hero.images[isSelected] → [data-nearby-hero-slides] (배경 슬라이드 동적 생성)
  NearbyAttractionsMapper.prototype.mapHeroSlides = function (section) {
    var wrapper = document.querySelector('[data-nearby-hero-slides]');
    if (!wrapper) return;
    var images = this.getSelectedImages((section.hero || {}).images || []);

    wrapper.innerHTML = '';
    var list = images.length ? images : [null];
    var control = document.querySelector('.sub_visual .visual_control');
    if (control) control.style.display = list.length > 1 ? '' : 'none';
    list.forEach(function (img) {
      var slide = document.createElement('div');
      slide.className = 'swiper-slide';
      var box = document.createElement('div');
      box.className = 'img';
      if (img && img.url) {
        box.style.background = 'url(' + img.url + ') no-repeat 50%';
        box.style.backgroundSize = 'cover';
      } else {
        ImageHelpers.applyBackgroundPlaceholder(box);
      }
      slide.appendChild(box);
      wrapper.appendChild(slide);
    });
  };

  // MAPPER: about[] → [data-nearby-about-blocks] (블록마다 원본 .tour_wrap 카드 li 동적 생성)
  // 블록 = 이미지(images[0]) + 타이틀(title) + 이미지설명(images[0].description) + 설명(description)
  NearbyAttractionsMapper.prototype.mapAboutBlocks = function (section) {
    var list = document.querySelector('[data-nearby-about-blocks]');
    if (!list) return;
    var self = this;

    function scrollEl(tag, className) {
      var el = document.createElement(tag);
      el.className = className;
      el.setAttribute('data-scroll', '');
      return el;
    }

    list.innerHTML = '';
    (section.about || []).forEach(function (block) {
      var img0 = self.getSelectedImages(block.images || [])[0];

      var li = scrollEl('li', 'fadeUp');
      var vc = document.createElement('div');
      vc.className = 'vc';

      var imgBox = document.createElement('div');
      imgBox.className = 'img';
      var img = scrollEl('p', 'scaleAni');
      if (img0 && img0.url) {
        img.style.background = 'url("' + img0.url + '") no-repeat center center';
        img.style.backgroundSize = 'cover';
      } else {
        ImageHelpers.applyBackgroundPlaceholder(img);
      }
      imgBox.appendChild(img);
      vc.appendChild(imgBox);

      var txt = document.createElement('div');
      txt.className = 'txt';
      if (block.title) {
        var title = scrollEl('p', 'btxt fadeUp');
        title.textContent = block.title;
        txt.appendChild(title);
      }
      if (img0 && img0.description) {
        var cap = scrollEl('p', 'stxt fadeUp');
        cap.textContent = img0.description;
        txt.appendChild(cap);
      }
      if (block.description) {
        var desc = scrollEl('div', 'ctxt fadeUp');
        var p = document.createElement('p');
        p.innerHTML = nl2br(block.description);
        desc.appendChild(p);
        txt.appendChild(desc);
      }
      vc.appendChild(txt);
      li.appendChild(vc);
      list.appendChild(li);
    });
  };

  document.addEventListener('DOMContentLoaded', function () {
    if (window.previewHandler) return;
    var mapper = new NearbyAttractionsMapper();
    mapper.initialize();
    global.nearbyAttractionsMapperInstance = mapper;
  });

  global.NearbyAttractionsMapper = NearbyAttractionsMapper;
})(window);
