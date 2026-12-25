/* 纸鸢逐春 | 五条风道共享同一套归一化坐标，调整窗口不改变判定。 */
(() => {
  'use strict';
  const DURATION = 45, GOAL = 12, LANES = 5, CROSS = .79;
  const art = ['扎','糊','绘','放'], winds = ['微风','和风','疾风'];
  const arena = $('#arena'), board = $('#course'), pen = board.getContext('2d');
  const lobby = $('.lobby'), fleet = $$('.fleet button'), results = $('#summary'), rules = $('#rules');
  const sprite = {gold:$('#gold'),storm:$('#storm'),jade:$('#jade')};
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const timeBar = $('.timer-track div'), lives = $$('#lives i'), seals = $$('.progress i'), awards = $$('#summary i');
  const scoreText=$('#score'), flowersText=$('#total'), notice=$('#toast'), seconds=$('#seconds');
  let player, state='lobby', round, width, height, laneSize, itemSize, kiteSize, frameId, previous, countdown;
  let finger=null, held=0, repeatAt=0, high=0, music;
  const clamp = (x,lo,hi)=>Math.min(hi,Math.max(lo,x));
  const choose = values=>values[Math.floor(Math.random()*values.length)];
  const center = lane=>(lane+.5)*laneSize;
  function selectKite(b){
    fleet.forEach(el=>pressed(el,b===el));player=$('img',b);
    $('#heroKite').src=player.src;$('#kiteName').textContent=b.title;
    if(!reduce)$('#heroKite').animate([{opacity:.2,scale:.85},{opacity:1,scale:1}],{duration:330});
  }
  const param=new URLSearchParams(location.search).get('k');
  selectKite(fleet.find(b=>b.dataset.id===param)||fleet[0]);
  fleet.forEach(b=>b.onclick=()=>selectKite(b));
  Promise.all([...fleet.map(b=>$('img',b)),...Object.values(sprite)].map(img=>img.decode())).then(()=>{$('#go').disabled=false;}).catch(()=>{message('画稿加载失败，请检查 images 文件夹后刷新。');});
  $('#learn').onclick=()=>rules.showModal();$('#understood').onclick=()=>rules.close();
  // 默认安静；导航上的“听风”同时控制风声与碰撞提示音。
  $('.sound').addEventListener('click',()=>{
    if(!window.AudioContext)return;
    music ||= new AudioContext(); if(music.state==='suspended')music.resume();
  });
  function tone(pitch,duration=.17,delay=0){
    if(!music||$('#wind').paused)return;
    const osc=music.createOscillator(),amp=music.createGain(),at=music.currentTime+delay;
    osc.frequency.value=pitch;osc.type=pitch<210?'triangle':'sine';
    amp.gain.setValueAtTime(.001,at);amp.gain.exponentialRampToValueAtTime(.13,at+.012);amp.gain.exponentialRampToValueAtTime(.001,at+duration);
    osc.connect(amp);amp.connect(music.destination);osc.start(at);osc.stop(at+duration+.02);
  }
  function size(){
    if(arena.hidden)return;
    const scale=Math.min(2,devicePixelRatio||1);
    width=board.clientWidth;height=board.clientHeight;
    board.width=Math.round(width*scale);board.height=Math.round(height*scale);pen.setTransform(scale,0,0,scale,0,0);
    laneSize=width/LANES;itemSize=Math.min(laneSize*.55,Math.max(28,height*.103),68);kiteSize=Math.min(laneSize*.99,height*.22,157);
    if(round)paint();
  }
  new ResizeObserver(size).observe($('.skybox'));
  function status(){
    const r=round;
    scoreText.textContent=r.score;flowersText.textContent=r.gold;
    $('.stats span').hidden=r.gold>GOAL;
    $('#lives').setAttribute('aria-label',`剩余 ${r.lives} 条命`);
    lives.forEach((node,i)=>node.classList.toggle('lost',i>=r.lives));
    seals.forEach((node,i)=>node.classList.toggle('got',r.gold>=3*(i+1)));
    const progress=r.gold>=GOAL?'四艺集齐，守住纸鸢！':`再接 ${3-r.gold%3} 朵，得「${art[Math.floor(r.gold/3)]}」印`;
    $('#progressText').textContent=r.shield?'护盾已就绪 · 可挡一次雷':progress;
    $('#phase').textContent=winds[r.phase];$('.skybox').dataset.wind=r.phase;
    seconds.textContent=Math.ceil(Math.max(0,DURATION-r.time));
    timeBar.style.transform=`scaleX(${Math.max(0,1-r.time/DURATION)})`;
  }
  function toast(text,duration=1.15){notice.textContent=text;round.until=round.time+duration;}
  function clearInput(){finger=null;held=0;repeatAt=0;}
  function start(){
    if(results.open)results.close();
    clearInput();
    round={time:0,score:0,gold:0,chain:0,best:0,lives:3,phase:0,shield:false,invincible:0,
      lane:2,x:2,next:0,wave:0,lastFlower:2,items:[],effects:[],until:0,flash:0};
    document.body.classList.add('in-round');lobby.hidden=true;arena.hidden=false;toggleMenu(false);
    window.scrollTo(0,0);notice.textContent='';size();status();countIn(2);
  }
  function countIn(from){
    state='ready';countdown=from;previous=performance.now();
    $('.countdown').hidden=false;$('.countdown').textContent=from;board.focus({preventScroll:true});
    cancelAnimationFrame(frameId);frameId=requestAnimationFrame(loop);
  }
  function toLobby(){
    state='lobby';clearInput();cancelAnimationFrame(frameId);results.close();
    arena.hidden=true;lobby.hidden=false;document.body.classList.remove('in-round');$('#go').focus({preventScroll:true});
  }
  function showReport(paused){
    const r=round,won=r.lives>0&&r.gold>=GOAL;
    clearInput();cancelAnimationFrame(frameId);state=paused?'paused':'ended';
    $('.countdown').hidden=true;
    if(!paused){
      high=Math.max(high,r.score);
      if(won)[523,659,784,1047].forEach((note,i)=>tone(note,.4,.11*i));else tone(220,.5);
    }
    $('#badge').textContent=paused?`剩余 ${Math.ceil(DURATION-r.time)} 秒 · ${winds[r.phase]}`:`本次打开最高分 · ${high}`;
    $('#verdict').textContent=paused?'稍歇片刻':won?'四艺圆满':!r.lives?'纸鸢归巢':'春风已过';
    $('#remark').textContent=paused?'继续后，倒数一秒再起飞。':won?`你和${player.alt}飞完了三段春风，集齐了四枚印章。`:!r.lives?'三条命已用完。试试先躲雷云，再接金花。':`还差 ${GOAL-r.gold} 朵金花就能集齐四艺，再试一次！`;
    $('#finalScore').textContent=r.score;$('#finalTotal').textContent=r.gold;$('#finalChain').textContent=r.best;
    awards.forEach((node,i)=>node.classList.toggle('got',r.gold>=(i+1)*3));
    $('#again').textContent=paused?'继续挑战':'再来一局';$('#readMore').hidden=paused;
    results.showModal();$('#again').focus({preventScroll:true});
  }
  function pause(){if(state==='running'||state==='ready')showReport(true);}
  function resume(){if(state!=='paused')return;results.close();countIn(1);}
  results.oncancel=e=>{e.preventDefault();state==='paused'?resume():toLobby();};
  $('#go').onclick=start;$('#again').onclick=()=>state==='paused'?resume():start();$('#pause').onclick=pause;$('#back').onclick=toLobby;
  window.addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  // 鼠标和手指可直接选择风道；键盘单击换一道，长按连续换道。
  function position(n){round.lane=clamp(n,0,LANES-1);}
  function pointer(e){const box=board.getBoundingClientRect();position(Math.floor((e.clientX-box.left)*LANES/box.width));}
  board.onpointerdown=e=>{if(!['running','ready'].includes(state)||finger!==null)return;finger=e.pointerId;board.setPointerCapture(finger);pointer(e);};
  board.onpointermove=e=>{if(e.pointerId===finger)pointer(e);};
  board.onpointerup=board.onlostpointercapture=board.onpointercancel=e=>{if(e.pointerId===finger)finger=null;};
  function step(dir){position(round.lane+dir);}
  $$('.dir').forEach(b=>b.onclick=()=>{if(state==='running'||state==='ready'){step(+b.dataset.step);board.focus({preventScroll:true});}});
  const keys={ArrowLeft:-1,ArrowRight:1,KeyA:-1,KeyD:1};
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||state==='lobby'||state==='ended')return;
    if(state==='paused'){
      if(e.code==='Space'&&document.activeElement===$('#again')){e.preventDefault();if(!e.repeat)resume();}
      return;
    }
    if(e.code==='Escape'||e.code==='Space'||e.code==='KeyP'){e.preventDefault();if(!e.repeat)pause();return;}
    if(keys[e.code]){e.preventDefault();if(!e.repeat){held=keys[e.code];step(held);repeatAt=round.time+.235;}}
  });
  document.addEventListener('keyup',e=>{if(held===keys[e.code])held=0;});
  // 每一波有一条可达的金花路线；同一排物件不重叠。按抵达时刻调整间隔，换风时不追尾。
  function spawn(){
    const r=round,phase=r.phase,seq=r.wave++,lanes=[0,1,2,3,4];
    const flower=seq===0?2:choose(lanes.filter(n=>n!==r.lastFlower&&Math.abs(n-r.lastFlower)<=2));
    r.lastFlower=flower;
    const flight=[2.65,2.25,1.92][phase],hit=Math.max(r.time+flight,(r.lastHit||0)+[1.38,1.12,.95][phase]);
    if(hit>DURATION-.08){r.next=Infinity;return;}
    function add(type,n){lanes.splice(lanes.indexOf(n),1);r.items.push({type,lane:n,born:r.time,hit,resolved:false});}
    add('gold',flower);
    if(seq%7===3)add('jade',choose(lanes));
    if(seq>=1)add('storm',choose(lanes));
    if(phase===2||phase===1&&seq%2===0)add('storm',choose(lanes));
    r.lastHit=hit;r.next=r.time+[1.38,1.12,.95][phase];
  }
  function burst(o,label,color){round.effects.push({lane:o.lane,label,color,born:round.time});}
  function collect(o){
    const r=round;
    if(o.type==='gold'){
      const bonus=10+Math.min(5,r.chain)*2;r.gold++;r.chain++;r.best=Math.max(r.chain,r.best);r.score+=bonus;
      tone([523,587,659,784,880,1047][Math.min(5,r.chain-1)]);
      burst(o,`+${bonus}${r.chain>=2?'  ×'+r.chain:''}`,'#913519');
      if(r.gold<=GOAL&&r.gold%3===0){toast(r.gold===GOAL?'四艺集齐！坚持飞到终点':`收集到「${art[r.gold/3-1]}」印`,1.4);tone(1175,.25,.11);}
    }else if(o.type==='jade'){
      r.shield=true;burst(o,'护盾','#0c675a');tone(740);tone(988,.25,.12);
    }else if(r.time>=r.invincible){
      r.invincible=r.time+.78;
      if(r.shield){r.shield=false;burst(o,'已抵挡','#07594e');tone(440);}
      else{r.lives--;r.chain=0;r.flash=.3;burst(o,'−1','#b82115');tone(147,.32);}
    }
    status();
  }
  function advance(dt){
    const r=round;
    r.time=Math.min(r.time+dt,DURATION);
    if(held&&r.time>=repeatAt){step(held);repeatAt=r.time+.14;}
    r.x+=clamp(r.lane-r.x,-dt*10,dt*10);
    if(r.time>=r.until&&notice.textContent)notice.textContent='';
    const phase=Math.min(2,Math.floor(r.time/15));
    if(phase!==r.phase){r.phase=phase;status();toast(phase===1?'和风 · 风速加快':'疾风 · 最后 15 秒');}
    if(r.time>=r.next)spawn();
    for(const o of r.items){
      if(o.resolved)continue;
      const offset=r.time-o.hit;
      const inLane=Math.abs(r.x-o.lane)<(o.type==='storm'?.42:.56);
      if(inLane&&offset>=-.085&&offset<=.105){o.resolved=true;o.caught=true;collect(o);}
      if(offset>.105){o.resolved=true;if(o.type==='gold')r.chain=0;}
    }
    r.flash=Math.max(0,r.flash-dt);r.items=r.items.filter(o=>!o.caught&&r.time-o.hit<1.15);
    r.effects=r.effects.filter(e=>r.time-e.born<.75);
    seconds.textContent=Math.ceil(DURATION-r.time);timeBar.style.transform=`scaleX(${1-r.time/DURATION})`;
  }
  function icon(img,x,y,size,angle=0){
    const s=size/Math.max(img.naturalWidth,img.naturalHeight);
    pen.save();pen.translate(x,y);pen.rotate(angle);pen.scale(s,s);pen.drawImage(img,-img.naturalWidth/2,-img.naturalHeight/2);pen.restore();
  }
  function paint(){
    const r=round,t=r.time;if(!width||!height)return;
    pen.clearRect(0,0,width,height);pen.save();
    pen.fillStyle='#fffbed45';pen.fillRect(r.lane*laneSize,0,laneSize,height);
    pen.strokeStyle='#325c593b';pen.setLineDash([4,9]);pen.lineWidth=1;
    for(let n=1;n<LANES;n++){pen.beginPath();pen.moveTo(n*laneSize,0);pen.lineTo(n*laneSize,height);pen.stroke();}
    pen.setLineDash([]);
    if(!reduce){
      pen.fillStyle='#fff9d6a8';
      for(let i=0;i<25;i++){
        const yy=((i*.379+t*(.09+i%4*.025))%1)*height;
        const xx=((i*.137+t*.006)%1)*width;
        pen.beginPath();pen.ellipse(xx,yy,1.6,5,.3+Math.sin(i+t)*.8,0,Math.PI*2);pen.fill();
      }
    }
    const x=center(r.x),y=CROSS*height;
    pen.strokeStyle='#39655c44';pen.beginPath();pen.moveTo(0,y);pen.lineTo(width,y);pen.stroke();
    for(const o of r.items){
      const progress=(t-o.born)/(o.hit-o.born),yy=height*(-.075+(CROSS+.075)*progress);
      const xx=center(o.lane),turn=reduce?0:o.type==='gold'?t*1.25:Math.sin(t*4)*.07;
      icon(sprite[o.type],xx,yy,itemSize*(o.type==='storm'?1.25:1),turn);
    }
    pen.strokeStyle='#29332cbb';pen.lineWidth=1.2;pen.beginPath();pen.moveTo(x,y);pen.bezierCurveTo(x,height*.95,width*.5,height*.92,width*.5,height*1.05);pen.stroke();
    if(r.shield){pen.fillStyle='#daffdf77';pen.strokeStyle='#0c806e';pen.lineWidth=2.5;pen.beginPath();pen.arc(x,y,kiteSize*.51,0,2*Math.PI);pen.fill();pen.stroke();}
    if(t<r.invincible&&!reduce)pen.globalAlpha=.64;
    icon(player,x,y,kiteSize,reduce?0:clamp((r.lane-r.x)*.18,-.32,.32)+Math.sin(t*3)*.065);
    pen.globalAlpha=1;
    if(r.flash>0){pen.fillStyle=`rgba(210,36,18,${r.flash*.46})`;pen.fillRect(0,0,width,height);}
    for(const e of r.effects){
      const pct=(t-e.born)/.75,ex=center(e.lane);pen.globalAlpha=Math.min(1,(1-pct)*1.8);
      if(!reduce){
        for(let i=0;i<9;i++){
          const a=i*2*Math.PI/9,rad=kiteSize*(.37+.54*pct);pen.fillStyle=i%2?'#fff7b6':e.color;
          pen.beginPath();pen.arc(ex+Math.cos(a)*rad,y+Math.sin(a)*rad,3*(1-pct),0,2*Math.PI);pen.fill();
        }
      }
      const ty=y-.47*kiteSize-(reduce?12:height*.12*pct);pen.font=`bold ${clamp(laneSize*.2,15,24)}px sans-serif`;pen.textAlign='center';pen.fillStyle=e.color;pen.lineWidth=4;pen.strokeStyle='#fff8df';pen.lineJoin='round';pen.strokeText(e.label,ex,ty,laneSize*.98);pen.fillText(e.label,ex,ty,laneSize*.98);
    }
    pen.restore();
  }
  function loop(now){
    if(!['ready','running'].includes(state))return;
    let delta=clamp((now-previous)/1000,0,.25);previous=now;
    if(state==='ready'){
      countdown-=delta;round.x=round.lane;
      $('.countdown').textContent=Math.ceil(countdown);
      if(countdown<=0){state='running';$('.countdown').hidden=true;toast('接金花，躲雷云');tone(660);}
    }else{
      while(delta>0&&round.lives>0&&round.time<DURATION){const dt=Math.min(delta,1/60);advance(dt);delta-=dt;}
    }
    paint();
    if(!round.lives||round.time>=DURATION){showReport(false);return;}
    frameId=requestAnimationFrame(loop);
  }
})();
