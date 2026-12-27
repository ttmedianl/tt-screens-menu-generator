/* One projection of the data feeds four export layouts. */
(function (scope, build) {
  'use strict';
  if (typeof module !== 'undefined' && module.exports)
    module.exports = build(require('./menu.js'), require('./art.js'));
  else scope.TTDraw = build(scope.TTMenu, scope.TTArt);
})(globalThis, function (menu, drawArt) {
  'use strict';
  const themes = {
    fire:   { paper:'#fff3df', accent:'#b92819', ink:'#301a12', highlight:'#ffda56' },
    forest: { paper:'#fff5da', accent:'#075648', ink:'#153a32', highlight:'#dbf193' },
    night:  { paper:'#f5efdf', accent:'#342465', ink:'#201638', highlight:'#ffc7ee' }
  };
  function render(canvas, model, options = {}) {
    const { format='screen', lang='nl', now=Date.now(), photos=[], scale=1 } = options;
    if (!Object.hasOwn(menu.formats,format) || !(scale > 0 && scale <= 1)) throw Error('Unsupported output');
    const page = menu.project(model, lang, now);
    const { hero, rows, copy, brand, location } = page;
    const p = themes[page.theme], [w,h] = menu.formats[format];
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const ctx = canvas.getContext('2d');
    ctx.scale(canvas.width/w, canvas.height/h);
    const caps = s => s.toLocaleUpperCase(lang);
    function fill(x,y,width,height,color) {
      ctx.fillStyle=color;ctx.fillRect(x,y,width,height);
    }
    function type(str,x,y,size,color,limit,weight=700,align='left',face='Arial, sans-serif') {
      const setFont = () => {
        ctx.font = (Math.round(weight / 100) * 100) + ' ' + size.toFixed(2) + 'px ' + face;
      };
      setFont();
      ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';
      const needed = ctx.measureText(str).width;
      if (needed > limit) {
        size *= Math.max(.60,limit / needed);
        setFont();
      }
      const drawn = Math.min(limit,ctx.measureText(str).width);
      ctx.fillText(str,x,y,limit);
      return drawn;
    }
    const display = '"Arial Black", "Helvetica Neue", Arial, sans-serif';
    function stamp(x,y,width,height,label,bg,fg){
      ctx.beginPath();ctx.roundRect(x,y,width,height,height/2);ctx.fillStyle=bg;ctx.fill();
      type(label,x+width/2,y+height*.535,height*.49,fg,width-height*.68,800,'center');
    }
    function checks(y,width,size,a,b) {
      for(let j=0;j<2;j++)for(let i=0;i<Math.ceil(width/size);i++)
        fill(i*size,y+j*size,size+0.5,size+0.5,(i+j)%2?a:b);
    }
    function list(x,top,width,height,heading) {
      const rowH = height / rows.length;
      const fs=Math.min(heading, rowH*.34);
      rows.forEach((it,i)=>{
        const y=top+i*rowH;
        fill(x,y,width,2,p.ink+'42');
        const color=it.soldOut ? p.ink+'99' : it.active?p.accent:p.ink;
        const right=x+width, cy=y+rowH*.5;
        let priceW;
        if(it.active){
          const tagW=width*.27, tagH=fs*1.52;
          stamp(right-tagW,cy-tagH/2,tagW,tagH,it.price,p.accent,p.paper);
          priceW=tagW;
        }else{
          priceW=type(it.price,right,cy,fs*(it.soldOut ? .75 : .89),color,width*.32,700,'right');
        }
        const avail=width-priceW-fs*.5;
        type(it.name,x,cy-(it.detail?fs*.32:0),fs,color,avail,750);
        if(it.detail)type(it.detail,x,cy+fs*.55,fs*.53,p.ink+'cd',avail,400);
      });
      fill(x,top+height,width,2,p.ink+'42');
    }
    function price(cx,cy,maxWidth,size){
      const before = hero.before;
      if(before){
        const off=maxWidth*.17;
        const oldW=type(before,cx-maxWidth*.27,cy,size*.45,p.paper,maxWidth*.31,600,'center');
        ctx.beginPath();
        ctx.moveTo(cx-maxWidth*.27-oldW*.51,cy+size*.095);
        ctx.lineTo(cx-maxWidth*.27+oldW*.51,cy-size*.095);
        ctx.lineWidth=Math.max(3,size*.033);ctx.strokeStyle=p.paper;ctx.stroke();
        type(hero.price,cx+off,cy,size,p.highlight,maxWidth*.55,900,'center',display);
      }else type(hero.price,cx,cy,size,p.highlight,maxWidth*.95,900,'center',display);
    }
    function special(x,y,width,height){
      fill(x,y,width,height,p.accent);
      const cx=x+width/2;
      if(!hero) {
        type(copy.unavailable,cx,y+height*.5,width*.096,p.paper,width*.86,800,'center');
        return;
      }
      stamp(cx-width*.205,y+height*.055,width*.41,height*.062,hero.active?copy.deal:copy.special,p.highlight,p.ink);
      type(caps(hero.name),cx,y+height*.206,width*.095,p.paper,width*.89,900,'center',display);
      drawArt(ctx,hero,photos[hero.index],cx,y+height*.515,width*.88,height*.43,p);
      price(cx,y+height*(hero.until ? .82 : .855),width*.91,width*.146);
      if(hero.until)type(hero.until,cx,y+height*.94,height*.036,p.paper,width*.9,620,'center');
    }
    function mast(x,y,width,size){
      type(caps(brand),x,y,size,p.ink,width*.55,900,'left',display);
      type(location,x+width,y,size*.66,p.ink,width*.42,550,'right');
    }
    fill(0,0,w,h,p.paper);
    if(format==='screen'){
      mast(82,96,885,52);
      type(copy.menu,80,229,107,p.accent,892,900,'left',display);
      list(82,320,885,662,55);
      special(1048,0,w-1048,h);
      checks(h-32,1048,16,p.paper,p.accent);
    }else if(format==='flyer'){
      mast(105,119,1538,85);
      fill(0,220,w,860,p.accent);
      if(hero){
        drawArt(ctx,hero,photos[hero.index],453,657,833,676,p);
        stamp(962,355,552,80,hero.active?copy.deal:copy.special,p.highlight,p.ink);
        type(caps(hero.name),1238,567,97,p.paper,800,900,'center',display);
        price(1238,751,810,149);
        type(hero.until||hero.detail,1238,914,48,p.paper,762,500,'center');
      }else type(copy.unavailable,w/2,648,117,p.paper,1440,800,'center');
      type(copy.menu,102,1246,146,p.accent,1538,900,'left',display);
      list(105,1380,1538,942,83);
      checks(h-56,w,28,p.paper,p.accent);
    }else{
      const story=format==='story';
      const top=story?246:79, bottom=story?1616:1264, area=bottom-top;
      fill(0,0,w,h,p.accent);
      checks(0,w,25,p.highlight,p.accent);checks(h-50,w,25,p.highlight,p.accent);
      type(caps(brand),68,top+35,48,p.paper,545,850,'left',display);
      type(location,w-68,top+35,38,p.paper,370,540,'right');
      if(!hero)type(copy.unavailable,w/2,h/2,110,p.paper,910,900,'center',display);
      else {
        stamp(344,top+area*.102,392,67,hero.active?copy.deal:copy.special,p.highlight,p.ink);
        type(caps(hero.name),w/2,top+area*.249,125,p.paper,989,900,'center',display);
        drawArt(ctx,hero,photos[hero.index],w/2,top+area*.534,918,area*.419,p);
        price(w/2,top+area*.831,924,170);
        type(hero.until||hero.detail,w/2,top+area*.96,44,p.paper,932,550,'center');
      }
    }
    return page;
  }
  return { render, themes };
});
