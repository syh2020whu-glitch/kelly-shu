const nav = document.querySelector('nav');
const menu = document.querySelector('.hamburger');
const toggle = document.querySelector('.language');
// Local PDF links open the browser's document viewer.
const cv = document.querySelector('a[download][href$=".pdf"]');
if (cv && location.protocol === 'file:') {
  cv.removeAttribute('download');
  cv.target = '_blank';
  cv.rel = 'noopener';
  const label = cv.querySelector('span');
  label.textContent = 'View CV';
  label.dataset.zh = '查看简历';
  cv.querySelector('path').setAttribute('d', 'M6 3h8l5 5v13H5V3h1M14 3v6h5M9 13h6M9 17h6');
}
const bilingual = [...document.querySelectorAll('[data-zh]')];
const english = bilingual.map(node => node.innerHTML);
const pageTitle = document.title;
const personal = document.body.classList.contains('personal');
const otherPageLinks = [...document.querySelectorAll('a[href*=".html"]')];
const destinations = otherPageLinks.map(a => a.getAttribute('href'));

function showMenu(open) {
  menu.setAttribute('aria-expanded', open);
  nav.classList.toggle('shown', open);
}
menu.addEventListener('click', () => showMenu(!nav.classList.contains('shown')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('shown')) {
    showMenu(false);
    menu.focus();
  }
});

function setLanguage(zh) {
  document.documentElement.lang = zh ? 'zh-Hans' : 'en';
  document.title = zh ? (personal ? '家乡与旅途 · 舒裕涵' : '舒裕涵 · 武汉大学') : pageTitle;
  bilingual.forEach((node, i) => {
    if (zh) node.textContent = node.dataset.zh;
    else node.innerHTML = english[i];
  });
  otherPageLinks.forEach((a, i) => {
    a.href = zh ? destinations[i].replace('.html', '.html?lang=zh') : destinations[i];
  });
  toggle.querySelector('span').lang = zh ? 'en' : 'zh-Hans';
  toggle.setAttribute('aria-label', zh ? 'Switch to English' : '切换到中文');
  nav.setAttribute('aria-label', zh ? '主导航' : 'Main');
  menu.setAttribute('aria-label', zh ? '菜单' : 'Menu');
  document.querySelectorAll('dialog form[method=dialog] button').forEach(b => b.setAttribute('aria-label', zh ? '关闭' : 'Close'));
  if (personal) {
    const pictures = document.querySelectorAll('figure img');
    pictures[0].alt = zh ? '从桥头上方俯瞰都匀西山大桥的画作' : 'Xishan Bridge in Duyun, seen from above the gateway';
    pictures[1].alt = zh ? '都匀石板街两旁的木楼' : 'Wooden shopfronts on Shiban Street in Duyun';
  }
}
setLanguage(new URLSearchParams(location.search).get('lang') === 'zh');
toggle.addEventListener('click', () => {
  const zh = document.documentElement.lang === 'en';
  setLanguage(zh);
  const url = new URL(location.href);
  if (zh) url.searchParams.set('lang', 'zh');
  else url.searchParams.delete('lang');
  document.dispatchEvent(new Event('languagechange'));
  history.replaceState(null, '', url);
});

document.querySelectorAll('[aria-haspopup="dialog"]').forEach(button => {
  const panel = document.getElementById(button.getAttribute('aria-controls'));
  button.addEventListener('click', () => {
    panel.dispatchEvent(new CustomEvent('prepare', {detail: button}));
    panel.showModal();
  });
});
document.querySelectorAll('dialog').forEach(panel => {
  panel.addEventListener('click', event => {
    if (event.target !== panel) return;
    const rect = panel.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) panel.close();
  });
});

if (!personal) {
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const sections = links.map(a => document.querySelector(a.hash));
  function highlightSection() {
    let current = sections.findLastIndex(section => section.getBoundingClientRect().top < 150);
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) current = links.length - 1;
    links.forEach((a, i) => {
      if (i === current) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', highlightSection, {passive: true});
  window.addEventListener('resize', highlightSection);
  highlightSection();
}

// Keep the modern reading out of the accessible name until the user reveals it.
function labelGlyph(button) {
  const zh = document.documentElement.lang === 'zh-Hans';
  const answer = button.querySelector('span');
  const prompt = zh ? '金文字形 ' : 'Bronze glyph ';
  button.setAttribute('aria-label', answer.hidden
    ? prompt + button.dataset.number
    : (zh ? answer.querySelector('b').textContent : answer.textContent));
}
document.querySelectorAll('.glyphs button').forEach(button => {
  labelGlyph(button);
  document.addEventListener('languagechange', () => labelGlyph(button));
  button.addEventListener('click', () => {
    const answer = button.querySelector('span');
    answer.hidden = !answer.hidden;
    button.setAttribute('aria-pressed', String(!answer.hidden));
    labelGlyph(button);
  });
});

function localText(en, zh) {
  return document.documentElement.lang === 'en' ? en : zh;
}

if (!personal) {
  const quiz = document.querySelector('#quiz');
  const glyph = quiz.querySelector('.specimen img');
  const options = quiz.querySelector('.answers');
  const feedback = quiz.querySelector('[role=status]');
  const next = quiz.querySelector('.quiz-foot button');
  const descriptions = {
    '日': ['A broad outline with an open space inside.', '外框宽而扁，中间留着一块空白。'],
    '月': ['One short stroke sits inside a curved outline.', '弯弯的轮廓里藏着一道短笔。'],
    '山': ['The middle peak rises above the two outer tips.', '中间一峰高高耸起，两边微微上翘。'],
    '人': ['Two strokes meet like a figure leaning forward.', '两笔相接，像一个微微俯身的侧影。']
  };
  const samples = Array.from(document.querySelectorAll('.glyphs button'), b => ({
    src: b.querySelector('img').getAttribute('src'),
    han: b.querySelector('b').textContent,
    en: b.querySelector('span').lastChild.textContent.trim()
  }));
  function shuffle(items) {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  let round, index;
  function question() {
    const current = round[index];
    const position = (index + 1) + ' / ' + round.length;
    quiz.querySelector('#step').textContent = position;
    glyph.src = current.src;
    glyph.alt = localText('Bronze inscription ', '金文字形 ') + position + '. ' + localText(...descriptions[current.han]);
    feedback.textContent = localText('I’m Xiaoji. Which meaning fits this shape?', '我是小吉。你觉得这个字形像什么？');
    next.hidden = true;
    options.replaceChildren();
    const others = shuffle(samples.filter(s => s !== current)).slice(0, 2);
    for (const choice of shuffle([current, ...others])) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = localText(choice.en, choice.han);
      if (choice === current) button.dataset.answer = 'true';
      options.append(button);
      button.addEventListener('click', () => {
        if (!next.hidden) return;
        const correct = choice === current;
        const answer = options.querySelector('[data-answer]');
        answer.classList.add('right');
        if (!correct) button.classList.add('wrong');
        const meaning = localText('This is ' + current.han + ' (' + current.en.toLowerCase() + '). ', '这是「' + current.han + '」。');
        feedback.textContent = (correct ? localText('Yes! ', '猜对了！') : '') + meaning + localText(...descriptions[current.han]);
        next.textContent = index + 1 === round.length
          ? localText('Try again ↻', '再猜一轮 ↻') : localText('Next glyph →', '下一枚 →');
        next.hidden = false;
        next.focus({preventScroll:true});
        for (const item of options.children) item.disabled = true;
      });
    }
  }
  function begin() {
    round = shuffle(samples);
    index = 0;
    question();
  }
  quiz.addEventListener('prepare', begin);
  next.addEventListener('click', () => {
    if (++index === round.length) begin();
    else question();
    options.firstElementChild.focus({preventScroll:true});
  });
  quiz.querySelector('a').addEventListener('click', () => quiz.close());
} else {
  const movies = [...document.querySelectorAll('.screen video')];
  function pauseOthers(active) {
    movies.forEach(video => { if (video !== active) video.pause(); });
  }
  movies.forEach(movie => {
    const cover = movie.parentElement.querySelector('.film-cover');
    function resetCover() {
      movie.controls = false;
      cover.hidden = false;
    }
    resetCover();
    cover.addEventListener('click', async () => {
      pauseOthers(movie);
      cover.hidden = true;
      movie.controls = true;
      movie.focus({preventScroll:true});
      try { await movie.play(); }
      catch { movie.controls = true; }
    });
    movie.addEventListener('play', () => pauseOthers(movie));
    movie.addEventListener('ended', () => { movie.load(); resetCover(); });
  });
  const viewer = document.querySelector('#postcards');
  const cards = [...document.querySelectorAll('.hometown figure')];
  const face = viewer.querySelector('.turn img');
  const back = viewer.querySelector('.note');
  const flip = viewer.querySelector('#flip-label');
  const words = [
    ['A hello from Xishan Bridge in Duyun. May a beautiful view greet you on the other side of every bridge.',
     '从都匀的西山大桥寄来一声问候。愿你每走过一座桥，都有好风景相迎。'],
    ['Follow the paving stones down Shiban Street. Between the two rows of wooden balconies, the sky narrows to a ribbon of blue.',
     '沿着石板街往前走，木楼的檐角从两边探出来，把头顶的蓝天收成了细细的一条。']
  ];
  let index = 0;
  function turnCard(reversed) {
    face.hidden = reversed;
    back.hidden = !reversed;
    flip.textContent = reversed ? localText('View painting', '看正面') : localText('Read the back', '翻到背面');
    viewer.querySelector('.turn').setAttribute('aria-describedby', reversed ? 'note' : 'card-art');
    flip.setAttribute('aria-describedby', reversed ? 'note' : 'card-art');
  }
  function display(i) {
    index = (i + cards.length) % cards.length;
    viewer.querySelectorAll('.ref').forEach((link,i) => link.hidden = i !== index);
    const picture = cards[index].querySelector('img');
    face.src = picture.src;
    face.alt = picture.alt;
    viewer.querySelector('.card-heading span').textContent = (index + 1) + ' / ' + cards.length;
    viewer.querySelector('h2').textContent = cards[index].querySelector('figcaption span').textContent;
    viewer.querySelector('.message').textContent = localText(...words[index]);
    turnCard(false);
  }
  viewer.addEventListener('prepare', e => {
    pauseOthers();
    display(Number(e.detail.dataset.card));
  });
  const sheet = viewer.querySelector('.turn');
  const canMove = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let start, ignoreClick = false;
  sheet.addEventListener('touchstart', e => {
    start = e.touches.length === 1 ? e.touches[0] : null;
    ignoreClick = false;
  }, {passive:true});
  sheet.addEventListener('touchend', e => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > Math.max(40, 1.5 * Math.abs(dy))) {
      ignoreClick = true;
      display(index + (dx < 0 ? 1 : -1));
      if (canMove()) sheet.animate([{opacity:.35,transform:'translateX(' + (-Math.sign(dx)*24) + 'px)'},{opacity:1,transform:'none'}],{duration:320});
      setTimeout(() => ignoreClick = false, 350);
    }
  }, {passive:true});
  viewer.querySelector('.earlier').addEventListener('click', () => display(index - 1));
  viewer.querySelector('.later').addEventListener('click', () => display(index + 1));
  viewer.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') display(index + 1);
    if (e.key === 'ArrowLeft') display(index - 1);
  });
  for (const button of [flip, viewer.querySelector('.turn')]) {
    button.addEventListener('click', () => {
      if (ignoreClick && button === sheet) return;
      turnCard(back.hidden);
      if (canMove()) sheet.animate([{transform:'perspective(1100px) rotateY(-68deg)',opacity:.5},{transform:'perspective(1100px) rotateY(0)',opacity:1}],{duration:350,easing:'ease-out'});
    });
  }
}
