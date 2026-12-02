/* Qyaya Bingo v1.8 — Android Mobile Cashier Client */
(function(){
  'use strict';
  var lastTs=0, latest=null, pinPrompted=false;
  var PIN_KEY='qyaya.hall.pin';
  function getPin(){
    try{
      var m=location.search.match(/[?&]pin=([^&]+)/);
      if(m){var p=decodeURIComponent(m[1]);localStorage.setItem(PIN_KEY,p);return p;}
      return localStorage.getItem(PIN_KEY)||'';
    }catch(e){return '';}
  }
  function askPin(){
    if(pinPrompted)return '';
    pinPrompted=true;
    var p=prompt('Enter Hall PIN:');
    if(p!==null){try{localStorage.setItem(PIN_KEY,p.trim());}catch(e){}return p.trim();}
    return '';
  }
  function fmtShort(c){return Math.round(c/100).toLocaleString()+' ETB';}
  function toast(msg){var el=document.getElementById('mToast');el.textContent=msg;el.classList.add('show');clearTimeout(toast._t);toast._t=setTimeout(function(){el.classList.remove('show');},2200);}
  function postAction(act){
    return fetch('/api/seller-action',{method:'POST',headers:{'Content-Type':'application/json','X-Hall-Pin':getPin()},body:JSON.stringify(act)})
      .then(function(r){if(r.status===401&&askPin()){return postAction(act);}})
      .catch(function(){toast('Check internet / Wi-Fi connection');});
  }

  function render(snap){
    if(!snap)return;
    if(snap.ts&&snap.ts<=lastTs)return;
    if(snap.ts)lastTs=snap.ts;
    latest=snap;

    var locked=(snap.status==='running'||snap.status==='paused');
    document.getElementById('mStatus').textContent=locked?'Round Running (Locked)':'Ready · Tap to Sell';
    document.getElementById('mShuffleBtn').disabled=locked;

    var sold=snap.soldIds||[], soldSet={};
    sold.forEach(function(id){soldSet[id]=1;});
    var pot=sold.length*Math.round((snap.buyIn||0)*100);
    var cut=Math.floor((pot*(snap.cutPct||0)+50)/100);
    document.getElementById('mSold').textContent=String(sold.length);
    document.getElementById('mCash').textContent=fmtShort(pot);
    document.getElementById('mPrize').textContent=fmtShort(pot-cut);

    var grid=document.getElementById('mGrid');
    grid.classList.toggle('is-shuffling',!!snap.shuffling);
    var html='';
    for(var i=1;i<=100;i++){
      html+='<button class="m-cbtn mono'+(soldSet[i]?' is-sold':'')+'" data-cid="'+i+'"'+(locked?' disabled':'')+'>'+i+'</button>';
    }
    grid.innerHTML=html;
    grid.querySelectorAll('[data-cid]').forEach(function(b){
      b.onclick=function(){
        if(locked)return;
        var id=Number(b.getAttribute('data-cid'));
        b.classList.toggle('is-sold');
        postAction({type:'toggleCard',cardId:id});
      };
    });

    document.getElementById('mCardSel').innerHTML=sold.map(function(id){return '<option value="'+id+'">#'+id+'</option>';}).join('');
  }

  document.getElementById('mJumpBtn').onclick=function(){
    var n=Number(document.getElementById('mSearchIn').value);
    if(!(n>=1&&n<=100)){toast('Enter 1–100');return;}
    if(latest&&(latest.status==='running'||latest.status==='paused')){toast('Round is locked');return;}
    document.getElementById('mSearchIn').value='';
    postAction({type:'toggleCard',cardId:n});
    toast('Toggled Cartela #'+n);
  };
  document.getElementById('mAssignBtn').onclick=function(){
    var cid=document.getElementById('mCardSel').value, nm=document.getElementById('mNameIn').value.trim();
    if(!cid||!nm)return;
    postAction({type:'assignPlayer',cardId:cid,name:nm});
    document.getElementById('mNameIn').value='';
    toast('Saved #'+cid+' · '+nm);
  };
  document.getElementById('mShuffleBtn').onclick=function(){
    postAction({type:'shuffle'});
    toast('Shuffling cartelas…');
  };

  function poll(){
    fetch('/api/tv-state?since='+lastTs,{cache:'no-store'})
      .then(function(r){return r.status===200?r.json():null;})
      .then(function(s){if(s)render(s);})
      .catch(function(){})
      .finally(function(){setTimeout(poll,400);});
  }
  poll();
})();
