document.addEventListener('DOMContentLoaded', function () {
  var burger = document.querySelector('.navbar-burger');
  var menu = document.querySelector('.navbar-menu');
  if (burger && menu) {
    burger.addEventListener('click', function () {
      burger.classList.toggle('is-active');
      menu.classList.toggle('is-active');
    });
  }

  // Sliding card carousels (top demos, Method components, Results). The method carousel also swaps its
  // overview figure. A carousel may hold several viewports whose tracks move together (the top demo
  // slides its title and each video column while labels and captions stay); only the shown slide's
  // videos play, each from the start.
  Array.prototype.slice.call(document.querySelectorAll('.slide-carousel')).forEach(function (root) {
    var figs = Array.prototype.slice.call(root.querySelectorAll('.method-figure img'));
    var dots = Array.prototype.slice.call(root.querySelectorAll('.demo-dot'));
    var viewports = Array.prototype.slice.call(root.querySelectorAll('.slide-viewport'));
    var tracks = viewports.map(function (vp) {
      return vp.querySelector('.slide-track');
    });
    var total = tracks[0].children.length;
    var idx = 0;

    function videosIn(el) {
      return el.tagName === 'VIDEO' ? [el] : Array.prototype.slice.call(el.querySelectorAll('video'));
    }

    function syncVideos(restart) {
      tracks.forEach(function (track) {
        Array.prototype.slice.call(track.children).forEach(function (slide, i) {
          videosIn(slide).forEach(function (v) {
            if (i !== idx) {
              v.pause();
              return;
            }
            if (restart) {
              try {
                v.currentTime = 0;
              } catch (e) {}
              v.play().catch(function () {});
            }
          });
        });
      });
    }
    syncVideos(false);

    // Carousels marked data-adaptive-height resize each viewport to the slide shown instead of the tallest one;
    // a viewport marked data-fixed-height keeps the tallest slide's height so the content below it stays put.
    var adaptive = root.hasAttribute('data-adaptive-height');
    function fitHeight() {
      if (!adaptive) return;
      viewports.forEach(function (vp, k) {
        if (vp.hasAttribute('data-fixed-height')) return;
        vp.style.height = tracks[k].children[idx].offsetHeight + 'px';
      });
    }
    if (adaptive && 'ResizeObserver' in window) {
      var heightObserver = new ResizeObserver(fitHeight);
      tracks.forEach(function (track) {
        Array.prototype.slice.call(track.children).forEach(function (slide) {
          heightObserver.observe(slide);
        });
      });
    }

    function show(index) {
      var prevIdx = idx;
      idx = (index + total) % total;
      if (idx === prevIdx) return;
      tracks.forEach(function (track) {
        track.style.transform = 'translateX(' + (-100 * idx) + '%)';
      });
      // The outgoing figure stays opaque underneath while the incoming one fades in on top.
      figs.forEach(function (img, i) {
        img.classList.toggle('is-prev', i === prevIdx);
        img.classList.toggle('is-active', i === idx);
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle('is-active', i === idx);
      });
      syncVideos(true);
      fitHeight();
    }

    dots.forEach(function (btn) {
      btn.addEventListener('click', function () {
        show(parseInt(btn.getAttribute('data-slide'), 10));
      });
    });
    Array.prototype.slice.call(root.querySelectorAll('.demo-circle-btn')).forEach(function (btn) {
      btn.addEventListener('click', function () {
        show(idx + parseInt(btn.getAttribute('data-step'), 10));
      });
    });
  });

  // Videos marked data-play-when-visible play only while at least half of them is on screen.
  var lazyVideos = Array.prototype.slice.call(document.querySelectorAll('video[data-play-when-visible]'));
  if (lazyVideos.length && 'IntersectionObserver' in window) {
    var videoObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.play().catch(function () {});
        } else {
          entry.target.pause();
        }
      });
    }, { threshold: 0.5 });
    lazyVideos.forEach(function (v) {
      videoObserver.observe(v);
    });
  }

  // Training-progression video: stage buttons jump to a stage, and the stage playing is highlighted.
  var progression = document.getElementById('progression-player');
  if (progression) {
    var progVideo = progression.querySelector('video');
    var stages = Array.prototype.slice.call(progression.querySelectorAll('.stage-card'));
    var starts = stages.map(function (s) {
      return parseFloat(s.getAttribute('data-start'));
    });

    function markStage() {
      var t = progVideo.currentTime;
      var active = 0;
      starts.forEach(function (start, i) {
        if (t >= start - 0.05) active = i;
      });
      stages.forEach(function (s, i) {
        s.classList.toggle('is-active', i === active);
      });
    }

    stages.forEach(function (s, i) {
      s.addEventListener('click', function () {
        progVideo.currentTime = starts[i];
        progVideo.play().catch(function () {});
        markStage();
      });
    });
    progVideo.addEventListener('timeupdate', markStage);
    progVideo.addEventListener('seeked', markStage);
  }

  // Ablation Study: 2x2 selector buttons
  var carousel = document.getElementById('ablation-carousel');
  if (carousel) {
    var slides = Array.prototype.slice.call(carousel.querySelectorAll('.ablation-slide'));
    var tabs = Array.prototype.slice.call(carousel.querySelectorAll('.ablation-tab'));

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var idx = parseInt(tab.getAttribute('data-slide'), 10);
        slides.forEach(function (slide, i) {
          slide.classList.toggle('is-active', i === idx);
        });
        tabs.forEach(function (t, i) {
          t.classList.toggle('is-active', i === idx);
          t.setAttribute('aria-selected', i === idx ? 'true' : 'false');
        });
      });
    });
  }
});
