/* MERMOZ CALIFORNIE, le script commun à toutes les pages. */
(function(){
  var racine = document.documentElement;
  var calme = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- le menu ---------- */
  var bouton = document.getElementById('bouton-menu');
  var volet = document.getElementById('volet');
  function bascule(ouvre){
    if(!volet) return;
    volet.classList.toggle('ouvert', ouvre);
    volet.setAttribute('aria-hidden', ouvre ? 'false' : 'true');
    bouton.setAttribute('aria-expanded', ouvre ? 'true' : 'false');
    bouton.textContent = ouvre ? 'Fermer' : 'Menu';
    document.body.classList.toggle('menu-ouvert', ouvre);
  }
  if(bouton) bouton.addEventListener('click', function(){ bascule(!volet.classList.contains('ouvert')); });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape'){ bascule(false); fermeFilm(); } });

  /* ---------- l'en-tête s'efface en descendant, revient en remontant ---------- */
  var entete = document.querySelector('.entete'), dernier = 0;
  window.addEventListener('scroll', function(){
    var y = window.scrollY;
    if(entete) entete.classList.toggle('cache', y > dernier && y > 160);
    dernier = y;
  }, { passive: true });

  /* ---------- un fondu avant de quitter la page (liens internes) ---------- */
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href]');
    if(!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    var h = a.getAttribute('href');
    if(!h || h.charAt(0) === '#' || /^(mailto|tel|https?):/.test(h) || calme) return;
    e.preventDefault();
    document.body.classList.add('sort');
    setTimeout(function(){ location.href = h; }, 320);
  });
  window.addEventListener('pageshow', function(){ document.body.classList.remove('sort'); });

  /* ---------- le curseur « Voir » ---------- */
  var cibles = document.querySelectorAll('[data-voir]');
  if(cibles.length && matchMedia('(hover: hover)').matches){
    var c = document.createElement('div'); c.className = 'curseur'; c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    window.addEventListener('mousemove', function(e){
      c.style.setProperty('--x', e.clientX + 'px'); c.style.setProperty('--y', e.clientY + 'px');
    }, { passive: true });
    [].forEach.call(cibles, function(el){
      el.addEventListener('mouseenter', function(){ c.textContent = el.getAttribute('data-voir') || 'Voir'; c.classList.add('on'); });
      el.addEventListener('mouseleave', function(){ c.classList.remove('on'); });
    });
  }

  /* ---------- les apparitions ---------- */
  var aVoir = document.querySelectorAll('.monte, .fondu, .mosaique, .devise');
  if('IntersectionObserver' in window && !calme){
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('vu'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    [].forEach.call(aVoir, function(el){ io.observe(el); });
  } else {
    [].forEach.call(aVoir, function(el){ el.classList.add('vu'); });
  }
  /* dans une mosaïque, chaque vignette arrive un peu après la précédente */
  [].forEach.call(document.querySelectorAll('.mosaique'), function(m){
    [].forEach.call(m.children, function(v, i){ v.style.transitionDelay = (i % 7) * 45 + Math.floor(i / 7) * 70 + 'ms'; });
  });

  /* ---------- les énoncés de l'accueil : les mots s'allument au défilement ---------- */
  var enonces = [].slice.call(document.querySelectorAll('.enonce p'));
  enonces.forEach(function(p){
    var mots = p.textContent.trim().split(/\s+/);
    p.setAttribute('aria-label', p.textContent.trim());
    p.innerHTML = mots.map(function(m){ return '<span class="mot" aria-hidden="true">' + m + '</span>'; }).join(' ');
  });
  function allumeEnonces(){
    var h = window.innerHeight;
    enonces.forEach(function(p){
      var r = p.getBoundingClientRect();
      /* 0 quand le haut du texte touche le bas de l'écran, 1 quand son bas atteint le milieu */
      var t = (h * .92 - r.top) / (r.height + h * .42);
      t = Math.max(0, Math.min(1, t));
      /* sans film en haut de l'accueil, la première phrase est déjà allumée */
      if(p.closest('main > .sr + .enonces') && p.closest('.enonce') === p.closest('.enonces').firstElementChild) t = 1;
      var mots = p.children, n = Math.round(t * mots.length);
      for(var i = 0; i < mots.length; i++) mots[i].classList.toggle('on', i < n);
    });
  }
  if(enonces.length){
    if(calme) enonces.forEach(function(p){ [].forEach.call(p.children, function(m){ m.classList.add('on'); }); });
    else { window.addEventListener('scroll', allumeEnonces, { passive: true }); window.addEventListener('resize', allumeEnonces); allumeEnonces(); }
  }

  /* ---------- la devise de la page Services, mot par mot ---------- */
  [].forEach.call(document.querySelectorAll('.devise h1'), function(h){
    var mots = h.textContent.trim().split(/\s+/);
    h.setAttribute('aria-label', h.textContent.trim());
    h.innerHTML = mots.map(function(m, i){ return '<span class="mot" aria-hidden="true" style="transition-delay:' + (.25 + i * .22) + 's">' + m + '</span>'; }).join(' ');
  });

  /* ---------- les métiers : l'onglet suit le défilement ---------- */
  var metiers = document.querySelector('.metiers');
  if(metiers){
    var nums = metiers.querySelectorAll('.onglets-num button'), titres = metiers.querySelectorAll('.metiers-titres button'), details = metiers.querySelectorAll('.detail');
    var courant = -1;
    function choisit(i){
      if(i === courant) return; courant = i;
      [nums, titres, details].forEach(function(l){ [].forEach.call(l, function(el, k){ el.classList.toggle('on', k === i); }); });
    }
    function suit(){
      if(window.innerWidth < 1024) return;
      var r = metiers.getBoundingClientRect(), course = metiers.offsetHeight - window.innerHeight;
      var t = Math.max(0, Math.min(.999, -r.top / course));
      choisit(Math.floor(t * details.length));
    }
    function va(i){
      var course = metiers.offsetHeight - window.innerHeight;
      var y = metiers.getBoundingClientRect().top + window.scrollY + course * (i + .5) / details.length;
      window.scrollTo({ top: y, behavior: calme ? 'auto' : 'smooth' });
    }
    [nums, titres].forEach(function(l){ [].forEach.call(l, function(b, i){ b.addEventListener('click', function(){ va(i); }); }); });
    window.addEventListener('scroll', suit, { passive: true });
    choisit(0); suit();
  }

  /* ---------- le carrousel : on le tire à la souris ---------- */
  [].forEach.call(document.querySelectorAll('.carrousel'), function(car){
    var bas = false, x0 = 0, s0 = 0, bouge = 0;
    car.addEventListener('pointerdown', function(e){ if(e.pointerType !== 'mouse') return; bas = true; x0 = e.clientX; s0 = car.scrollLeft; bouge = 0; car.classList.add('tire'); });
    window.addEventListener('pointermove', function(e){ if(!bas) return; bouge = e.clientX - x0; car.scrollLeft = s0 - bouge; });
    window.addEventListener('pointerup', function(){ if(!bas) return; bas = false; car.classList.remove('tire'); });
  });

  /* ---------- le contact : trois mots, un seul allumé ---------- */
  var grands = [].slice.call(document.querySelectorAll('.contact .grand'));
  var panneaux = [].slice.call(document.querySelectorAll('.contact .panneau'));
  if(grands.length){
    var allume = function(i){
      grands.forEach(function(m, k){ m.classList.toggle('actif', k === i); });
      panneaux.forEach(function(p, k){ p.classList.toggle('actif', k === i); });
    };
    allume(Math.floor(Math.random() * grands.length));
    grands.forEach(function(m, i){ m.addEventListener('mouseenter', function(){ allume(i); }); m.addEventListener('click', function(){ allume(i); }); });
  }

  /* ---------- le lecteur de film ---------- */
  var lecteur = document.getElementById('lecteur');
  function fermeFilm(){
    if(!lecteur || !lecteur.classList.contains('ouvert')) return;
    lecteur.classList.remove('ouvert'); lecteur.querySelector('video').pause();
    document.body.classList.remove('menu-ouvert');
  }
  [].forEach.call(document.querySelectorAll('[data-film]'), function(b){
    b.addEventListener('click', function(){
      if(!lecteur) return;
      var v = lecteur.querySelector('video');
      lecteur.classList.add('ouvert'); document.body.classList.add('menu-ouvert');
      v.currentTime = 0; var p = v.play(); if(p && p.catch) p.catch(function(){});
    });
  });
  if(lecteur){
    lecteur.querySelector('.fermer').addEventListener('click', fermeFilm);
    lecteur.addEventListener('click', function(e){ if(e.target === lecteur) fermeFilm(); });
  }

  /* les vidéos en boucle ne tournent que lorsqu'elles sont à l'écran */
  if('IntersectionObserver' in window){
    var vo = new IntersectionObserver(function(es){
      es.forEach(function(e){ var v = e.target; if(e.isIntersecting){ var p = v.play(); if(p && p.catch) p.catch(function(){}); } else v.pause(); });
    }, { threshold: .1 });
    [].forEach.call(document.querySelectorAll('video[data-boucle]'), function(v){ vo.observe(v); });
  }
})();
