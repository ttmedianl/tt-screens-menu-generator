/* Original vector illustrations. All drawing is local, including optional photos. */
(function (scope) {
  'use strict';
  function drawArt(ctx, item, photo, centerX, centerY, width, height, palette) {
    ctx.save();
    ctx.translate(centerX, centerY);
    const size = Math.min(width, height);
    if (photo) {
      const w = photo.naturalWidth || photo.width, h = photo.naturalHeight || photo.height;
      const scale = Math.max(width / w, height / h);
      ctx.beginPath();
      ctx.roundRect(-width / 2, -height / 2, width, height, size * 0.1);
      ctx.clip();
      ctx.drawImage(photo, -w * scale / 2, -h * scale / 2, w * scale, h * scale);
      ctx.restore();
      return;
    }
    const ink = '#321e19', light = '#fff2ca';
    const scale = Math.min(width / 500, height / 390);
    ctx.scale(scale, scale);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    function paint(fill, outline = 6) {
      ctx.fillStyle = fill;
      ctx.fill();
      if (outline) {
        ctx.lineWidth = outline;
        ctx.strokeStyle = ink;
        ctx.stroke();
      }
    }
    function oval(x, y, w, h, color, angle = 0, border = 0) {
      ctx.beginPath();
      ctx.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
      paint(color, border);
    }
    function box(x, y, w, h, r, color, border = 6) {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      paint(color, border);
    }
    function line(color, weight, ...points) {
      ctx.beginPath();
      ctx.moveTo(points[0], points[1]);
      for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i+1]);
      ctx.strokeStyle = color;
      ctx.lineWidth = weight;
      ctx.stroke();
    }
    function star(x, y, radius, fill) {
      ctx.beginPath();
      for (let i=0; i<8; i++) {
        const a = i * Math.PI / 4, r = i%2 ? radius * .28 : radius;
        ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      }
      ctx.closePath();
      paint(fill, 0);
    }
    function patty(y, color) {
      box(-184,y,368,43,21,color);
      for (let i=0; i<32; i++) {
        const x = (137*i)%322-161;
        oval(x,y+11+(i*29)%22,3+i%5,2.4,i%4===0?'#e49545':ink,Math.cos(i)*.45);
      }
    }
    function cheese(y) {
      ctx.beginPath();
      ctx.moveTo(-182,y);
      ctx.lineTo(182,y-3);
      ctx.quadraticCurveTo(199,y+11,159,y+13);
      ctx.lineTo(109,y+15);
      ctx.bezierCurveTo(95,y+17,98,y+46,78,y+34);
      ctx.lineTo(51,y+17);
      ctx.lineTo(-38,y+17);
      ctx.lineTo(-108,y+47);
      ctx.lineTo(-148,y+17);
      ctx.quadraticCurveTo(-207,y+10,-182,y);
      paint('#ffcd37',5);
      line('#ffeb92',4,-143,y+8,-108,y+35,-75,y+20);
    }
    function burger() {
      ctx.rotate(-.11);
      const double = item.index === 1;
      const singleOffset = double?0:41;
      ctx.translate(0,-singleOffset/2);
      box(-163,85,326,68,31,'#ee962f');
      box(-149,99,298,23,11,'#cc6426',0);
      line('#ffd778',6,-136,130,-123,140,-54,140);
      ctx.beginPath();
      ctx.moveTo(-180,91);
      for(let j=0;j<6;j++) {
        const x=-180+j*60;
        ctx.bezierCurveTo(x+10,132,x+42,80,x+60,91);
      }
      ctx.bezierCurveTo(202,77,165,53,112,63);
      ctx.lineTo(-141,64);
      ctx.quadraticCurveTo(-210,61,-180,91);
      paint('#93bd55');
      if(double){patty(42,'#74391b');cheese(35)}
      ctx.translate(0,singleOffset);
      patty(-1, ['#763718','#79381b','#c76429','#86612a'][item.index] || '#713018');
      cheese(-9);
      box(-166,-35,332,30,13,'#ec4d30');
      line('#ff9a51',5,87,-23,151,-23);
      box(-169,-52,337,26,13,'#ab5379');
      ctx.beginPath();
      ctx.moveTo(-177,-61);
      for (let j=0;j<6;j++) {
        const x=-177+j*59;
        ctx.bezierCurveTo(x+8,-13,x+31,-63,x+59,-45);
      }
      ctx.quadraticCurveTo(209,-66,164,-77);
      ctx.lineTo(-157,-86);
      ctx.quadraticCurveTo(-202,-84,-177,-61);
      paint('#8bb43a');
      box(-163,-90,329,29,14,'#fff0cd');
      ctx.beginPath();
      ctx.moveTo(-178,-80);
      ctx.bezierCurveTo(-178,-190,161,-206,177,-88);
      ctx.quadraticCurveTo(183,-66,149,-67);
      ctx.lineTo(-148,-67);
      ctx.quadraticCurveTo(-176,-65,-178,-80);
      paint('#ef9b35');
      ctx.beginPath();
      ctx.moveTo(-174,-83);
      ctx.quadraticCurveTo(85,-72,160,-118);
      ctx.quadraticCurveTo(190,-69,146,-71);
      ctx.lineTo(-145,-71);
      ctx.quadraticCurveTo(-170,-70,-174,-83);
      paint('#d66d27',0);
      ctx.beginPath();
      ctx.moveTo(-153,-103);
      ctx.quadraticCurveTo(-135,-133,-76,-146);
      ctx.strokeStyle='#ffdb83';
      ctx.lineWidth=7;
      ctx.stroke();
      for(let i=0;i<32;i++){
        const x=(i*89)%274-137,y=-151+(i*41)%58,a=Math.sin(i*31);
        if((x/154)**2+((y+85)/75)**2 < .87) {
          oval(x+1,y+2,7,3,a<0?'#bc6023':'#d06926',a);
          oval(x,y,7,3,light,a);
        }
      }
    }
    function coffee() {
      ctx.rotate(.095);
      box(66,-53,113,120,51,'#f2cd88',8);
      box(97,-28,57,67,28,palette.accent,6);
      ctx.beginPath();
      ctx.moveTo(-161,-79);
      ctx.bezierCurveTo(-161,71,-130,137,-26,138);
      ctx.bezierCurveTo(91,138,121,63,121,-79);
      ctx.closePath();
      paint('#f4d18c',8);
      oval(-20,-79,141,47,light,0,8);
      oval(-20,-73,123,33,'#683b22',0,4);
      oval(-20,-72,99,22,'#cd8954');
      for (let i=0;i<4;i++){
        oval(-28,-89+i*10,33+i*7,4.8,light,.12);
        oval(4,-89+i*10,33+i*7,4.8,light,-.12);
      }
      oval(-18,-73,3,24,light);
      oval(-18,50,45,46,palette.accent,0,5);
      oval(-36,38,5,11,light);oval(-9,38,5,11,light);
      ctx.beginPath();ctx.arc(-21,51,24,.25,2.9);ctx.strokeStyle=light;ctx.lineWidth=5;ctx.stroke();
      for(let i=0;i<3;i++){
        ctx.beginPath();ctx.moveTo(-72+i*49,-136);
        ctx.bezierCurveTo(-86+i*49,-154,-58+i*49,-161,-67+i*49,-178);
        ctx.strokeStyle=light;ctx.lineWidth=7;ctx.stroke();
      }
    }
    function lettering() {
      ctx.rotate(-.12);
      ctx.fillStyle = palette.highlight;
      ctx.font = '900 196px Arial, sans-serif';
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText(Array.from(item.name).slice(0,2).join('').toUpperCase(),0,17,350);
    }
    oval(0,157,166,14,'rgba(39,16,6,.22)');
    star(-207,-92,25,palette.highlight);star(204,-147,37,palette.paper);star(213,73,18,palette.highlight);
    if (item.art==='burger') burger();
    else if (item.art==='coffee') coffee();
    else lettering();
    ctx.restore();
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = drawArt;
  else scope.TTArt = drawArt;
})(globalThis);
