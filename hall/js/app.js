/* Qyaya Bingo Hall Console v1.8 — Offline Single-File Engine */
(function(){
  'use strict';
  var BUILD = 'v1.8';
  var SEED_CUSTOM_PATTERNS = [];
  var SEED_LEDGER = [];
  var CUTS = [10,20,25,30,35,40];
  var THEMES = ['royal','emerald','obsidian'];
  var UI_STYLES = ['classic','luxury','neon'];
  var BOARD_LAYOUTS = ['classic','wide-rows','cinema','jumbo'];
  var BOARD_SIZES = ['normal','large','jumbo'];
  var LEDGER_KEY = 'qyaya.hall.ledger.v1';
  var PAT_KEY = 'qyaya.hall.customPatterns.v1';
  var COOLDOWN_KEY = 'qyaya.hall.recentWinners.v1';
  var TV_SNAPSHOT_KEY = 'qyaya.hall.tvSnapshot.v1';
  var SESSION_KEY = 'qyaya.hall.session.v1';
  var PREFS_KEY = 'qyaya.hall.prefs.v1';
  var JACKPOT_KEY = 'qyaya.hall.jackpot.v1';
  var JACKPOT_THRESHOLD_CENTS = 150000;
  var JACKPOT_PRIZE_CENTS = 20000;
  var JACKPOT_WINDOW = 11;
  var JACKPOT_PATTERNS = ['four_corners', 'diagonals', 'letter_l'];
  var tvChannel = ('BroadcastChannel' in window) ? new BroadcastChannel('qyaya_tv_sync') : null;
  var WINNER_COOLDOWN = 4;
  var IS_TV_CLIENT = (location.search.indexOf('tv=1') >= 0);
  function escHtml(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c];});}
  var I18N = {
    en: {
      tab_hall:'Hall', tab_game:'Game', tab_money:'Money', tab_voice:'Voice',
      btn_theme:'Theme', btn_tv:'TV mode', btn_tv_link:'TV link',
      btn_start:'Start game', btn_call:'▶ Call ball', btn_auto:'⟳ Auto',
      btn_pause:'❚❚ Pause', btn_undo:'↩ Undo', btn_stop:'■ Stop',
      btn_bingo:'✦ BINGO!', btn_remove:'Remove cartela', btn_new_game:'New game',
      btn_new_save:'New game & Save profit', mode_any:'Match ANY selected', mode_all:'Match ALL selected',
      sound_on:'🔊 Sound', sound_off:'🔇 Muted'
    },
    am: {
      tab_hall:'አዳራሽ', tab_game:'ጨዋታ', tab_money:'ገንዘብ', tab_voice:'ድምጽ',
      btn_theme:'ገጽታ', btn_tv:'TV ሁነታ', btn_tv_link:'TV ሊንክ',
      btn_start:'ጨዋታ ጀምር', btn_call:'▶ ኳስ ጥራ', btn_auto:'⟳ በራስ-ሰር',
      btn_pause:'❚❚ አቁም', btn_undo:'↩ መልስ', btn_stop:'■ አቋርጥ',
      btn_bingo:'✦ ቢንጎ!', btn_remove:'ካርቴላ አውጣ', btn_new_game:'አዲስ ጨዋታ',
      btn_new_save:'አዲስ ጨዋታ እና ትርፍ አስቀምጥ', mode_any:'ማንኛውንም የተመረጠ', mode_all:'ሁሉንም የተመረጡ',
      sound_on:'🔊 ድምጽ', sound_off:'🔇 ዝም'
    }
  };

  /* 1. Exact 100 Printed Cartelas (QYAYA_FIXED_DECK_V1, #1–#100) */
  var RAW_DECK = [[[6,26,38,51,62],[15,28,42,52,67],[13,27,0,58,75],[7,30,45,55,65],[12,16,34,49,71]],[[3,21,42,55,74],[10,16,45,54,61],[5,29,0,48,65],[15,19,31,59,63],[6,27,32,58,67]],[[6,30,42,59,71],[10,17,39,53,74],[5,28,0,55,70],[12,21,31,52,75],[11,18,41,48,72]],[[8,21,40,59,75],[9,20,32,58,71],[2,19,0,49,69],[12,24,41,52,73],[10,17,34,53,62]],[[1,28,45,60,66],[7,25,35,49,69],[2,24,0,51,64],[8,30,41,50,67],[9,19,39,53,62]],[[5,30,38,58,63],[15,28,32,55,61],[14,20,0,57,67],[3,16,36,56,73],[1,29,39,48,66]],[[5,17,34,56,69],[9,21,33,55,62],[4,25,0,51,64],[11,19,41,47,71],[3,28,36,54,66]],[[11,23,40,48,61],[14,22,36,46,73],[12,26,0,56,74],[7,28,37,47,72],[9,20,44,51,68]],[[4,23,34,46,67],[11,30,36,52,69],[12,28,0,47,61],[13,17,42,48,65],[9,21,32,59,62]],[[5,21,37,54,70],[7,19,41,60,72],[10,29,0,50,75],[12,16,36,49,67],[2,27,39,52,61]],[[13,26,33,60,75],[10,23,37,50,61],[14,27,0,56,68],[2,28,41,47,69],[15,19,44,53,67]],[[9,29,44,55,72],[13,19,41,47,63],[8,21,0,57,68],[3,30,43,54,67],[11,26,42,58,62]],[[7,29,33,48,68],[11,17,37,53,67],[15,28,0,47,69],[8,26,38,60,61],[12,24,41,52,63]],[[14,21,42,60,65],[2,28,34,46,72],[6,27,0,56,66],[12,25,37,54,61],[5,29,35,49,64]],[[11,23,35,48,74],[3,25,40,57,75],[10,21,0,60,67],[8,24,42,58,61],[5,18,36,53,70]],[[11,26,38,56,70],[4,17,32,51,73],[3,30,0,49,63],[1,16,43,60,74],[13,20,31,58,64]],[[2,30,36,53,75],[5,23,42,47,68],[14,25,0,56,64],[10,27,41,60,69],[4,16,32,54,73]],[[1,25,43,57,73],[11,16,39,50,66],[9,20,0,58,64],[2,19,42,55,67],[14,26,44,46,68]],[[8,23,35,58,69],[14,20,38,52,75],[4,30,0,48,66],[9,21,37,56,70],[12,25,40,51,68]],[[15,19,40,48,74],[8,27,37,52,67],[12,29,0,57,70],[11,24,39,54,75],[6,22,44,58,61]],[[9,29,34,60,65],[12,19,31,48,73],[5,22,0,49,70],[14,26,42,58,67],[13,21,45,46,64]],[[5,25,37,55,73],[7,17,38,56,64],[15,27,0,48,68],[12,23,31,54,61],[10,24,42,47,70]],[[14,30,39,56,69],[4,24,37,50,74],[5,22,0,57,66],[13,16,40,51,62],[8,21,32,54,75]],[[10,18,37,53,64],[8,17,38,46,65],[11,25,0,47,69],[2,20,32,55,72],[13,28,40,56,75]],[[4,25,38,55,66],[11,16,32,47,75],[9,28,0,54,71],[8,27,37,56,61],[15,22,31,53,72]],[[1,28,31,57,71],[13,25,45,49,72],[12,16,0,58,66],[14,20,44,47,63],[8,24,34,60,68]],[[6,21,32,46,71],[13,30,40,58,62],[8,16,0,60,70],[11,17,43,56,66],[12,28,34,57,75]],[[2,18,38,53,62],[12,23,45,51,65],[14,28,0,47,69],[5,22,34,60,75],[9,24,44,52,61]],[[10,19,32,51,62],[13,27,44,55,73],[12,28,0,60,64],[5,20,40,47,74],[2,16,35,57,71]],[[14,22,38,51,72],[6,20,36,56,65],[12,28,0,47,63],[10,24,35,55,70],[7,23,32,50,68]],[[6,28,31,55,65],[13,22,37,58,67],[11,30,0,46,64],[5,18,33,50,74],[14,25,44,47,62]],[[13,17,40,53,69],[1,18,41,47,68],[5,29,0,55,65],[6,25,32,57,75],[4,22,34,59,74]],[[12,28,40,53,73],[9,25,45,56,64],[3,22,0,58,61],[5,18,32,48,72],[11,21,44,60,68]],[[11,26,39,53,73],[8,24,37,49,64],[4,29,0,46,69],[6,23,41,48,71],[7,27,43,57,61]],[[1,29,41,50,71],[12,16,32,49,73],[3,19,0,58,67],[7,23,40,53,69],[10,28,36,46,63]],[[12,19,45,55,62],[14,22,32,57,70],[10,20,0,47,61],[13,26,34,49,67],[8,16,39,46,65]],[[1,22,33,47,71],[11,30,45,59,65],[10,26,0,51,75],[5,17,39,54,66],[3,28,35,60,73]],[[9,16,44,60,66],[10,18,38,57,75],[11,27,0,52,73],[5,30,42,58,71],[8,22,32,46,69]],[[3,28,34,56,67],[9,21,43,48,68],[12,19,0,46,69],[14,18,37,59,61],[2,16,40,49,70]],[[12,28,43,55,70],[8,23,34,59,65],[13,29,0,54,68],[14,19,36,47,73],[4,25,35,58,62]],[[14,27,31,57,69],[2,28,44,54,66],[8,20,0,49,71],[13,17,45,58,64],[9,30,43,51,67]],[[10,24,42,52,66],[2,17,33,51,72],[12,16,0,59,65],[3,23,38,49,73],[8,28,35,47,69]],[[4,22,35,48,68],[1,29,37,51,75],[10,18,0,60,71],[14,26,44,50,70],[8,30,43,55,66]],[[3,17,40,60,67],[14,18,41,53,61],[11,27,0,59,65],[2,19,31,50,74],[1,28,43,51,73]],[[10,23,37,59,69],[9,24,32,51,62],[14,16,0,46,72],[13,18,40,56,74],[12,25,42,55,63]],[[7,29,33,49,75],[1,24,42,48,70],[5,22,0,55,73],[14,21,45,58,62],[3,27,38,59,74]],[[6,27,31,55,72],[14,17,42,52,61],[12,25,0,47,74],[13,19,44,53,65],[2,18,39,56,68]],[[14,24,39,49,66],[15,19,35,52,75],[4,16,0,57,65],[8,22,40,60,71],[10,23,44,48,63]],[[3,19,35,59,69],[1,24,44,48,64],[6,16,0,56,68],[4,28,45,47,66],[12,17,33,60,72]],[[13,22,34,58,67],[7,19,31,50,75],[4,23,0,55,74],[8,24,42,60,71],[6,20,32,57,72]],[[14,27,41,53,71],[13,25,34,48,63],[5,16,0,47,65],[8,17,35,56,74],[9,19,40,57,62]],[[5,18,41,50,67],[12,26,39,47,64],[6,23,0,48,66],[2,19,35,58,68],[15,25,40,53,75]],[[10,18,34,53,67],[9,16,42,48,75],[6,22,0,60,63],[13,20,33,54,62],[5,26,41,46,68]],[[6,25,45,46,62],[5,21,38,50,63],[11,17,0,55,71],[9,19,42,51,72],[4,28,32,58,68]],[[3,24,33,52,63],[7,28,38,53,71],[4,16,0,49,69],[9,23,44,59,70],[6,22,36,58,66]],[[7,19,42,52,71],[11,25,32,57,70],[14,22,0,60,65],[9,18,40,49,61],[2,17,31,55,68]],[[10,28,37,54,61],[1,27,33,49,70],[4,21,0,51,68],[6,25,44,46,63],[13,24,41,55,74]],[[4,21,40,47,61],[13,20,31,52,66],[10,25,0,49,69],[12,27,38,51,70],[15,22,45,56,64]],[[11,25,41,51,68],[12,21,39,59,72],[9,23,0,55,65],[13,27,37,50,64],[15,19,44,52,63]],[[13,29,37,53,67],[6,27,42,57,68],[9,23,0,60,74],[3,18,41,51,65],[1,26,38,58,69]],[[4,16,41,59,65],[11,27,40,55,70],[13,28,0,51,75],[7,17,42,60,64],[3,30,39,57,72]],[[8,28,40,57,75],[1,18,44,48,61],[7,21,0,47,67],[12,24,32,60,65],[6,30,37,52,73]],[[2,26,41,51,69],[8,25,37,49,66],[6,16,0,56,63],[7,17,38,48,67],[13,18,32,55,73]],[[11,19,39,53,73],[1,28,35,60,65],[8,25,0,48,70],[4,26,38,57,67],[2,29,34,58,69]],[[1,20,34,46,67],[14,16,39,49,66],[4,27,0,47,75],[9,30,45,57,74],[6,17,33,58,65]],[[3,16,33,50,71],[1,28,45,46,63],[14,29,0,57,69],[6,25,41,60,64],[2,22,34,52,73]],[[13,28,35,57,64],[15,23,43,52,71],[7,20,0,51,61],[14,30,37,47,75],[2,19,40,48,63]],[[12,18,43,52,74],[5,30,45,47,73],[8,16,0,51,71],[7,20,42,59,75],[3,24,38,56,70]],[[9,27,40,52,61],[14,22,33,55,69],[5,29,0,57,66],[13,16,38,49,62],[7,20,37,51,75]],[[11,30,39,60,73],[13,18,36,49,75],[12,24,0,51,67],[10,19,34,56,69],[15,21,32,57,71]],[[5,29,36,59,73],[15,16,35,53,64],[12,24,0,49,70],[4,30,40,60,63],[1,17,41,46,66]],[[2,19,44,54,67],[3,17,42,58,63],[14,26,0,57,66],[6,28,35,48,68],[13,21,43,46,62]],[[15,20,33,56,75],[8,24,43,48,66],[1,23,0,60,63],[9,21,31,59,65],[5,16,32,47,70]],[[4,26,31,57,71],[1,18,41,46,65],[12,24,0,55,61],[6,30,35,50,73],[13,21,32,53,66]],[[11,29,34,55,71],[4,18,35,60,65],[12,17,0,57,66],[8,19,37,53,74],[5,30,42,56,63]],[[8,20,33,50,75],[4,22,35,47,62],[7,23,0,52,69],[2,25,40,56,61],[11,26,44,49,63]],[[15,23,43,48,62],[5,29,38,59,73],[9,28,0,52,69],[8,25,37,50,75],[1,17,45,46,64]],[[6,16,34,54,62],[11,18,39,53,64],[4,28,0,49,67],[1,30,45,57,63],[7,22,42,50,69]],[[9,29,38,55,68],[4,24,45,50,63],[7,20,0,58,69],[13,16,32,59,66],[14,21,33,48,61]],[[2,17,36,59,69],[1,21,37,56,66],[15,16,0,49,62],[14,24,34,53,74],[8,29,39,57,73]],[[14,19,36,46,72],[8,20,41,56,62],[12,16,0,47,65],[4,22,33,52,63],[10,29,40,49,73]],[[3,17,34,58,70],[2,24,45,55,75],[13,20,0,54,66],[6,29,31,49,67],[7,22,40,60,73]],[[8,20,35,52,74],[10,25,31,57,67],[3,17,0,59,72],[15,29,37,53,71],[13,22,39,47,69]],[[14,20,42,57,64],[9,30,38,54,73],[3,16,0,51,61],[11,25,40,58,75],[8,22,45,56,71]],[[9,19,44,55,70],[4,25,39,59,62],[12,24,0,48,67],[15,22,35,60,72],[10,27,31,46,75]],[[1,30,34,49,63],[13,20,44,48,72],[3,25,0,59,64],[2,18,35,47,61],[11,16,38,56,65]],[[7,22,43,59,69],[4,30,33,48,62],[2,19,0,53,61],[10,16,32,51,65],[6,20,45,49,72]],[[5,28,32,52,68],[12,26,42,58,75],[9,23,0,56,61],[1,22,35,50,69],[8,27,44,55,74]],[[5,20,33,48,73],[3,24,37,60,64],[13,21,0,58,68],[14,18,38,59,63],[15,22,45,54,69]],[[6,28,39,59,75],[3,19,31,52,73],[15,16,0,58,65],[10,27,32,55,61],[2,18,34,53,71]],[[8,18,45,58,65],[15,17,42,56,71],[12,24,0,59,68],[13,29,41,50,66],[4,30,36,54,62]],[[4,21,45,58,65],[14,16,41,52,72],[3,27,0,53,74],[2,29,43,60,66],[13,26,37,47,75]],[[4,29,41,47,74],[12,30,32,56,73],[10,16,0,52,63],[1,28,42,53,67],[15,27,37,51,61]],[[1,27,36,55,71],[6,29,41,46,65],[5,20,0,56,70],[4,23,40,60,67],[7,19,39,49,63]],[[15,24,34,58,72],[3,30,36,54,65],[12,26,0,50,64],[9,28,42,60,66],[2,25,31,51,73]],[[8,24,40,60,66],[13,28,35,57,73],[10,22,0,46,65],[6,29,32,51,74],[15,20,38,48,68]],[[4,16,36,59,71],[7,24,40,51,68],[15,18,0,49,75],[14,27,38,50,69],[5,17,37,47,73]],[[7,16,45,50,72],[15,29,40,54,71],[1,27,0,56,75],[2,18,33,46,68],[9,20,32,58,62]],[[9,30,38,59,71],[1,29,31,57,74],[15,27,0,51,65],[12,23,41,54,67],[3,19,39,53,64]],[[14,26,42,55,75],[4,23,35,52,62],[7,28,0,47,65],[12,30,31,50,64],[3,16,39,53,70]]];
  var CARTELAS = RAW_DECK.map(function(grid, idx){ return { id: idx + 1, grid: grid }; });
  function ballLetter(n){return n<=15?'B':n<=30?'I':n<=45?'N':n<=60?'G':'O';}

  /* 2. 20 Preset Winning Patterns + Custom Patterns + Zeg Win-Count Evaluator */
  function mCoords(arr){var m=[];for(var i=0;i<25;i++)m.push(0);arr.forEach(function(p){m[p[0]*5+p[1]]=1;});return m;}
  function mRow(r){return mCoords([[r,0],[r,1],[r,2],[r,3],[r,4]]);}
  function mCol(c){return mCoords([[0,c],[1,c],[2,c],[3,c],[4,c]]);}
  function mComb(a,b){return a.map(function(v,i){return v||b[i]?1:0;});}
  function mPred(fn){var m=[];for(var r=0;r<5;r++)for(var c=0;c<5;c++)m.push(fn(r,c)?1:0);return m;}
  var dMain=mCoords([[0,0],[1,1],[2,2],[3,3],[4,4]]),dAnti=mCoords([[0,4],[1,3],[2,2],[3,1],[4,0]]);
  var PRESETS = [
    {id:'any_row',nameEn:'Any row',nameAm:'ማንኛውም ረድፍ',preview:mRow(0),masks:[mRow(0),mRow(1),mRow(2),mRow(3),mRow(4)]},
    {id:'any_col',nameEn:'Any column',nameAm:'ማንኛውም አምድ',preview:mCol(0),masks:[mCol(0),mCol(1),mCol(2),mCol(3),mCol(4)]},
    {id:'diagonals',nameEn:'Diagonals',nameAm:'ሰያፍ መስመር',preview:dMain,masks:[dMain,dAnti]},
    {id:'x_shape',nameEn:'X shape',nameAm:'X ቅርጽ',preview:mComb(dMain,dAnti),masks:[mComb(dMain,dAnti)]},
    {id:'four_corners',nameEn:'Four corners',nameAm:'አራት ማዕዘኖች',preview:mCoords([[0,0],[0,4],[4,0],[4,4]]),masks:[mCoords([[0,0],[0,4],[4,0],[4,4]])]},
    {id:'cross',nameEn:'Cross',nameAm:'መስቀል',preview:mComb(mRow(2),mCol(2)),masks:[mComb(mRow(2),mCol(2))]},
    {id:'picture_frame',nameEn:'Picture frame',nameAm:'የስዕል ክፈፍ',preview:mPred(function(r,c){return r===0||r===4||c===0||c===4;}),masks:[mPred(function(r,c){return r===0||r===4||c===0||c===4;})]},
    {id:'inner_square',nameEn:'Inner square',nameAm:'የውስጥ ካሬ',preview:mPred(function(r,c){return r>=1&&r<=3&&c>=1&&c<=3;}),masks:[mPred(function(r,c){return r>=1&&r<=3&&c>=1&&c<=3;})]},
    {id:'top_two_rows',nameEn:'Top two rows',nameAm:'ላይኛው ሁለት ረድፎች',preview:mComb(mRow(0),mRow(1)),masks:[mComb(mRow(0),mRow(1))]},
    {id:'bottom_two_rows',nameEn:'Bottom two rows',nameAm:'ታችኛው ሁለት ረድፎች',preview:mComb(mRow(3),mRow(4)),masks:[mComb(mRow(3),mRow(4))]},
    {id:'left_two_cols',nameEn:'Left two columns',nameAm:'ግራ ሁለት አምዶች',preview:mComb(mCol(0),mCol(1)),masks:[mComb(mCol(0),mCol(1))]},
    {id:'right_two_cols',nameEn:'Right two columns',nameAm:'ቀኝ ሁለት አምዶች',preview:mComb(mCol(3),mCol(4)),masks:[mComb(mCol(3),mCol(4))]},
    {id:'middle_row',nameEn:'Middle row',nameAm:'መካከለኛ ረድፍ',preview:mRow(2),masks:[mRow(2)]},
    {id:'column_3',nameEn:'Column 3',nameAm:'አምድ 3 (N)',preview:mCol(2),masks:[mCol(2)]},
    {id:'postage_stamps',nameEn:'Postage stamps',nameAm:'ቴምብር (2×2)',preview:mCoords([[0,3],[0,4],[1,3],[1,4]]),masks:[mCoords([[0,0],[0,1],[1,0],[1,1]]),mCoords([[0,3],[0,4],[1,3],[1,4]]),mCoords([[3,0],[3,1],[4,0],[4,1]]),mCoords([[3,3],[3,4],[4,3],[4,4]])]},
    {id:'letter_t',nameEn:'Letter T',nameAm:'ፊደል T',preview:mComb(mRow(0),mCol(2)),masks:[mComb(mRow(0),mCol(2))]},
    {id:'letter_h',nameEn:'Letter H',nameAm:'ፊደል H',preview:mComb(mComb(mCol(0),mCol(4)),mRow(2)),masks:[mComb(mComb(mCol(0),mCol(4)),mRow(2))]},
    {id:'letter_l',nameEn:'Letter L',nameAm:'ፊደል L',preview:mComb(mCol(0),mRow(4)),masks:[mComb(mCol(0),mRow(4))]},
    {id:'checkerboard',nameEn:'Checkerboard',nameAm:'ቼከርቦርድ',preview:mPred(function(r,c){return(r+c)%2===0;}),masks:[mPred(function(r,c){return(r+c)%2===0;}),mPred(function(r,c){return(r+c)%2===1;})]},
    {id:'blackout',nameEn:'Blackout',nameAm:'ሙሉ ካርድ',preview:mPred(function(){return true;}),masks:[mPred(function(){return true;})]}
  ];

  function getDistinctMasks(pats){
    var seen={}, out=[];
    pats.forEach(function(p){
      p.masks.forEach(function(m){
        var k=m.join('');
        if(!seen[k]){
          var entry={mask:m,pats:[p]};
          seen[k]=entry;
          out.push(entry);
        } else if(seen[k].pats.indexOf(p)<0){
          seen[k].pats.push(p);
        }
      });
    });
    return out;
  }

  /* 3. IndexedDB Voice Studio + Audio Engine (Pop + Good Bingo! + Not-a-Winner) */
  var VOICE_DB='qyaya_voice_v1', VOICE_STORE='clips';
  var voiceClips={};
  var voiceUrls={};
  function openVoiceDb(){
    return new Promise(function(res,rej){
      if(!('indexedDB' in window))return res(null);
      var req=indexedDB.open(VOICE_DB,1);
      req.onupgradeneeded=function(){if(!req.result.objectStoreNames.contains(VOICE_STORE))req.result.createObjectStore(VOICE_STORE);};
      req.onsuccess=function(){res(req.result);};
      req.onerror=function(){rej(req.error);};
    });
  }
  function loadAllClips(){
    return openVoiceDb().then(function(db){
      if(!db)return;
      return new Promise(function(res){
        var tx=db.transaction(VOICE_STORE,'readonly'),st=tx.objectStore(VOICE_STORE),cur=st.openCursor();
        cur.onsuccess=function(e){
          var c=e.target.result;
          if(c){voiceClips[c.key]=c.value;c.continue();}else res();
        };
        cur.onerror=function(){res();};
      });
    }).catch(function(){});
  }
  function saveVoiceClip(key,blob){
    voiceClips[key]=blob;
    if(voiceUrls[key]){try{URL.revokeObjectURL(voiceUrls[key]);}catch(e){}delete voiceUrls[key];}
    return openVoiceDb().then(function(db){
      if(!db)return;
      return new Promise(function(res){
        var tx=db.transaction(VOICE_STORE,'readwrite');
        tx.objectStore(VOICE_STORE).put(blob,key);
        tx.oncomplete=function(){res();};
        tx.onerror=function(){res();};
      });
    });
  }
  function deleteVoiceClip(key){
    delete voiceClips[key];
    if(voiceUrls[key]){try{URL.revokeObjectURL(voiceUrls[key]);}catch(e){}delete voiceUrls[key];}
    return openVoiceDb().then(function(db){
      if(!db)return;
      return new Promise(function(res){
        var tx=db.transaction(VOICE_STORE,'readwrite');
        tx.objectStore(VOICE_STORE).delete(key);
        tx.oncomplete=function(){res();};
        tx.onerror=function(){res();};
      });
    });
  }
  var activeBallAudio=null;
  var amPackMiss={};
  function amharicNumberWord(n){
    var ones=['','አንድ','ሁለት','ሶስት','አራት','አምስት','ስድስት','ሰባት','ስምንት','ዘጠኝ'];
    var tens=['','አስር','ሃያ','ሰላሳ','አርባ','ሃምሳ','ስልሳ','ሰባ'];
    var teens=['አስር','አስራ አንድ','አስራ ሁለት','አስራ ሶስት','አስራ አራት','አስራ አምስት','አስራ ስድስት','አስራ ሰባት','አስራ ስምንት','አስራ ዘጠኝ'];
    if(n<10)return ones[n];
    if(n>=10&&n<20)return teens[n-10];
    var t=Math.floor(n/10),o=n%10;
    return o===0?tens[t]:(tens[t]+' '+ones[o]);
  }
  function amharicSlotPhrase(key){
    if(key==='win')return {am:'ጉድ ቢንጎ! እንኳን ደስ አላችሁ! አሸናፊ አግኝተናል!',hint:'Good Bingo! Enkuan des alachu!'};
    if(key==='lose')return {am:'ገና አልወጣም! ጨዋታውን ይቀጥሉ!',hint:'Gena alwetam! Chewatawun yiketilu!'};
    if(key==='applause')return {am:'የደስታ ጭብጨባ',hint:'Crowd cheering / applause'};
    if(key==='start')return {am:'አዲስ ጨዋታ ተጀምሯል! መልካም እድል!',hint:'Adis chewata tejemrual! Melkam edil!'};
    if(key==='jackpot')return {am:'ጃክፖት ጨዋታ! ሁለት መቶ ብር ቦነስ!',hint:'Jackpot chewata! Hulet meto birr bonus!'};
    var n=Number(key);
    if(n>=1&&n<=75){
      var ltrAm={B:'ቢ',I:'አይ',N:'ኤን',G:'ጂ',O:'ኦ'}[ballLetter(n)];
      return {am:ltrAm+' '+amharicNumberWord(n),hint:ballLetter(n)+'-'+n+' in Amharic'};
    }
    return {am:'',hint:''};
  }
  function nextVoiceSlot(key){
    var order=['win','lose','applause','start','jackpot'];
    for(var i=1;i<=75;i++)order.push(String(i));
    var idx=order.indexOf(String(key));
    return (idx>=0&&idx+1<order.length)?order[idx+1]:order[0];
  }
  function playSavedClip(key){
    var b=voiceClips[key];
    if(!b)return false;
    try{
      if(!voiceUrls[key])voiceUrls[key]=URL.createObjectURL(b);
      var isBall=/^\d+$/.test(String(key));
      if(isBall&&activeBallAudio){try{activeBallAudio.pause();activeBallAudio.currentTime=0;}catch(e){}}
      var a=new Audio(voiceUrls[key]);
      if(isBall)activeBallAudio=a;
      a.play().catch(function(){});
      return true;
    }catch(e){return false;}
  }
  function playClipOrAmPack(key, onMissing){
    if(playSavedClip(key))return;
    if(state.lang==='am'&&location.protocol.indexOf('http')===0&&!amPackMiss[key]){
      var isBall=/^\d+$/.test(String(key));
      if(isBall&&activeBallAudio){try{activeBallAudio.pause();activeBallAudio.currentTime=0;}catch(e){}}
      var a=new Audio('audio/am/'+encodeURIComponent(key)+'.mp3');
      if(isBall)activeBallAudio=a;
      var handled=false;
      a.onerror=function(){if(!handled){handled=true;amPackMiss[key]=1;if(onMissing)onMissing();}};
      a.play().catch(function(){if(!handled){handled=true;amPackMiss[key]=1;if(onMissing)onMissing();}});
      return;
    }
    if(onMissing)onMissing();
  }
  function speakWithAmFallback(amText, enText){
    try{
      if(!('speechSynthesis' in window))return;
      window.speechSynthesis.cancel();
      var voices=window.speechSynthesis.getVoices()||[];
      var amVoice=null;
      if(state.lang==='am'){
        for(var i=0;i<voices.length;i++){
          if(/^am\b/i.test(voices[i].lang||'')){amVoice=voices[i];break;}
        }
      }
      var u=new SpeechSynthesisUtterance((state.lang==='am'&&amVoice&&amText)?amText:enText);
      if(state.lang==='am'&&amVoice){u.voice=amVoice;u.lang=amVoice.lang;}
      else{u.lang='en-US';}
      u.rate=1.02;
      window.speechSynthesis.speak(u);
    }catch(e){}
  }
  function normalizeSlotKey(raw){
    var base=String(raw||'').replace(/^.*[\\/]/,'').replace(/\.[^.]+$/,'').trim().toLowerCase();
    if(!base)return null;
    if(/^(win|good[_ -]?bingo|winner|bingo)$/.test(base)||/good[_ -]?bingo|\bwinner\b/.test(base))return 'win';
    if(/^(lose|not[_ -]?winner|false[_ -]?claim|wrong|fail|no[_ -]?bingo|buzzer)$/.test(base)||/\blose\b|not[_ -]?win|false[_ -]?claim/.test(base))return 'lose';
    if(/cheer|applause|clap/.test(base))return 'applause';
    if(/^start(\b|[_ -])|^new[_ -]?game/.test(base))return 'start';
    if(/jackpot|bonus/.test(base))return 'jackpot';
    var cleaned=base.replace(/\b20\d{2}[-_]\d{1,2}[-_]\d{1,2}\b/g,'').trim();
    var m=cleaned.match(/^(?:(?:ball|num|number|no|clip|voice|audio)[-_ ]*)?(?:[bingo][-_ ]?)?0*(\d{1,2})$/i) || cleaned.match(/(?:^|[\s_()-])(?:[bingo][-_ ]?)?0*(\d{1,2})$/i);
    if(m){var n=Number(m[1]);if(n>=1&&n<=75)return String(n);}
    return null;
  }

  var audioCtx=null;
  function getCtx(){try{var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;if(!audioCtx)audioCtx=new C();if(audioCtx.state==='suspended')audioCtx.resume();return audioCtx;}catch(e){return null;}}
  function playPop(){
    if(state.muted)return;var ctx=getCtx();if(!ctx)return;var now=ctx.currentTime;
    var o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(240,now);o.frequency.exponentialRampToValueAtTime(640,now+0.065);
    g.gain.setValueAtTime(0.001,now);g.gain.linearRampToValueAtTime(0.24,now+0.015);g.gain.exponentialRampToValueAtTime(0.001,now+0.16);
    o.connect(g);g.connect(ctx.destination);o.start(now);o.stop(now+0.17);
  }
  function playGoodBingo(){
    if(state.muted)return;
    var playedWin=playSavedClip('win');
    var playedCheer=playSavedClip('applause');
    var ctx=getCtx();
    if(ctx&&!playedCheer){
      var now=ctx.currentTime;
      [523.25,659.25,783.99,987.77,1046.5,1318.51].forEach(function(f,i){
        var t=now+i*0.075,o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.setValueAtTime(f,t);
        g.gain.setValueAtTime(0.001,t);g.gain.linearRampToValueAtTime(0.16,t+0.02);g.gain.exponentialRampToValueAtTime(0.001,t+0.85);
        o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+0.9);
      });
      var len=3.2,buf=ctx.createBuffer(2,Math.floor(ctx.sampleRate*len),ctx.sampleRate);
      for(var ch=0;ch<2;ch++){var d=buf.getChannelData(ch),b0=0,b1=0,b2=0;for(var i=0;i<d.length;i++){var w=Math.random()*2-1;b0=0.997*b0+w*0.029;b1=0.985*b1+w*0.032;b2=0.95*b2+w*0.048;d[i]=(b0+b1+b2+w*0.09)*0.65;}}
      var s=ctx.createBufferSource();s.buffer=buf;var bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.setValueAtTime(1100,now);bp.Q.value=1.4;
      var cg=ctx.createGain();cg.gain.setValueAtTime(0.001,now);cg.gain.linearRampToValueAtTime(0.32,now+0.35);cg.gain.exponentialRampToValueAtTime(0.001,now+len);
      s.connect(bp);bp.connect(cg);cg.connect(ctx.destination);s.start(now+0.05);s.stop(now+len);
      for(var c=0;c<30;c++){
        var ct=now+0.15+Math.random()*2.3,cb=ctx.createBuffer(1,Math.floor(ctx.sampleRate*0.035),ctx.sampleRate),co=cb.getChannelData(0);
        for(var j=0;j<co.length;j++)co[j]=(Math.random()*2-1)*Math.exp(-j/(ctx.sampleRate*0.008));
        var cs=ctx.createBufferSource();cs.buffer=cb;var cf=ctx.createBiquadFilter();cf.type='bandpass';cf.frequency.value=1400+Math.random()*1200;
        var g2=ctx.createGain();g2.gain.value=0.14;cs.connect(cf);cf.connect(g2);g2.connect(ctx.destination);cs.start(ct);
      }
    }
    if(!playedWin){
      setTimeout(function(){
        speakWithAmFallback(amharicSlotPhrase('win').am,'Good Bingo! Congratulations, we have a winner!');
      },220);
    }
  }
  function playNotWinner(){
    if(state.muted)return;
    if(playSavedClip('lose'))return;
    var ctx=getCtx();
    if(ctx){
      var now=ctx.currentTime;
      [[220,175,0,0.22],[165,118,0.24,0.34]].forEach(function(t){
        var o1=ctx.createOscillator(),o2=ctx.createOscillator(),g=ctx.createGain();
        o1.type='sawtooth';o2.type='square';
        o1.frequency.setValueAtTime(t[0],now+t[2]);o1.frequency.exponentialRampToValueAtTime(t[1],now+t[2]+t[3]);
        o2.frequency.setValueAtTime(t[0]*0.985,now+t[2]);o2.frequency.exponentialRampToValueAtTime(t[1]*0.985,now+t[2]+t[3]);
        g.gain.setValueAtTime(0.001,now+t[2]);g.gain.linearRampToValueAtTime(0.13,now+t[2]+0.02);g.gain.exponentialRampToValueAtTime(0.001,now+t[2]+t[3]);
        o1.connect(g);o2.connect(g);g.connect(ctx.destination);
        o1.start(now+t[2]);o2.start(now+t[2]);o1.stop(now+t[2]+t[3]+0.03);o2.stop(now+t[2]+t[3]+0.03);
      });
    }
    setTimeout(function(){
      speakWithAmFallback(amharicSlotPhrase('lose').am,'Not a winner yet! Keep playing!');
    },280);
  }
  function playJackpotAnnouncement(){
    if(state.muted)return;
    playClipOrAmPack('jackpot',function(){
      var ctx=getCtx();
      if(ctx){
        var now=ctx.currentTime;
        [587.33,739.99,880,1174.66].forEach(function(f,i){
          var t=now+i*0.09,o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.setValueAtTime(f,t);
          g.gain.setValueAtTime(0.001,t);g.gain.linearRampToValueAtTime(0.2,t+0.02);g.gain.exponentialRampToValueAtTime(0.001,t+0.55);
          o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+0.6);
        });
      }
      setTimeout(function(){
        speakWithAmFallback(amharicSlotPhrase('jackpot').am,'Jackpot Game! 200 Birr Bonus!');
      },240);
    });
  }

  /* 4. Money, Append-Only Ledger & 4-Game Winner Cooldown Draw Engine */
  function calcMoney(cards,buyInCents,cutPct){
    var pot=Math.max(0,cards)*Math.max(0,Math.round(buyInCents));
    var cut=Math.floor((pot*cutPct+50)/100);
    return {pot:pot,cut:cut,prize:pot-cut};
  }
  function fmtMoney(c){
    var neg=c<0,a=Math.abs(Math.round(c)),w=Math.floor(a/100),f=String(a%100);if(f.length<2)f='0'+f;
    return (neg?'-':'')+String(w).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+'.'+f+' ETB';
  }
  function loadJson(key,fallback){try{var r=localStorage.getItem(key);return r?JSON.parse(r):fallback;}catch(e){return fallback;}}
  function saveJson(key,val){try{localStorage.setItem(key,JSON.stringify(val));}catch(e){}}
  function savePrefs(){
    if(IS_TV_CLIENT)return;
    saveJson(PREFS_KEY,{themeIdx:state.themeIdx,uiStyle:state.uiStyle,boardLayout:state.boardLayout,boardSize:state.boardSize,lang:state.lang,muted:state.muted,scale:state.scale});
  }
  function saveSession(){
    if(IS_TV_CLIENT)return;
    saveJson(SESSION_KEY,{
      view:state.view,buyIn:state.buyIn,cutPct:state.cutPct,autoMs:state.autoMs,
      selectedPatterns:state.selectedPatterns,matchMode:state.matchMode,requiredZeg:state.requiredZeg,
      soldIds:state.soldIds,players:state.players,status:state.status,roundId:state.roundId,
      roundNum:state.roundNum,called:state.called,drawQueue:state.drawQueue,removed:state.removed,
      winner:state.winner,committed:state.committed,jackpotRound:state.jackpotRound
    });
  }

  var customPatterns = loadJson(PAT_KEY, null);
  if(!customPatterns || !customPatterns.length) customPatterns = SEED_CUSTOM_PATTERNS || [];
  var ledger = loadJson(LEDGER_KEY, null);
  if(!ledger || !ledger.length) ledger = SEED_LEDGER || [];
  var recentWinners = loadJson(COOLDOWN_KEY, []);
  if(!Array.isArray(recentWinners)) recentWinners = [];
  var jackpotState = loadJson(JACKPOT_KEY, null);
  if(!jackpotState || typeof jackpotState !== 'object'){
    jackpotState = { poolCents: 0, active: false, gameInWindow: 0, targetGames: [], patternByGame: {}, wonInCycle: false };
  }
  function saveJackpot(){ saveJson(JACKPOT_KEY, jackpotState); }
  function armJackpotIfReady(){
    if(!jackpotState.active && jackpotState.poolCents >= JACKPOT_THRESHOLD_CENTS){
      jackpotState.poolCents -= JACKPOT_THRESHOLD_CENTS;
      var slots=[1,2,3,4,5,6,7,8,9,10,11], i;
      for(i=slots.length-1;i>0;i--){var j=cryptoInt(i+1),t=slots[i];slots[i]=slots[j];slots[j]=t;}
      var count=1+cryptoInt(3);
      var targets=slots.slice(0,count).sort(function(a,b){return a-b;});
      var patMap={};
      targets.forEach(function(g){patMap[g]=JACKPOT_PATTERNS[cryptoInt(JACKPOT_PATTERNS.length)];});
      jackpotState.active=true;
      jackpotState.gameInWindow=0;
      jackpotState.targetGames=targets;
      jackpotState.patternByGame=patMap;
      jackpotState.wonInCycle=false;
      saveJackpot();
      toast('JACKPOT ARMED! 200 ETB bonus scheduled in the next 11 games');
    }
  }
  function evalSinglePattern(card, calledSet, patId){
    var pat=allPatterns().filter(function(p){return p.id===patId;})[0];
    if(!pat||!card)return false;
    var daub=[],r,c;
    for(r=0;r<5;r++)for(c=0;c<5;c++){var v=card.grid[r][c];daub.push(v===0||calledSet[v]?1:0);}
    return pat.masks.some(function(m){
      for(var i=0;i<25;i++)if(m[i]&&!daub[i])return false;
      return true;
    });
  }

  function recordWinnerCooldown(cardId){
    recentWinners = recentWinners.filter(function(id){return id!==cardId;});
    recentWinners.push(cardId);
    while(recentWinners.length > WINNER_COOLDOWN) recentWinners.shift();
    saveJson(COOLDOWN_KEY, recentWinners);
  }

  function cryptoInt(maxExcl){
    if(window.crypto && window.crypto.getRandomValues){
      var buf=new Uint32Array(1), limit=Math.floor(0x100000000/maxExcl)*maxExcl, v;
      do{window.crypto.getRandomValues(buf);v=buf[0];}while(v>=limit);
      return v%maxExcl;
    }
    return Math.floor(Math.random()*maxExcl);
  }
  function shuffle75(){
    var arr=[],i;for(i=1;i<=75;i++)arr.push(i);
    for(i=arr.length-1;i>0;i--){var j=cryptoInt(i+1),t=arr[i];arr[i]=arr[j];arr[j]=t;}
    return arr;
  }

  var state = {
    view:'hall', lang:'en', themeIdx:0, uiStyle:'classic', boardLayout:'classic', boardSize:'normal', scale:1, muted:false, speakBalls:true,
    buyIn:20, cutPct:20, autoMs:4000,
    selectedPatterns:['any_row','any_col','diagonals','four_corners'],
    matchMode:'any',
    requiredZeg:1,
    soldIds:[1,2,3,4,5,6,7,8,9,10],
    players:{},
    status:'idle', roundId:'r_'+Date.now(), roundNum:ledger.filter(function(r){return r.type==='game';}).length+1,
    called:[], drawQueue:[], removed:[], winner:null, committed:false,
    jackpotRound:{active:false,patternId:null,prizeCents:JACKPOT_PRIZE_CENTS,won:false},
    moneyRange:'today', moneySearch:'',
    customDraft:mCoords([[2,2]]),
    selectedSlot:'win'
  };
  var autoTimer=null;
  var mediaRec=null, recChunks=[], recActive=false;

  function allPatterns(){return PRESETS.concat(customPatterns);}
  function getActivePatterns(){return allPatterns().filter(function(p){return state.selectedPatterns.indexOf(p.id)>=0;});}
  function evalCard(card,calledSet){
    var pats=getActivePatterns(),daub=[],r,c;
    for(r=0;r<5;r++)for(c=0;c<5;c++){var v=card.grid[r][c];daub.push(v===0||calledSet[v]?1:0);}
    var distinct=getDistinctMasks(pats), completed=0, cells={}, matchedMap={}, matched=[];
    distinct.forEach(function(item){
      var m=item.mask,ok=true,i;
      for(i=0;i<25;i++)if(m[i]&&!daub[i]){ok=false;break;}
      if(ok){
        completed++;
        for(i=0;i<25;i++)if(m[i])cells[i]=1;
        item.pats.forEach(function(p){
          if(!matchedMap[p.id]){matchedMap[p.id]=1;matched.push(p);}
        });
      }
    });
    var req=Math.max(1,state.requiredZeg);
    var won=state.matchMode==='all'?(pats.length>0&&matched.length===pats.length&&completed>=req):(completed>=req);
    return {won:won,completed:completed,required:req,matched:matched,cells:cells};
  }

  function compileDrawEvaluator(soldCards){
    var pats=getActivePatterns(), distinct=getDistinctMasks(pats);
    var req=Math.max(1,state.requiredZeg), isAll=state.matchMode==='all', patCount=pats.length;
    var patIdToIdx={};pats.forEach(function(p,idx){patIdToIdx[p.id]=idx;});
    var maskLens=[], maskPatIndices=[], cellToMasks=[];
    for(var i=0;i<25;i++)cellToMasks.push([]);
    distinct.forEach(function(item,mIdx){
      var cnt=0;
      for(var c=0;c<25;c++){
        if(item.mask[c]&&c!==12){cnt++;cellToMasks[c].push(mIdx);}
      }
      maskLens.push(cnt);
      maskPatIndices.push(item.pats.map(function(p){return patIdToIdx[p.id];}));
    });
    var compiled=soldCards.map(function(card){
      var valToCell=new Int8Array(76);
      for(var n=0;n<76;n++)valToCell[n]=-1;
      for(var r=0;r<5;r++)for(var c=0;c<5;c++){
        var v=card.grid[r][c];
        if(v>0)valToCell[v]=r*5+c;
      }
      return {id:card.id,valToCell:valToCell};
    });
    return {compiled:compiled,maskLens:maskLens,maskPatIndices:maskPatIndices,cellToMasks:cellToMasks,req:req,isAll:isAll,patCount:patCount};
  }

  function findFirstWinnersFast(order, ev, preCalled){
    var cards=ev.compiled, mLen=ev.maskLens, mCount=mLen.length;
    if(!mCount||(ev.isAll&&!ev.patCount))return [];
    var req=ev.req, isAll=ev.isAll, patCount=ev.patCount;
    var cCount=cards.length;
    var rems=new Array(cCount), comp=new Int16Array(cCount), patHit=isAll?new Array(cCount):null, patDone=isAll?new Int16Array(cCount):null;
    for(var k=0;k<cCount;k++){
      rems[k]=mLen.slice();
      if(isAll)patHit[k]=new Uint8Array(patCount);
      for(var m=0;m<mCount;m++){
        if(rems[k][m]===0){
          comp[k]++;
          if(isAll){
            var pis=ev.maskPatIndices[m];
            for(var pi=0;pi<pis.length;pi++)if(!patHit[k][pis[pi]]){patHit[k][pis[pi]]=1;patDone[k]++;}
          }
        }
      }
    }
    var pre=preCalled||[];
    for(var p=0;p<pre.length;p++){
      var pb=pre[p];
      for(var k=0;k<cCount;k++){
        var cell=cards[k].valToCell[pb];
        if(cell>=0){
          var ms=ev.cellToMasks[cell];
          for(var j=0;j<ms.length;j++){
            var mIdx=ms[j];
            if(--rems[k][mIdx]===0){
              comp[k]++;
              if(isAll){
                var pis=ev.maskPatIndices[mIdx];
                for(var pi=0;pi<pis.length;pi++)if(!patHit[k][pis[pi]]){patHit[k][pis[pi]]=1;patDone[k]++;}
              }
            }
          }
        }
      }
    }
    for(var i=0;i<order.length;i++){
      var b=order[i], winners=[];
      for(var k=0;k<cCount;k++){
        var cell=cards[k].valToCell[b];
        if(cell>=0){
          var ms=ev.cellToMasks[cell];
          for(var j=0;j<ms.length;j++){
            var mIdx=ms[j];
            if(--rems[k][mIdx]===0){
              comp[k]++;
              if(isAll){
                var pis=ev.maskPatIndices[mIdx];
                for(var pi=0;pi<pis.length;pi++)if(!patHit[k][pis[pi]]){patHit[k][pis[pi]]=1;patDone[k]++;}
              }
            }
          }
        }
        var won=isAll?(patDone[k]===patCount&&comp[k]>=req):(comp[k]>=req);
        if(won)winners.push(cards[k].id);
      }
      if(winners.length)return winners;
    }
    return [];
  }

  function shufflePool(pool){
    var arr=pool.slice(),i;
    for(i=arr.length-1;i>0;i--){var j=cryptoInt(i+1),t=arr[i];arr[i]=arr[j];arr[j]=t;}
    return arr;
  }

  function generateFairDrawOrder(preCalled){
    var used={};(preCalled||[]).forEach(function(n){used[n]=1;});
    var pool=[];for(var n=1;n<=75;n++)if(!used[n])pool.push(n);
    var soldCards=state.soldIds.map(function(id){return CARTELAS[id-1];}).filter(Boolean);
    if(soldCards.length<2 || !recentWinners.length) return shufflePool(pool);
    var ev=compileDrawEvaluator(soldCards);
    if(!findFirstWinnersFast(pool, ev, preCalled).length) return shufflePool(pool);
    var depth=Math.min(WINNER_COOLDOWN, recentWinners.length);
    for(var d=depth; d>=1; d--){
      var blocked=recentWinners.slice(-d);
      var blockedSet={};blocked.forEach(function(id){blockedSet[id]=1;});
      var hasEligible=soldCards.some(function(c){return !blockedSet[c.id];});
      if(!hasEligible) continue;
      for(var attempt=0; attempt<240; attempt++){
        var order=shufflePool(pool);
        var first=findFirstWinnersFast(order, ev, preCalled);
        if(first.length && !first.some(function(id){return blockedSet[id];})) return order;
      }
    }
    return shufflePool(pool);
  }

  function toast(msg){var el=document.getElementById('toast');el.textContent=msg;el.classList.add('show');clearTimeout(toast._t);toast._t=setTimeout(function(){el.classList.remove('show');},3400);}
  function stopAuto(){if(autoTimer){clearInterval(autoTimer);autoTimer=null;}}

  function callNextBall(){
    if(state.status==='won'||state.status==='stopped')return;
    if(state.called.length>=75){stopAuto();toast('All 75 balls called');return;}
    if(!state.drawQueue.length){
      state.drawQueue=generateFairDrawOrder(state.called);
    }
    var pick=state.drawQueue.shift();
    if(!pick)return;
    state.called.push(pick);
    state.status='running';
    playPop();
    if(state.speakBalls && !state.muted){
      playClipOrAmPack(String(pick),function(){
        speakWithAmFallback(amharicSlotPhrase(String(pick)).am, ballLetter(pick)+' '+pick);
      });
    }
    renderAll(true);
  }

  function commitRoundIfNeeded(){
    if(!state.winner || state.committed) return false;
    var dup=ledger.some(function(r){return r.roundId===state.roundId && r.type==='game';});
    if(dup){state.committed=true;return false;}
    var m=calcMoney(state.soldIds.length,Math.round(state.buyIn*100),state.cutPct);
    var row={
      v:1, id:'g_'+Date.now(), roundId:state.roundId, roundNumber:state.roundNum,
      type:'game', timestamp:new Date().toISOString(),
      cardsSold:state.soldIds.length, buyInCents:Math.round(state.buyIn*100), cutPct:state.cutPct,
      takenCents:m.pot, paidCents:m.prize, houseCents:m.cut,
      winnerCardId:state.winner.cardId, winnerName:state.winner.playerName,
      patternSummary:state.winner.patterns.join(', ')+' ('+state.requiredZeg+' Zeg)',
      ballsCalledCount:state.called.length, removedCount:state.removed.length, note:''
    };
    ledger.push(row);
    if(state.winner.jackpotWon){
      ledger.push({
        v:1, id:'jp_'+Date.now(), roundId:state.roundId, roundNumber:state.roundNum,
        type:'jackpot', timestamp:new Date().toISOString(),
        cardsSold:0, buyInCents:0, cutPct:0,
        takenCents:0, paidCents:JACKPOT_PRIZE_CENTS, houseCents:-JACKPOT_PRIZE_CENTS,
        winnerCardId:state.winner.cardId, winnerName:state.winner.playerName,
        patternSummary:'JACKPOT ('+(state.winner.jackpotPattern||'')+')',
        ballsCalledCount:state.called.length, removedCount:0, note:'200 ETB Jackpot Bonus'
      });
    }
    jackpotState.poolCents += row.houseCents;
    armJackpotIfReady();
    saveJackpot();
    saveJson(LEDGER_KEY, ledger);
    state.committed=true;
    toast('Game #'+row.roundNumber+' saved · House profit +'+fmtMoney(row.houseCents));
    return true;
  }

  function startNewGame(){
    stopAuto();
    commitRoundIfNeeded();
    state.status='idle';
    state.roundId='r_'+Date.now();
    state.roundNum=ledger.filter(function(r){return r.type==='game';}).length+1;
    state.called=[];state.drawQueue=[];state.removed=[];state.winner=null;state.committed=false;
    state.jackpotRound={active:false,patternId:null,prizeCents:JACKPOT_PRIZE_CENTS,won:false};
    state.view='hall';
    document.body.classList.remove('tv-mode');
    renderAll(false);
  }

  function renderMiniGrid(mask){
    var h='<span class="mini-grid">';
    for(var i=0;i<25;i++)h+='<i class="'+(mask[i]?'on':'')+'"></i>';
    return h+'</span>';
  }

  function renderHall(){
    var locked=state.status==='running'||state.status==='paused';
    var pats=allPatterns();
    var pg=document.getElementById('patGrid');
    pg.innerHTML=pats.map(function(p){
      var on=state.selectedPatterns.indexOf(p.id)>=0;
      var del=(p.isCustom&&!locked)?'<span class="pat-del" data-delpat="'+p.id+'" title="Delete custom pattern">×</span>':'';
      return '<button class="pat-chip'+(on?' is-on':'')+'" data-pat="'+p.id+'"'+(locked?' disabled':'')+'>'+renderMiniGrid(p.preview)+'<span>'+escHtml(state.lang==='am'?p.nameAm:p.nameEn)+'</span>'+del+'</button>';
    }).join('');
    pg.querySelectorAll('[data-delpat]').forEach(function(x){
      x.onclick=function(e){
        e.stopPropagation();
        if(locked)return;
        var id=x.getAttribute('data-delpat');
        var pat=customPatterns.filter(function(p){return p.id===id;})[0];
        if(!pat||!confirm('Delete custom pattern "'+pat.nameEn+'"?'))return;
        customPatterns=customPatterns.filter(function(p){return p.id!==id;});
        saveJson(PAT_KEY,customPatterns);
        state.selectedPatterns=state.selectedPatterns.filter(function(pid){return pid!==id;});
        if(!state.selectedPatterns.length)state.selectedPatterns=['any_row'];
        renderAll(false);
      };
    });
    pg.querySelectorAll('[data-pat]').forEach(function(b){
      b.onclick=function(){
        if(locked)return;
        var id=b.getAttribute('data-pat'),idx=state.selectedPatterns.indexOf(id);
        if(idx>=0){if(state.selectedPatterns.length>1)state.selectedPatterns.splice(idx,1);}
        else state.selectedPatterns.push(id);
        renderAll(false);
      };
    });
    var activePats=getActivePatterns();
    document.getElementById('activePills').innerHTML=activePats.map(function(p){
      return '<span class="cyan-pill">'+escHtml(state.lang==='am'?p.nameAm:p.nameEn)+'</span>';
    }).join('');

    var availLines=getDistinctMasks(activePats).length;
    var maxZeg=Math.max(1,availLines);
    if(state.requiredZeg>maxZeg)state.requiredZeg=maxZeg;
    if(state.requiredZeg<1)state.requiredZeg=1;
    document.getElementById('zegAvail').textContent=availLines+' available';
    document.getElementById('zegVal').textContent=state.requiredZeg+' Zeg';
    document.querySelectorAll('[data-zeg]').forEach(function(b){
      var z=Number(b.getAttribute('data-zeg'));
      b.classList.toggle('is-on', z===4 ? state.requiredZeg>=4 : state.requiredZeg===z);
      b.disabled=locked || z>availLines;
    });
    document.getElementById('zegMinus').disabled=locked || state.requiredZeg<=1;
    document.getElementById('zegPlus').disabled=locked || state.requiredZeg>=maxZeg;

    var mAny=document.getElementById('modeAny'), mAll=document.getElementById('modeAll');
    mAny.classList.toggle('is-on',state.matchMode==='any');
    mAll.classList.toggle('is-on',state.matchMode==='all');
    mAny.disabled=locked; mAll.disabled=locked;
    document.getElementById('openCustomBtn').disabled=locked;
    document.getElementById('buyinInput').disabled=locked;
    document.getElementById('btnShuffle').disabled=locked;
    document.getElementById('btnRandom').disabled=locked;
    document.getElementById('btnAll').disabled=locked;
    document.getElementById('btnClear').disabled=locked;

    document.getElementById('cutOpts').innerHTML=CUTS.map(function(c){
      return '<button class="cut-btn'+(state.cutPct===c?' is-on':'')+'" data-cut="'+c+'"'+(locked?' disabled':'')+'>'+c+'%</button>';
    }).join('');
    document.getElementById('cutOpts').querySelectorAll('[data-cut]').forEach(function(b){
      b.onclick=function(){if(locked)return;state.cutPct=Number(b.getAttribute('data-cut'));renderAll(false);};
    });
    document.getElementById('cutNote').textContent=locked?'Locked while game is running':'Unlocked between games';

    var m=calcMoney(state.soldIds.length,Math.round(state.buyIn*100),state.cutPct);
    document.getElementById('potVal').textContent=fmtMoney(m.pot);
    document.getElementById('cutVal').textContent=fmtMoney(m.cut);
    document.getElementById('prizeVal').textContent=fmtMoney(m.prize);
    document.getElementById('soldCount').textContent=String(state.soldIds.length);

    var cg=document.getElementById('cardGrid');
    var html='';
    for(var i=1;i<=100;i++){
      var sold=state.soldIds.indexOf(i)>=0;
      html+='<button class="cbtn mono'+(sold?' is-sold':'')+'" data-cid="'+i+'" title="Cartela #'+i+'"'+(locked?' disabled':'')+'>'+i+'</button>';
    }
    cg.innerHTML=html;
    cg.querySelectorAll('[data-cid]').forEach(function(b){
      b.onclick=function(){
        if(locked)return;
        var id=Number(b.getAttribute('data-cid')),idx=state.soldIds.indexOf(id);
        if(idx>=0)state.soldIds.splice(idx,1);else state.soldIds.push(id);
        state.soldIds.sort(function(a,b){return a-b;});
        renderAll(false);
      };
    });

    var pSel=document.getElementById('playerCardSel');
    pSel.innerHTML=state.soldIds.map(function(id){return '<option value="'+id+'">Card #'+id+'</option>';}).join('');
    var pl=document.getElementById('playerList');
    var keys=Object.keys(state.players);
    pl.innerHTML=keys.length?keys.map(function(cid){
      return '<div class="player-item"><span><b>#'+escHtml(cid)+'</b> · '+escHtml(state.players[cid])+'</span><button class="chip" data-delp="'+escHtml(cid)+'">✕</button></div>';
    }).join(''):'<div class="hint">No named players assigned yet.</div>';
    pl.querySelectorAll('[data-delp]').forEach(function(b){
      b.onclick=function(){delete state.players[b.getAttribute('data-delp')];renderAll(false);};
    });
  }

  function renderGame(animatePop){
    var m=calcMoney(state.soldIds.length,Math.round(state.buyIn*100),state.cutPct);
    document.getElementById('gCalled').textContent=state.called.length+'/75';
    document.getElementById('gPrize').textContent=fmtMoney(m.prize);
    document.getElementById('gCards').textContent=String(state.soldIds.length);
    document.getElementById('gZegPill').textContent='BLACK STAGE · '+state.requiredZeg+' ZEG';
    document.getElementById('gCutLock').textContent='House cut: '+state.cutPct+'% ('+fmtMoney(m.cut)+')';
    var jpb=document.getElementById('jpStageBanner');
    if(state.jackpotRound&&state.jackpotRound.active){
      var jPat=allPatterns().filter(function(p){return p.id===state.jackpotRound.patternId;})[0];
      var jName=jPat?(state.lang==='am'?jPat.nameAm:jPat.nameEn):'Jackpot';
      jpb.innerHTML='<div class="jp-stage-left">'+(jPat?renderMiniGrid(jPat.preview):'')+'<div><div class="jp-stage-title">✦ JACKPOT GAME · +200.00 ETB BONUS ✦</div><div class="jp-stage-sub">Win with '+escHtml(jName)+' to claim the 200 ETB Jackpot!</div></div></div><span class="cyan-pill" style="border-color:#fde047;color:#fde047">200 ETB</span>';
      jpb.classList.add('is-on');
    } else {
      jpb.classList.remove('is-on');
    }

    var last=state.called.length?state.called[state.called.length-1]:null;
    var ball=document.getElementById('bigBall'),halo=document.getElementById('ballHalo');
    ball.className='big-ball '+(last?'ball-'+ballLetter(last):'ball-idle');
    if(animatePop&&last){void ball.offsetWidth;ball.classList.add('pop');halo.classList.remove('pop');void halo.offsetWidth;halo.style.background='radial-gradient(circle,rgba(234,179,8,.55),transparent 70%)';halo.classList.add('pop');}
    document.getElementById('ballLtr').textContent=last?ballLetter(last):'Q';
    document.getElementById('ballNum').textContent=last?String(last):'–';

    var rec=state.called.slice(-8).reverse();
    document.getElementById('recentTray').innerHTML=rec.length?rec.map(function(n){
      return '<span class="mini-ball ball-'+ballLetter(n)+'"><span>'+ballLetter(n)+'</span><span>'+n+'</span></span>';
    }).join(''):'<span class="hint">Press Call Ball to start drawing</span>';

    var calledSet={};state.called.forEach(function(n){calledSet[n]=1;});
    var cols=[['B',1,'#2563eb'],['I',16,'#dc2626'],['N',31,'#ca8a04'],['G',46,'#16a34a'],['O',61,'#ea580c']];
    document.getElementById('board75').innerHTML=cols.map(function(col){
      var cells='';
      for(var n=col[1];n<col[1]+15;n++){
        var cls='b-cell mono'+(calledSet[n]?' is-on':'')+(last===n?' is-last':'');
        cells+='<div class="'+cls+'">'+n+'</div>';
      }
      return '<div class="b-col"><div class="b-hdr" style="background:'+col[2]+'">'+col[0]+'</div><div class="b-cells">'+cells+'</div></div>';
    }).join('');

    var btnNew=document.getElementById('btnNewGame');
    btnNew.textContent=state.winner&&!state.committed?'New game & Save profit':'New game';
    btnNew.className='btn '+(state.winner&&!state.committed?'gold':'');

    var vo=document.getElementById('verdictOverlay');
    if(state.winner){
      vo.classList.add('is-open');
      document.getElementById('vJackpotBadge').style.display=state.winner.jackpotWon?'inline-block':'none';
      document.getElementById('vTitle').textContent='GOOD BINGO! — Card #'+state.winner.cardId;
      document.getElementById('vSub').textContent=(state.winner.playerName||'Winner')+' · '+state.winner.completed+'/'+state.winner.required+' Zeg · '+state.winner.patterns.join(', ')+' · Prize: '+fmtMoney(m.prize);
      var card=CARTELAS[state.winner.cardId-1];
      var vh='';
      for(var r=0;r<5;r++)for(var c=0;c<5;c++){
        var val=card.grid[r][c],idx=r*5+c,isWin=!!state.winner.cells[idx],isDaub=val===0||!!calledSet[val];
        vh+='<div class="v-cell mono'+(isWin?' win':isDaub?' daub':'')+'">'+(val===0?'★':val)+'</div>';
      }
      document.getElementById('vCard').innerHTML=vh;
    } else {
      vo.classList.remove('is-open');
    }
  }

  function slotLabel(key){
    if(key==='win')return 'win.mp3 — Good Bingo! Celebration';
    if(key==='lose')return 'lose.mp3 — Not a Winner Buzzer';
    if(key==='applause')return 'applause.mp3 — Crowd Cheering';
    if(key==='start')return 'start.mp3 — Game Start';
    if(key==='jackpot')return 'jackpot.mp3 — Jackpot Announcement';
    var n=Number(key);
    if(n>=1&&n<=75)return ballLetter(n)+'-'+n+' ('+n+'.mp3)';
    return key;
  }

  function renderVoice(){
    var sel=state.selectedSlot;
    var has=!!voiceClips[sel];
    document.getElementById('recSelectedLabel').textContent=slotLabel(sel)+(has?'  [Recorded / Saved]':'  [Using Built-in Default]');
    var ph=amharicSlotPhrase(sel);
    var rp=document.getElementById('recPrompt');
    if(rp){rp.innerHTML='<div>'+escHtml(ph.am)+'</div><small>'+escHtml(ph.hint)+'</small>';}
    var recBtn=document.getElementById('vRecBtn');
    recBtn.textContent=recActive?'Recording...':'Record';
    recBtn.classList.toggle('is-rec',recActive);
    document.getElementById('vStopBtn').disabled=!recActive;
    document.getElementById('vPlayBtn').disabled=!has;
    document.getElementById('vDelBtn').disabled=!has;

    var evs=[
      {k:'win',title:'win.mp3',sub:'Good Bingo!'},
      {k:'lose',title:'lose.mp3',sub:'Not a Winner'},
      {k:'applause',title:'applause.mp3',sub:'Cheering'},
      {k:'start',title:'start.mp3',sub:'Game Start'},
      {k:'jackpot',title:'jackpot.mp3',sub:'Jackpot Alert'}
    ];
    document.getElementById('evSlots').innerHTML=evs.map(function(e){
      var c=!!voiceClips[e.k];
      return '<button class="ev-btn'+(c?' has-clip':'')+(sel===e.k?' is-sel':'')+'" data-slot="'+e.k+'"><div style="font-weight:800;font-size:12px">'+e.title+'</div><div style="font-size:11px;color:#94a3b8">'+e.sub+(c?' · Saved':'')+'</div></button>';
    }).join('');

    var nh='';
    for(var n=1;n<=75;n++){
      var k=String(n), c=!!voiceClips[k];
      nh+='<button class="slot-btn mono'+(c?' has-clip':'')+(sel===k?' is-sel':'')+'" data-slot="'+k+'">'+ballLetter(n)+n+'</button>';
    }
    document.getElementById('numSlots').innerHTML=nh;
    document.querySelectorAll('[data-slot]').forEach(function(b){
      b.onclick=function(){state.selectedSlot=b.getAttribute('data-slot');renderVoice();};
    });
    var count=Object.keys(voiceClips).length;
    document.getElementById('voiceSavedCount').textContent=count+' custom clips saved offline';
  }

  function renderMoney(){
    var now=new Date(),startToday=new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime();
    var cutoff=state.moneyRange==='today'?startToday:state.moneyRange==='week'?startToday-6*86400000:state.moneyRange==='month'?new Date(now.getFullYear(),now.getMonth(),1).getTime():0;
    var filtered=ledger.filter(function(r){return state.moneyRange==='all'||new Date(r.timestamp).getTime()>=cutoff;});
    if(state.moneySearch.trim()){
      var q=state.moneySearch.toLowerCase();
      filtered=filtered.filter(function(r){return String(r.roundNumber).indexOf(q)>=0||(r.winnerName||'').toLowerCase().indexOf(q)>=0||(r.patternSummary||'').toLowerCase().indexOf(q)>=0||(r.note||'').toLowerCase().indexOf(q)>=0;});
    }
    var taken=0,paid=0,house=0,games=0,cards=0,bad=false;
    ledger.forEach(function(r){if(r.takenCents!==r.paidCents+r.houseCents)bad=true;});
    filtered.forEach(function(r){taken+=r.takenCents;paid+=r.paidCents;house+=r.houseCents;if(r.type==='game'){games++;cards+=r.cardsSold;}else{games--;cards-=Math.abs(r.cardsSold);}});
    var ib=document.getElementById('integrityBanner');
    ib.className=bad?'banner-bad':'banner-ok';
    ib.textContent=bad?'INTEGRITY MISMATCH DETECTED!':'Ledger reconciled to the exact cent (Taken = Paid Out + House Gained)';
    document.getElementById('mTaken').textContent=fmtMoney(taken);
    document.getElementById('mPaid').textContent=fmtMoney(paid);
    document.getElementById('mHouse').textContent=fmtMoney(house);
    document.getElementById('mGames').textContent=Math.max(0,games)+' / '+Math.max(0,cards);

    var dayMap={};
    filtered.forEach(function(r){var d=r.timestamp.slice(0,10);dayMap[d]=(dayMap[d]||0)+r.houseCents;});
    var days=Object.keys(dayMap).sort().slice(-10),maxV=1;
    days.forEach(function(k){if(dayMap[k]>maxV)maxV=dayMap[k];});
    document.getElementById('dailyBars').innerHTML=days.length?days.map(function(k){
      var h=Math.max(6,Math.round((Math.max(0,dayMap[k])/maxV)*100));
      return '<div class="bar-col"><span class="mono" style="font-size:10px;color:#eab308">'+Math.round(dayMap[k]/100)+'</span><div class="bar-fill" style="height:'+h+'%"></div><span style="font-size:10px;color:#94a3b8">'+k.slice(5)+'</span></div>';
    }).join(''):'<div class="hint">Finish a game and press New Game to chart daily house profit.</div>';

    var tb=document.getElementById('ledgerBody');
    tb.innerHTML=filtered.length?filtered.slice().reverse().map(function(r){
      var isRev=r.type==='reversal';
      var alreadyRev=ledger.some(function(x){return x.reversesId===r.id;});
      return '<tr style="'+(isRev?'color:#fca5a5':'')+'"><td class="mono">#'+r.roundNumber+'</td><td>'+new Date(r.timestamp).toLocaleString()+'</td><td class="mono">'+r.cardsSold+'</td><td class="mono">'+r.cutPct+'%</td><td class="num mono">'+fmtMoney(r.takenCents)+'</td><td class="num mono">'+fmtMoney(r.paidCents)+'</td><td class="num mono" style="color:'+(isRev?'#fca5a5':'#6ee7b7')+'">'+fmtMoney(r.houseCents)+'</td><td>'+(r.winnerCardId?'#'+r.winnerCardId+' ':'')+(r.winnerName||'')+'</td><td>'+(!isRev&&!alreadyRev?'<button class="chip" data-void="'+r.id+'">Void</button>':'—')+'</td></tr>';
    }).join(''):'<tr><td colspan="9" class="hint" style="text-align:center;padding:24px">No committed games yet. Press New Game after a win to record profit.</td></tr>';
    tb.querySelectorAll('[data-void]').forEach(function(b){
      b.onclick=function(){
        var id=b.getAttribute('data-void'),row=ledger.filter(function(x){return x.id===id;})[0];
        if(!row)return;
        ledger.push({v:1,id:'rev_'+Date.now(),roundId:row.roundId,roundNumber:row.roundNumber,type:'reversal',timestamp:new Date().toISOString(),cardsSold:-Math.abs(row.cardsSold),buyInCents:row.buyInCents,cutPct:row.cutPct,takenCents:-row.takenCents,paidCents:-row.paidCents,houseCents:-row.houseCents,winnerCardId:row.winnerCardId,winnerName:row.winnerName,patternSummary:row.patternSummary,ballsCalledCount:row.ballsCalledCount,removedCount:0,note:'Voided #'+row.roundNumber,reversesId:row.id});
        saveJson(LEDGER_KEY,ledger);
        if(row.winnerCardId && recentWinners.indexOf(row.winnerCardId)>=0){
          recentWinners=recentWinners.filter(function(cid){return cid!==row.winnerCardId;});
          saveJson(COOLDOWN_KEY,recentWinners);
        }
        toast('Reversal appended for Game #'+row.roundNumber);renderMoney();
      };
    });
  }

  function renderCustomBuilder(){
    var g=document.getElementById('customMatrix');
    g.innerHTML=state.customDraft.map(function(v,i){
      return '<button class="cm-cell'+(v?' on':'')+'" data-cmi="'+i+'">'+(i===12?'★':'')+'</button>';
    }).join('');
    g.querySelectorAll('[data-cmi]').forEach(function(b){
      b.onclick=function(){var i=Number(b.getAttribute('data-cmi'));state.customDraft[i]=state.customDraft[i]?0:1;renderCustomBuilder();};
    });
  }

  var PIN_KEY = 'qyaya.hall.pin';
  function getHallPin(){
    try{
      var m=location.search.match(/[?&]pin=([^&]+)/);
      if(m){var p=decodeURIComponent(m[1]);localStorage.setItem(PIN_KEY,p);return p;}
      return localStorage.getItem(PIN_KEY)||'';
    }catch(e){return '';}
  }
  var pinPrompted=false;
  function askHallPin(){
    if(pinPrompted)return '';
    pinPrompted=true;
    var p=prompt('Enter Hall PIN (set in Render Environment Variables):');
    if(p!==null){try{localStorage.setItem(PIN_KEY,p.trim());}catch(e){}return p.trim();}
    return '';
  }
  function broadcastTvState(){
    var wCard=state.winner?CARTELAS[state.winner.cardId-1]:null;
    var jPat=(state.jackpotRound&&state.jackpotRound.active)?allPatterns().filter(function(p){return p.id===state.jackpotRound.patternId;})[0]:null;
    var snap={
      status:state.status, view:state.view, soldIds:state.soldIds,
      buyIn:state.buyIn, cutPct:state.cutPct, requiredZeg:state.requiredZeg,
      matchMode:state.matchMode,
      activePatterns:getActivePatterns().map(function(p){return {id:p.id,nameEn:p.nameEn,nameAm:p.nameAm,preview:p.preview};}),
      called:state.called, winner:state.winner, winnerGrid:wCard?wCard.grid:null,
      jackpotRound:(state.jackpotRound&&state.jackpotRound.active&&jPat)?{active:true,prizeCents:state.jackpotRound.prizeCents,nameEn:jPat.nameEn,nameAm:jPat.nameAm,preview:jPat.preview}:null,
      shuffling:!!isShuffling,
      themeIdx:state.themeIdx, uiStyle:state.uiStyle, boardLayout:state.boardLayout, boardSize:state.boardSize, lang:state.lang, ts:Date.now()
    };
    saveJson(TV_SNAPSHOT_KEY, snap);
    if(tvChannel){try{tvChannel.postMessage(snap);}catch(e){}}
    if(location.protocol.indexOf('http')===0&&!IS_TV_CLIENT&&window.fetch){
      fetch('/api/tv-state',{method:'POST',headers:{'Content-Type':'application/json','X-Hall-Pin':getHallPin()},body:JSON.stringify(snap)})
        .then(function(r){if(r.status===401&&askHallPin()){broadcastTvState();}})
        .catch(function(){});
    }
  }

  function applyUiPrefsAndLang(){
    var dict=I18N[state.lang]||I18N.en;
    document.documentElement.setAttribute('data-theme',THEMES[state.themeIdx]||THEMES[0]);
    document.documentElement.setAttribute('data-ui',state.uiStyle||'classic');
    document.documentElement.setAttribute('data-board-layout',state.boardLayout||'classic');
    document.documentElement.setAttribute('data-board-size',state.boardSize||'normal');
    document.documentElement.style.setProperty('--scale',String(state.scale||1));
    var ub=document.getElementById('uiStyleBtn');
    if(ub){var lbl={classic:'Classic',luxury:'Luxury',neon:'Neon'}[state.uiStyle]||'Classic';ub.textContent='UI: '+lbl;}
    var ll=document.getElementById('layoutLabel');if(ll)ll.textContent=({classic:'Classic Columns','wide-rows':'Wide Distance Rows',cinema:'Cinema Split',jumbo:'Jumbo Hall'}[state.boardLayout]||'Classic Columns');
    var sl=document.getElementById('sizeLabel');if(sl)sl.textContent='Size: '+({normal:'Normal',large:'Large',jumbo:'Jumbo'}[state.boardSize]||'Normal');
    document.getElementById('langBtn').textContent=state.lang.toUpperCase();
    var mb=document.getElementById('muteBtn');
    if(mb){mb.textContent=state.muted?dict.sound_off:dict.sound_on;mb.classList.toggle('is-muted',!!state.muted);}
    document.querySelectorAll('[data-i18n]').forEach(function(el){
      var k=el.getAttribute('data-i18n');
      if(dict[k])el.textContent=dict[k];
    });
    var mapIds={
      btnStart:'btn_start', btnCall:'btn_call', btnAuto:'btn_auto', btnPause:'btn_pause',
      btnUndo:'btn_undo', btnStop:'btn_stop', btnBingo:'btn_bingo', btnRemove:'btn_remove',
      modeAny:'mode_any', modeAll:'mode_all'
    };
    Object.keys(mapIds).forEach(function(id){
      var el=document.getElementById(id);
      if(el&&dict[mapIds[id]])el.textContent=dict[mapIds[id]];
    });
    var bn=document.getElementById('btnNewGame');
    if(bn)bn.textContent=(state.winner&&!state.committed)?dict.btn_new_save:dict.btn_new_game;
    var bi=document.getElementById('buyinInput');
    if(bi&&document.activeElement!==bi)bi.value=String(state.buyIn);
    var as=document.getElementById('autoSel');
    if(as)as.value=String(state.autoMs);
  }

  function renderAll(animatePop){
    document.querySelectorAll('.tab').forEach(function(t){t.classList.toggle('is-on',t.getAttribute('data-view')===state.view);});
    document.querySelectorAll('.view').forEach(function(v){v.classList.toggle('is-on',v.id==='view-'+state.view);});
    renderHall();renderGame(animatePop);renderMoney();renderVoice();
    applyUiPrefsAndLang();
    savePrefs();
    saveSession();
    broadcastTvState();
  }

  /* Event Wiring */
  document.querySelectorAll('.tab').forEach(function(t){t.onclick=function(){state.view=t.getAttribute('data-view');renderAll(false);};});
  document.getElementById('muteBtn').onclick=function(){state.muted=!state.muted;if(state.muted&&'speechSynthesis'in window)try{window.speechSynthesis.cancel();}catch(e){}renderAll(false);};
  document.getElementById('scaleDownBtn').onclick=function(){state.scale=Math.max(0.85,Math.round((state.scale-0.05)*100)/100);renderAll(false);};
  document.getElementById('scaleUpBtn').onclick=function(){state.scale=Math.min(1.35,Math.round((state.scale+0.05)*100)/100);renderAll(false);};
  document.getElementById('uiStyleBtn').onclick=function(){var idx=UI_STYLES.indexOf(state.uiStyle);state.uiStyle=UI_STYLES[(idx+1)%UI_STYLES.length];renderAll(false);};
  function cycleBoard(arr,key,dir){var i=arr.indexOf(state[key]);state[key]=arr[(i+dir+arr.length)%arr.length];renderAll(false);}
  document.getElementById('layoutPrev').onclick=function(){cycleBoard(BOARD_LAYOUTS,'boardLayout',-1);};
  document.getElementById('layoutNext').onclick=function(){cycleBoard(BOARD_LAYOUTS,'boardLayout',1);};
  document.getElementById('sizePrev').onclick=function(){cycleBoard(BOARD_SIZES,'boardSize',-1);};
  document.getElementById('sizeNext').onclick=function(){cycleBoard(BOARD_SIZES,'boardSize',1);};
  document.getElementById('themeBtn').onclick=function(){state.themeIdx=(state.themeIdx+1)%THEMES.length;renderAll(false);};
  document.getElementById('langBtn').onclick=function(){state.lang=state.lang==='en'?'am':'en';renderAll(false);};
  document.getElementById('tvBtn').onclick=function(){state.view='game';document.body.classList.toggle('tv-mode');renderAll(false);};
  document.getElementById('tvLinkBtn').onclick=function(){
    var isHttp=location.protocol.indexOf('http')===0;
    if(!isHttp){
      var fileUrl=location.href.split('?')[0]+'?tv=1';
      window.open(fileUrl,'qyaya_tv_display');
      toast('TV display opened (run START BINGO.bat for Smart TV LAN link)');
      return;
    }
    var fallbackUrl=new URL('tv.html',location.href).href;
    fetch('/api/info',{cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).catch(function(){return null;}).then(function(info){
      var tvUrl=(info&&info.tvUrl)?info.tvUrl:fallbackUrl;
      window.open(tvUrl,'qyaya_tv_display');
      if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(tvUrl).catch(function(){});}
      toast('TV Browser Link copied: '+tvUrl);
    });
  };
  document.getElementById('mobileLinkBtn').onclick=function(){
    if(location.protocol.indexOf('http')!==0){toast('Run Desktop App or START BINGO.bat for Android Mobile link');return;}
    fetch('/api/info',{cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).catch(function(){return null;}).then(function(info){
      var mUrl=(info&&info.mobileUrl)?info.mobileUrl:new URL('mobile.html',location.href).href;
      window.open(mUrl,'qyaya_mobile_cashier');
      if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(mUrl).catch(function(){});}
      toast('Android Mobile Link copied: '+mUrl);
    });
  };
  document.getElementById('tvExit').onclick=function(){document.body.classList.remove('tv-mode');};
  document.getElementById('buyinInput').oninput=function(){state.buyIn=Math.max(0,Number(this.value)||0);renderAll(false);};
  document.getElementById('autoSel').onchange=function(){state.autoMs=Number(this.value)||0;};
  document.getElementById('modeAny').onclick=function(){if(state.status==='running'||state.status==='paused')return;state.matchMode='any';renderAll(false);};
  document.getElementById('modeAll').onclick=function(){if(state.status==='running'||state.status==='paused')return;state.matchMode='all';renderAll(false);};

  document.querySelectorAll('[data-zeg]').forEach(function(b){
    b.onclick=function(){
      if(state.status==='running'||state.status==='paused')return;
      var avail=Math.max(1,getDistinctMasks(getActivePatterns()).length);
      state.requiredZeg=Math.min(avail,Number(b.getAttribute('data-zeg')));
      renderAll(false);
    };
  });
  document.getElementById('zegMinus').onclick=function(){
    if(state.status==='running'||state.status==='paused')return;
    state.requiredZeg=Math.max(1,state.requiredZeg-1);renderAll(false);
  };
  document.getElementById('zegPlus').onclick=function(){
    if(state.status==='running'||state.status==='paused')return;
    var avail=Math.max(1,getDistinctMasks(getActivePatterns()).length);
    state.requiredZeg=Math.min(avail,state.requiredZeg+1);renderAll(false);
  };

  var isShuffling=false;
  function playRiffleTick(){
    if(state.muted)return;var ctx=getCtx();if(!ctx)return;var now=ctx.currentTime;
    var o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.setValueAtTime(420+Math.random()*280,now);
    g.gain.setValueAtTime(0.001,now);g.gain.linearRampToValueAtTime(0.09,now+0.01);g.gain.exponentialRampToValueAtTime(0.001,now+0.055);
    o.connect(g);g.connect(ctx.destination);o.start(now);o.stop(now+0.06);
  }
  function runStrongShuffle(){
    if(isShuffling||state.status==='running'||state.status==='paused')return;
    isShuffling=true;
    var count=(state.soldIds.length>0&&state.soldIds.length<100)?state.soldIds.length:15;
    var gridEl=document.getElementById('cardGrid');
    if(gridEl)gridEl.classList.add('is-shuffling');
    var btns=Array.prototype.slice.call(document.querySelectorAll('#cardGrid .cbtn'));
    var step=0, totalSteps=12;
    broadcastTvState();
    var timer=setInterval(function(){
      step++;
      playRiffleTick();
      btns.forEach(function(b){b.classList.remove('is-shuf');});
      var pool=[],i;for(i=0;i<btns.length;i++)pool.push(i);
      for(i=pool.length-1;i>0;i--){var j=cryptoInt(i+1),t=pool[i];pool[i]=pool[j];pool[j]=t;}
      pool.slice(0,Math.max(count,22)).forEach(function(idx){if(btns[idx])btns[idx].classList.add('is-shuf');});
      if(step%2===0)broadcastTvState();
      if(step>=totalSteps){
        clearInterval(timer);
        if(gridEl)gridEl.classList.remove('is-shuffling');
        btns.forEach(function(b){b.classList.remove('is-shuf');});
        var all=[],k;for(k=1;k<=100;k++)all.push(k);
        for(k=all.length-1;k>0;k--){var r=cryptoInt(k+1),tmp=all[k];all[k]=all[r];all[r]=tmp;}
        state.soldIds=all.slice(0,count).sort(function(x,y){return x-y;});
        isShuffling=false;
        toast('Shuffled '+count+' cartelas!');
        renderAll(false);
      }
    },110);
  }
  document.getElementById('btnShuffle').onclick=runStrongShuffle;
  document.getElementById('btnRandom').onclick=function(){if(state.status==='running'||state.status==='paused')return;var a=[],i;for(i=1;i<=100;i++)a.push(i);for(i=a.length-1;i>0;i--){var j=cryptoInt(i+1),t=a[i];a[i]=a[j];a[j]=t;}state.soldIds=a.slice(0,15).sort(function(x,y){return x-y;});renderAll(false);};
  document.getElementById('btnAll').onclick=function(){if(state.status==='running'||state.status==='paused')return;state.soldIds=[];for(var i=1;i<=100;i++)state.soldIds.push(i);renderAll(false);};
  document.getElementById('btnClear').onclick=function(){if(state.status==='running'||state.status==='paused')return;state.soldIds=[];renderAll(false);};
  document.getElementById('playerAddBtn').onclick=function(){
    var nm=document.getElementById('playerNameIn').value.trim(),cid=document.getElementById('playerCardSel').value;
    if(!nm||!cid)return;state.players[cid]=nm;document.getElementById('playerNameIn').value='';renderAll(false);
  };
  document.getElementById('btnStart').onclick=function(){
    if(!state.soldIds.length){toast('Select at least 1 cartela');return;}
    var avail=getDistinctMasks(getActivePatterns()).length;
    if(!avail||state.requiredZeg>avail){toast('Select a valid pattern and Zeg count');return;}
    commitRoundIfNeeded();
    state.roundId='r_'+Date.now();
    state.roundNum=ledger.filter(function(r){return r.type==='game';}).length+1;
    state.drawQueue=generateFairDrawOrder();
    state.called=[];state.removed=[];state.winner=null;state.committed=false;
    state.jackpotRound={active:false,patternId:null,prizeCents:JACKPOT_PRIZE_CENTS,won:false};
    if(jackpotState.active&&!jackpotState.wonInCycle){
      jackpotState.gameInWindow=(jackpotState.gameInWindow||0)+1;
      if(jackpotState.gameInWindow>JACKPOT_WINDOW){
        jackpotState.active=false;
      } else if(jackpotState.targetGames.indexOf(jackpotState.gameInWindow)>=0){
        state.jackpotRound={active:true,patternId:jackpotState.patternByGame[jackpotState.gameInWindow],prizeCents:JACKPOT_PRIZE_CENTS,won:false};
      }
      saveJackpot();
    }
    state.status='running';state.view='game';
    if(state.jackpotRound.active){playJackpotAnnouncement();}
    else{playSavedClip('start');}
    renderAll(false);
  };
  document.getElementById('btnCall').onclick=callNextBall;
  document.getElementById('tvCall').onclick=callNextBall;
  document.getElementById('btnAuto').onclick=function(){
    if(autoTimer){stopAuto();toast('Auto paused');return;}
    var ms=state.autoMs||4000;callNextBall();autoTimer=setInterval(callNextBall,ms);toast('Auto calling every '+(ms/1000)+'s');
  };
  document.getElementById('btnPause').onclick=function(){stopAuto();state.status='paused';toast('Game paused');};
  document.getElementById('btnUndo').onclick=function(){
    if(state.called.length&&!state.winner){
      stopAuto();
      var popped=state.called.pop();
      if(popped)state.drawQueue.unshift(popped);
      renderAll(false);
    }
  };
  document.getElementById('btnStop').onclick=function(){stopAuto();state.status='stopped';toast('Round stopped without profit');renderAll(false);};
  document.getElementById('btnNewGame').onclick=startNewGame;
  document.getElementById('verdictNewBtn').onclick=startNewGame;
  document.getElementById('verdictCheerBtn').onclick=playGoodBingo;
  document.getElementById('verdictCloseBtn').onclick=function(){document.getElementById('verdictOverlay').classList.remove('is-open');};

  function openClaimModal(){
    stopAuto();
    var calledSet={};state.called.forEach(function(n){calledSet[n]=1;});
    var winners=state.soldIds.filter(function(id){return evalCard(CARTELAS[id-1],calledSet).won;});
    document.getElementById('quickWinners').innerHTML=winners.length?winners.map(function(id){
      return '<button class="btn gold small" data-claim="'+id+'">Card #'+id+(state.players[id]?' ('+escHtml(state.players[id])+')':'')+'</button>';
    }).join(''):'<span class="hint">No cartela has reached '+state.requiredZeg+' Zeg yet</span>';
    document.getElementById('quickWinners').querySelectorAll('[data-claim]').forEach(function(b){
      b.onclick=function(){verifyClaim(Number(b.getAttribute('data-claim')));};
    });
    document.getElementById('claimErr').textContent='';
    document.getElementById('claimModal').classList.add('is-open');
  }
  function verifyClaim(id){
    if(state.soldIds.indexOf(id)<0){
      playNotWinner();
      document.getElementById('claimErr').textContent='Not a winner! Card #'+id+' is not in play.';
      toast('Card #'+id+' is not in play');
      return;
    }
    var calledSet={};state.called.forEach(function(n){calledSet[n]=1;});
    var ev=evalCard(CARTELAS[id-1],calledSet);
    if(ev.won){
      state.status='won';
      var jpHit=false, jpPatName='';
      if(state.jackpotRound&&state.jackpotRound.active&&evalSinglePattern(CARTELAS[id-1],calledSet,state.jackpotRound.patternId)){
        jpHit=true;
        var jpObj=allPatterns().filter(function(p){return p.id===state.jackpotRound.patternId;})[0];
        jpPatName=jpObj?jpObj.nameEn:'Jackpot';
        state.jackpotRound.won=true;
        jackpotState.wonInCycle=true;
        jackpotState.active=false;
        saveJackpot();
      }
      state.winner={cardId:id,playerName:state.players[id]||('Cartela #'+id),patterns:ev.matched.map(function(p){return p.nameEn;}),cells:ev.cells,completed:ev.completed,required:ev.required,jackpotWon:jpHit,jackpotCents:jpHit?JACKPOT_PRIZE_CENTS:0,jackpotPattern:jpPatName};
      recordWinnerCooldown(id);
      document.getElementById('claimModal').classList.remove('is-open');
      playGoodBingo();
      if(jpHit)toast('JACKPOT WINNER! +200.00 ETB BONUS!');
      renderAll(false);
    } else {
      playNotWinner();
      var msg='Not a winner yet! — Card #'+id+': '+ev.completed+'/'+ev.required+' Zeg completed.';
      document.getElementById('claimErr').textContent=msg;
      toast(msg);
    }
  }
  document.getElementById('btnBingo').onclick=openClaimModal;
  document.getElementById('tvBingo').onclick=openClaimModal;
  document.getElementById('claimGoBtn').onclick=function(){verifyClaim(Number(document.getElementById('claimIn').value));};

  document.getElementById('btnRemove').onclick=function(){
    var id=Number(prompt('Enter cartela number to remove from this game:'));
    var idx=state.soldIds.indexOf(id);
    if(idx>=0){
      state.soldIds.splice(idx,1);
      state.removed.push(id);
      if(state.status==='running'||state.status==='paused'){
        state.drawQueue=generateFairDrawOrder(state.called);
      }
      toast('Removed #'+id+' · Give back '+fmtMoney(Math.round(state.buyIn*100)));
      renderAll(false);
    }
  };

  /* Voice Studio Events */
  document.getElementById('vRecBtn').onclick=function(){
    if(recActive)return;
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){
      toast(location.protocol==='file:'?'Mic requires http:// — launch via START BINGO.bat':'Microphone unavailable in this browser');
      return;
    }
    var targetKey=state.selectedSlot;
    navigator.mediaDevices.getUserMedia({audio:true}).then(function(stream){
      recChunks=[];
      mediaRec=new MediaRecorder(stream);
      mediaRec.ondataavailable=function(e){if(e.data&&e.data.size)recChunks.push(e.data);};
      mediaRec.onstop=function(){
        stream.getTracks().forEach(function(tr){tr.stop();});
        recActive=false;
        var blob=new Blob(recChunks,{type:mediaRec.mimeType||'audio/webm'});
        saveVoiceClip(targetKey,blob).then(function(){
          toast('Saved recording for '+slotLabel(targetKey));
          var an=document.getElementById('vAutoNext');
          if(an&&an.checked)state.selectedSlot=nextVoiceSlot(targetKey);
          renderVoice();
        });
      };
      mediaRec.start();
      recActive=true;
      renderVoice();
    }).catch(function(){toast('Microphone permission denied');});
  };
  document.getElementById('vStopBtn').onclick=function(){if(mediaRec&&recActive)mediaRec.stop();};
  document.getElementById('vPlayBtn').onclick=function(){if(!playSavedClip(state.selectedSlot))toast('No custom clip recorded for this slot');};
  document.getElementById('vDelBtn').onclick=function(){deleteVoiceClip(state.selectedSlot).then(function(){toast('Deleted clip for '+state.selectedSlot);renderVoice();});};
  document.getElementById('vUploadBtn').onclick=function(){document.getElementById('vSingleIn').click();};
  document.getElementById('vSingleIn').onchange=function(e){
    var f=e.target.files&&e.target.files[0];
    e.target.value='';
    if(!f)return;
    var target=state.selectedSlot;
    saveVoiceClip(target,f).catch(function(){}).then(function(){
      toast('Uploaded "'+f.name+'" to '+slotLabel(target));
      renderVoice();
    });
  };
  document.getElementById('vBulkIn').onchange=function(e){
    var files=Array.prototype.slice.call(e.target.files||[]);
    e.target.value='';
    if(!files.length)return;
    var mapped=0, skipped=0, promises=[];
    files.forEach(function(f){
      var key=normalizeSlotKey(f.name);
      if(!key && files.length===1) key=state.selectedSlot;
      if(key){mapped++;promises.push(saveVoiceClip(key,f).catch(function(){}));}
      else skipped++;
    });
    Promise.all(promises).then(function(){
      if(mapped>0) toast('Uploaded '+mapped+' audio clip(s)'+(skipped?' ('+skipped+' skipped)':''));
      else toast('Use Upload to assign any file to '+slotLabel(state.selectedSlot)+', or name files 1.mp3-75.mp3, win.mp3, lose.mp3');
      renderVoice();
    });
  };
  document.getElementById('vExportBtn').onclick=function(){
    var keys=Object.keys(voiceClips);
    if(!keys.length){toast('No recorded or uploaded clips to export yet');return;}
    var out={v:1,exportedAt:new Date().toISOString(),clips:{}};
    var tasks=keys.map(function(k){
      return new Promise(function(res){
        var fr=new FileReader();
        fr.onload=function(){out.clips[k]=fr.result;res();};
        fr.onerror=function(){res();};
        fr.readAsDataURL(voiceClips[k]);
      });
    });
    Promise.all(tasks).then(function(){
      var blob=new Blob([JSON.stringify(out)],{type:'application/json'});
      var url=URL.createObjectURL(blob);
      var a=document.createElement('a');a.href=url;a.download='qyaya-voice-pack.json';a.click();
      setTimeout(function(){URL.revokeObjectURL(url);},1000);
      toast('Exported voice pack ('+keys.length+' clips)');
    });
  };
  document.getElementById('vImportIn').onchange=function(e){
    var file=e.target.files&&e.target.files[0];
    e.target.value='';
    if(!file)return;
    var fr=new FileReader();
    fr.onload=function(){
      try{
        var data=JSON.parse(String(fr.result||'{}'));
        var map=data.clips||data;
        var tasks=[], imported=0;
        Object.keys(map).forEach(function(rawK){
          var key=normalizeSlotKey(rawK);
          var dataUrl=map[rawK];
          if(key && typeof dataUrl==='string' && dataUrl.indexOf('data:')===0){
            imported++;
            tasks.push(fetch(dataUrl).then(function(r){return r.blob();}).then(function(b){return saveVoiceClip(key,b);}));
          }
        });
        Promise.all(tasks).then(function(){toast('Imported '+imported+' voice clip(s)');renderVoice();});
      }catch(err){toast('Invalid voice pack JSON');}
    };
    fr.readAsText(file);
  };
  document.getElementById('testCheerBtn').onclick=playGoodBingo;
  document.getElementById('testLoseBtn').onclick=playNotWinner;

  /* Custom Pattern Modal */
  document.getElementById('openCustomBtn').onclick=function(){state.customDraft=mCoords([[2,2]]);renderCustomBuilder();document.getElementById('customModal').classList.add('is-open');};
  document.getElementById('saveCustomBtn').onclick=function(){
    var name=document.getElementById('customNameIn').value.trim();
    if(!name){toast('Enter a pattern name');return;}
    var active=state.customDraft.some(function(v,i){return v&&i!==12;});
    if(!active){toast('Select at least one cell besides the center ★');return;}
    var pat={id:'custom_'+Date.now(),nameEn:name,nameAm:name,isCustom:true,preview:state.customDraft.slice(),masks:[state.customDraft.slice()]};
    customPatterns.push(pat);saveJson(PAT_KEY,customPatterns);
    state.selectedPatterns.push(pat.id);
    document.getElementById('customNameIn').value='';
    document.getElementById('customModal').classList.remove('is-open');
    toast('Custom pattern "'+name+'" saved');
    renderAll(false);
  };

  /* Money controls */
  document.querySelectorAll('[data-range]').forEach(function(b){
    b.onclick=function(){
      state.moneyRange=b.getAttribute('data-range');
      document.querySelectorAll('[data-range]').forEach(function(x){x.classList.toggle('is-on',x===b);});
      renderMoney();
    };
  });
  document.getElementById('moneySearch').oninput=function(){state.moneySearch=this.value;renderMoney();};
  document.getElementById('csvBtn').onclick=function(){
    var hdr='Round,Type,Date,Cards,Cut%,Taken ETB,Paid ETB,House Profit ETB,Winner,Pattern\r\n';
    var lines=ledger.map(function(r){return [r.roundNumber,r.type,'"'+new Date(r.timestamp).toLocaleString()+'"',r.cardsSold,r.cutPct,(r.takenCents/100).toFixed(2),(r.paidCents/100).toFixed(2),(r.houseCents/100).toFixed(2),'"'+(r.winnerName||'')+'"','"'+(r.patternSummary||'')+'"'].join(',');});
    var blob=new Blob(['\uFEFF'+hdr+lines.join('\r\n')],{type:'text/csv;charset=utf-8'});
    var url=URL.createObjectURL(blob);
    var a=document.createElement('a');a.href=url;a.download='qyaya-bingo-profit-report.csv';a.click();
    setTimeout(function(){URL.revokeObjectURL(url);},1000);
  };
  document.getElementById('backupBtn').onclick=function(){
    var blob=new Blob([JSON.stringify({v:1,exportedAt:new Date().toISOString(),ledger:ledger,customPatterns:customPatterns,recentWinners:recentWinners},null,2)],{type:'application/json'});
    var url=URL.createObjectURL(blob);
    var a=document.createElement('a');a.href=url;a.download='qyaya-bingo-backup.json';a.click();
    setTimeout(function(){URL.revokeObjectURL(url);},1000);
  };
  document.querySelectorAll('[data-close]').forEach(function(b){b.onclick=function(){document.getElementById(b.getAttribute('data-close')).classList.remove('is-open');};});
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape')document.querySelectorAll('.modal.is-open').forEach(function(m){m.classList.remove('is-open');});
    var tag=document.activeElement?document.activeElement.tagName:'';
    var modalOpen=!!document.querySelector('.modal.is-open');
    if(state.view==='game'&&!modalOpen&&e.code==='Space'&&tag!=='INPUT'&&tag!=='SELECT'&&tag!=='TEXTAREA'&&tag!=='BUTTON'){
      e.preventDefault();callNextBall();
    }
  });

  function restorePrefsAndSession(){
    if(IS_TV_CLIENT)return;
    var p=loadJson(PREFS_KEY,null);
    if(p){
      if(typeof p.themeIdx==='number')state.themeIdx=p.themeIdx%THEMES.length;
      if(UI_STYLES.indexOf(p.uiStyle)>=0)state.uiStyle=p.uiStyle;
      if(BOARD_LAYOUTS.indexOf(p.boardLayout)>=0)state.boardLayout=p.boardLayout;
      if(BOARD_SIZES.indexOf(p.boardSize)>=0)state.boardSize=p.boardSize;
      if(p.lang==='en'||p.lang==='am')state.lang=p.lang;
      if(typeof p.muted==='boolean')state.muted=p.muted;
      if(typeof p.scale==='number')state.scale=Math.max(0.85,Math.min(1.35,p.scale));
    }
    var s=loadJson(SESSION_KEY,null);
    if(s){
      ['view','buyIn','cutPct','autoMs','selectedPatterns','matchMode','requiredZeg','soldIds','players','status','roundId','roundNum','called','drawQueue','removed','winner','committed','jackpotRound'].forEach(function(k){
        if(s[k]!==undefined)state[k]=s[k];
      });
    }
  }
  restorePrefsAndSession();

  document.getElementById('buildChip').textContent=BUILD;
  if(location.search.indexOf('tv=1')>=0){
    document.body.classList.add('tv-mode');
    var styleEl=document.createElement('style');
    styleEl.textContent='#view-money,#view-voice,.controls,.tv-bar,#btnStart,.players-row,#playerList,.cut-opts,#cutNote,#buyinInput,#autoSel,#openCustomBtn,#btnRandom,#btnAll,#btnClear{display:none!important}';
    document.head.appendChild(styleEl);
    var applyRemote=function(snap){
      if(!snap)return;
      state.status=snap.status||'idle';
      state.view=(state.status==='idle')?'hall':'game';
      state.soldIds=snap.soldIds||[];
      state.buyIn=snap.buyIn||0;
      state.cutPct=snap.cutPct||0;
      state.requiredZeg=snap.requiredZeg||1;
      state.matchMode=snap.matchMode||'any';
      state.called=snap.called||[];
      state.winner=snap.winner||null;
      state.themeIdx=snap.themeIdx||0;
      state.lang=snap.lang||'en';
      document.documentElement.setAttribute('data-theme',THEMES[state.themeIdx]);
      document.querySelectorAll('.view').forEach(function(v){v.classList.toggle('is-on',v.id==='view-'+state.view);});
      renderHall();renderGame(true);
    };
    if(tvChannel)tvChannel.onmessage=function(e){applyRemote(e.data);};
    window.addEventListener('storage',function(e){if(e.key===TV_SNAPSHOT_KEY&&e.newValue){try{applyRemote(JSON.parse(e.newValue));}catch(err){}}});
  }
  var lastSellerSeq=0;
  function pollMobileActions(){
    if(IS_TV_CLIENT||location.protocol.indexOf('http')!==0||!window.fetch)return;
    fetch('/api/seller-actions?since='+lastSellerSeq,{cache:'no-store',headers:{'X-Hall-Pin':getHallPin()}})
      .then(function(r){if(r.status===401){askHallPin();return null;}return r.status===200?r.json():null;})
      .then(function(items){
        if(!Array.isArray(items)||!items.length)return;
        var changed=false;
        items.forEach(function(act){
          if(act.seq>lastSellerSeq)lastSellerSeq=act.seq;
          if(state.status==='running'||state.status==='paused')return;
          if(act.type==='toggleCard'&&act.cardId>=1&&act.cardId<=100){
            var idx=state.soldIds.indexOf(act.cardId);
            if(idx>=0)state.soldIds.splice(idx,1);else state.soldIds.push(act.cardId);
            state.soldIds.sort(function(a,b){return a-b;});
            changed=true;
          } else if(act.type==='assignPlayer'&&act.cardId&&act.name){
            state.players[act.cardId]=String(act.name).slice(0,24);
            changed=true;
          } else if(act.type==='shuffle'){
            runStrongShuffle();
          }
        });
        if(changed)renderAll(false);
      })
      .catch(function(){})
      .finally(function(){setTimeout(pollMobileActions,400);});
  }
  loadAllClips().then(function(){renderAll(false);pollMobileActions();});
})();
