/* Qyaya Bingo TV Display — Live Sync Renderer */
(function(){
  'use strict';
  var SNAPSHOT_KEY = 'qyaya.hall.tvSnapshot.v1';
  var THEMES = ['royal','emerald','obsidian'];
  var lastBallSeen = null;
  var lastTs = 0;

  function ballLetter(n){return n<=15?'B':n<=30?'I':n<=45?'N':n<=60?'G':'O';}
  function fmtMoney(c){
    var neg=c<0,a=Math.abs(Math.round(c)),w=Math.floor(a/100),f=String(a%100);if(f.length<2)f='0'+f;
    return (neg?'-':'')+String(w).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+'.'+f+' ETB';
  }
  function calcMoney(cards,buyInCents,cutPct){
    var pot=Math.max(0,cards)*Math.max(0,Math.round(buyInCents));
    var cut=Math.floor((pot*cutPct+50)/100);
    return {pot:pot,cut:cut,prize:pot-cut};
  }
  function escHtml(s){return String(s||'').replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c];});}

  function renderMiniGrid(mask){
    var h='<span class="tv-mini-grid">';
    for(var i=0;i<25;i++)h+='<i class="'+(mask&&mask[i]?'on':'')+'"></i>';
    return h+'</span>';
  }

  function buildConfetti(){
    var c=document.getElementById('tvConfetti');
    if(c.childElementCount)return;
    var colors=['#eab308','#22d3ee','#10b981','#f43f5e','#f97316','#ffffff'];
    var html='';
    for(var i=0;i<36;i++){
      var left=Math.round((i/36)*100);
      var delay=(Math.random()*2.4).toFixed(2);
      var dur=(2.4+Math.random()*1.6).toFixed(2);
      html+='<span class="tv-conf-piece" style="left:'+left+'%;background:'+colors[i%colors.length]+';animation-delay:'+delay+'s;animation-duration:'+dur+'s"></span>';
    }
    c.innerHTML=html;
  }

  function renderSnapshot(snap){
    if(!snap)return;
    if(snap.ts&&snap.ts<=lastTs)return;
    if(snap.ts)lastTs=snap.ts;
    var theme=THEMES[snap.themeIdx||0]||'royal';
    document.documentElement.setAttribute('data-theme',theme);
    document.documentElement.setAttribute('data-ui',snap.uiStyle||'classic');
    document.documentElement.setAttribute('data-board-layout',snap.boardLayout||'classic');
    document.documentElement.setAttribute('data-board-size',snap.boardSize||'normal');

    var m=calcMoney((snap.soldIds||[]).length,Math.round((snap.buyIn||0)*100),snap.cutPct||0);
    var zegTxt=(snap.requiredZeg||1)+' ZEG';
    document.getElementById('tvZegPill').textContent=zegTxt;
    document.getElementById('tvTopPrize').textContent=fmtMoney(m.prize);

    var showGame=(snap.status&&snap.status!=='idle');
    document.getElementById('tvHallView').classList.toggle('is-on',!showGame);
    document.getElementById('tvGameView').classList.toggle('is-on',showGame);
    document.getElementById('tvStatusPill').textContent=
      snap.status==='won'?'WINNER VERIFIED':
      snap.status==='paused'?'GAME PAUSED':
      snap.status==='running'?'LIVE GAME IN PROGRESS':
      snap.status==='stopped'?'ROUND STOPPED':'HALL LOBBY · NEXT ROUND';

    /* Hall Lobby */
    document.getElementById('tvHallPrize').textContent=fmtMoney(m.prize);
    document.getElementById('tvHallBuyin').textContent=fmtMoney(Math.round((snap.buyIn||0)*100));
    document.getElementById('tvHallSold').textContent=String((snap.soldIds||[]).length);
    document.getElementById('tvHallZeg').textContent=zegTxt;
    document.getElementById('tvMatchMode').textContent=snap.matchMode==='all'?'MATCH ALL':'MATCH ANY';
    document.getElementById('tvPatList').innerHTML=(snap.activePatterns||[]).map(function(p){
      return '<span class="tv-pat-chip">'+renderMiniGrid(p.preview)+'<span>'+escHtml(snap.lang==='am'?(p.nameAm||p.nameEn):p.nameEn)+'</span></span>';
    }).join('');

    var soldSet={};(snap.soldIds||[]).forEach(function(id){soldSet[id]=1;});
    document.getElementById('tvCardsCount').textContent=(snap.soldIds||[]).length+' / 100';
    var cgEl=document.getElementById('tvCardGrid');
    cgEl.classList.toggle('is-shuffling',!!snap.shuffling);
    var cg='';
    for(var i=1;i<=100;i++){
      var shufHit=snap.shuffling&&(Math.random()<0.22);
      cg+='<div class="tv-cbtn mono'+(soldSet[i]?' is-sold':'')+(shufHit?' is-shuf':'')+'">'+i+'</div>';
    }
    cgEl.innerHTML=cg;

    /* Live Game */
    var called=snap.called||[];
    var last=called.length?called[called.length-1]:null;
    document.getElementById('tvGameZeg').textContent=zegTxt;
    document.getElementById('tvCalledCount').textContent=called.length+'/75';
    document.getElementById('tvGameCards').textContent=String((snap.soldIds||[]).length);
    document.getElementById('tvGamePrize').textContent=fmtMoney(m.prize);
    var tjb=document.getElementById('tvJackpotBanner');
    if(snap.jackpotRound&&snap.jackpotRound.active){
      var jName=snap.lang==='am'?(snap.jackpotRound.nameAm||snap.jackpotRound.nameEn):snap.jackpotRound.nameEn;
      tjb.innerHTML='<div class="tv-jp-left">'+renderMiniGrid(snap.jackpotRound.preview)+'<div><div class="tv-jp-title">✦ JACKPOT GAME · +200.00 ETB BONUS ✦</div><div class="tv-jp-sub">Match '+escHtml(jName)+' to win the 200 ETB Jackpot!</div></div></div><span class="tv-pill" style="border-color:#fde047;color:#fde047">200 ETB</span>';
      tjb.classList.add('is-on');
    } else {
      tjb.classList.remove('is-on');
    }

    var ball=document.getElementById('tvBigBall'), halo=document.getElementById('tvHalo');
    ball.className='tv-big-ball '+(last?'ball-'+ballLetter(last):'ball-idle');
    if(last && last!==lastBallSeen){
      void ball.offsetWidth;
      ball.classList.add('pop');
      halo.classList.remove('pop');
      void halo.offsetWidth;
      var glow={B:'rgba(59,130,246,.6)',I:'rgba(239,68,68,.6)',N:'rgba(234,179,8,.65)',G:'rgba(34,197,94,.6)',O:'rgba(249,115,22,.6)'}[ballLetter(last)]||'rgba(234,179,8,.55)';
      halo.style.background='radial-gradient(circle,'+glow+',transparent 70%)';
      halo.classList.add('pop');
    }
    lastBallSeen=last;
    document.getElementById('tvBallLtr').textContent=last?ballLetter(last):'Q';
    document.getElementById('tvBallNum').textContent=last?String(last):'–';

    var rec=called.slice(-8).reverse();
    document.getElementById('tvRecentTray').innerHTML=rec.length?rec.map(function(n,idx){
      return '<span class="tv-mini-ball ball-'+ballLetter(n)+(idx===0?' is-newest':'')+'"><span>'+ballLetter(n)+'</span><span>'+n+'</span></span>';
    }).join(''):'<span style="color:#64748b;font-size:13px;font-weight:700">Waiting for first ball…</span>';

    var calledSet={};called.forEach(function(n){calledSet[n]=1;});
    var cols=[['B',1,'#2563eb'],['I',16,'#dc2626'],['N',31,'#ca8a04'],['G',46,'#16a34a'],['O',61,'#ea580c']];
    document.getElementById('tvBoard75').innerHTML=cols.map(function(col){
      var cells='';
      for(var n=col[1];n<col[1]+15;n++){
        cells+='<div class="tv-b-cell mono'+(calledSet[n]?' is-on':'')+(last===n?' is-last':'')+'">'+n+'</div>';
      }
      return '<div class="tv-b-col"><div class="tv-b-hdr" style="background:'+col[2]+'">'+col[0]+'</div><div class="tv-b-cells">'+cells+'</div></div>';
    }).join('');

    var vo=document.getElementById('tvVerdict');
    if(snap.winner){
      buildConfetti();
      vo.classList.add('is-open');
      document.getElementById('tvWinJackpot').style.display=snap.winner.jackpotWon?'inline-block':'none';
      document.getElementById('tvWinTitle').textContent=escHtml(snap.winner.playerName||('Cartela #'+snap.winner.cardId))+' (Card #'+snap.winner.cardId+')';
      document.getElementById('tvWinSub').textContent=(snap.winner.completed||1)+'/'+(snap.winner.required||1)+' Zeg · '+(snap.winner.patterns||[]).join(', ')+' · Prize: '+fmtMoney(m.prize);
      var grid=snap.winnerGrid||[];
      var vh='';
      for(var r=0;r<5;r++)for(var c=0;c<5;c++){
        var val=grid[r]?grid[r][c]:0, idx=r*5+c, isWin=!!(snap.winner.cells&&snap.winner.cells[idx]), isDaub=val===0||!!calledSet[val];
        vh+='<div class="tv-v-cell mono'+(isWin?' win':isDaub?' daub':'')+'">'+(val===0?'★':val)+'</div>';
      }
      document.getElementById('tvWinCard').innerHTML=vh;
    } else {
      vo.classList.remove('is-open');
    }
  }

  function loadInitial(){
    try{
      var raw=localStorage.getItem(SNAPSHOT_KEY);
      if(raw)renderSnapshot(JSON.parse(raw));
    }catch(e){}
  }

  if('BroadcastChannel' in window){
    var ch=new BroadcastChannel('qyaya_tv_sync');
    ch.onmessage=function(e){if(e.data)renderSnapshot(e.data);};
  }
  window.addEventListener('storage',function(e){
    if(e.key===SNAPSHOT_KEY&&e.newValue){
      try{renderSnapshot(JSON.parse(e.newValue));}catch(err){}
    }
  });
  document.getElementById('tvFsBtn').onclick=function(){
    if(!document.fullscreenElement){document.documentElement.requestFullscreen().catch(function(){});}
    else{document.exitFullscreen().catch(function(){});}
  };
  function pollLanState(){
    if(location.protocol.indexOf('http')!==0||!window.fetch)return;
    fetch('/api/tv-state?since='+lastTs,{cache:'no-store'})
      .then(function(r){return r.status===200?r.json():null;})
      .then(function(snap){if(snap)renderSnapshot(snap);})
      .catch(function(){})
      .finally(function(){setTimeout(pollLanState,400);});
  }
  loadInitial();
  pollLanState();
})();
