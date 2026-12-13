(() => {
  // Equirectangular map, 3 units per degree, northern edge at 85° N.
  // Label positions in the world and regional views are set separately.
  const regions = {
    world: [0, 0, 1080, 435],
    asia: [660, 28, 402, 273],
    europe: [430, 74, 227, 128],
    america: [42, 0, 350, 195]
  };
  const places = [
    ['Canada', '加拿大', 'america', -106, 57, [171, 112], [194, 110]],
    ['Russia', '俄罗斯', 'asia', 92, 61, [865, 54], [847, 57]],
    ['Uzbekistan', '乌兹别克斯坦', 'asia', 64, 41, [682, 98], [754, 102]],
    ['Barcelona', '巴塞罗那', 'europe', 2.17, 41.39, [494, 106], [522, 110]],
    ['Mallorca', '马略卡', 'europe', 3, 39.65, [498, 164], [576, 152]],
    ['South Korea', '韩国', 'asia', 127.8, 36.5, [954, 105], [954, 119]],
    ['Japan', '日本', 'asia', 138, 36, [990, 152], [984, 158]],
    ['Thailand', '泰国', 'asia', 100.8, 15.4, [789, 189], [804, 186]],
    ['Angkor Wat', '吴哥窟', 'asia', 103.867, 13.413, [904, 205], [890, 204]],
    ['Malaysia', '马来西亚', 'asia', 102, 4.2, [786, 244], [805, 246]],
    ['Singapore', '新加坡', 'asia', 103.82, 1.35, [901, 278], [894, 267]]
  ];
  const map = document.querySelector('#map');
  const marks = document.querySelector('#marks');
  const index = document.querySelector('.map-index');
  const buttons = document.querySelectorAll('[data-region]');
  let selected = 'world';
  const svg = (tag, attrs) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    return el;
  };
  function render() {
    const zh = document.documentElement.lang === 'zh-Hans';
    const world = selected === 'world';
    const [x0, y0, width, height] = regions[selected];
    const size = map.parentElement.clientWidth;
    const compact = world && size < 710;
    const scale = width / size;
    const font = Math.min(world ? 19 : 13, Math.max(13, size / 70) * scale);
    map.setAttribute('viewBox', [x0,y0,width,height].join(' '));
    map.style.aspectRatio = width + '/' + height;
    buttons.forEach(b => b.setAttribute('aria-pressed', b.dataset.region === selected));
    marks.replaceChildren();
    index.replaceChildren();
    const visible = places.filter(p => world || p[2] === selected);
    for (const [en,cn,region,lon,lat,overview,detail] of visible) {
      const label = zh ? cn : en;
      const x = (lon + 180) * 3;
      const y = (85 - lat) * 3;
      const [tx,ty] = world ? overview : detail;
      const group = svg('g', {class:'location', 'aria-label':label, role:'button', tabindex: compact ? -1 : 0});
      if (!compact) {
        const side = tx > x ? 1 : -1;
        const offset = side * font * .4;
        group.append(svg('path',{d:'M'+x+' '+y+'L'+(tx-offset*2)+' '+ty+'H'+(tx-offset),
          fill:'none',stroke:'#546d77','stroke-width':scale*.95}));
        const text = svg('text',{x:tx,y:ty,'font-size':font,'text-anchor':side>0?'start':'end',
          'dominant-baseline':'central','stroke-width':font*.32});
        text.textContent = label;
        group.append(text);
      }
      const r = (compact ? 3.2 : 4.6) * scale;
      group.append(svg('circle',{cx:x,cy:y,r,stroke:'#fffaf0','stroke-width':scale*1.6}));
      marks.append(group);
      const handle = document.createElement('button');
      handle.textContent = label;
      handle.type = 'button';
      index.append(handle);
      const toggleRegion = () => { selected = world ? region : 'world'; render(); };
      group.addEventListener('click',toggleRegion);
      const activate = () => {
        toggleRegion();
        document.querySelector('[data-region="'+selected+'"]').focus({preventScroll:true});
      };
      group.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          activate();
        }
      });
      handle.addEventListener('click', activate);
      handle.addEventListener('mouseenter', () => group.classList.add('hover'));
      handle.addEventListener('mouseleave', () => group.classList.remove('hover'));
    }
  }
  buttons.forEach(b => b.addEventListener('click', () => {selected = b.dataset.region;render()}));
  document.addEventListener('languagechange',render);
  window.addEventListener('resize',render);
  render();
})();
