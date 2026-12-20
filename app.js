const $=id=>document.getElementById(id);
const KEY='bio-drill-v1',SKEY='bio-drill-subj';
const LS=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const setLS=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const uniq=a=>[...new Set(a)];
const SUBJ={kiso:'生物基礎',bio:'生物'};
const DR={know:{name:'基本知識・用語',desc:'しくみ・用語・実験を4択で',ic:'知'},fact:{name:'暗記（働き・分類）',desc:'細胞小器官・ホルモン・植物ホルモンなど',ic:'暗'},calc:{name:'計算',desc:'数値は毎回かわる',ic:'計'},graph:{name:'グラフの読み取り',desc:'酵素・血糖・個体群・遷移など',ic:'図'},exp:{name:'実験・考察',desc:'結果の表やデータから考える',ic:'験'},res:{name:'資料の読み取り',desc:'家系図・系統樹・食物網・DNA配列など',ic:'資'},tf:{name:'正誤・組み合わせ',desc:'共通テスト形式（a〜dから選ぶ）',ic:'正'}};
/* ===== 問題リストを作る ===== */
const Q=[];
K.forEach((r,i)=>Q.push({id:'k'+i,subj:r[0],unit:r[1],drill:'know',make:()=>({p:r[2],a:r[3],d:shuf(r[4]).slice(0,3),why:r[5]})}));
(()=>{
 const pool={};F.forEach((r,i)=>{const key=r[0]+'|'+r[1]+'|'+r[3];(pool[key]=pool[key]||[]).push({r,i})});
 Object.values(pool).forEach(rows=>{
  const vals=uniq(rows.map(x=>x.r[4]));
  rows.forEach(({r,i})=>{
   const [s,u,n,at,v]=r;
   const others=vals.filter(x=>x!==v);
   if(others.length>=2)Q.push({id:'f'+i,subj:s,unit:u,drill:'fact',make:()=>({p:at==='答え'?`${n}は？`:`「${n}」の${at}は？`,a:v,d:shuf(others).slice(0,3),why:`${n}の${at}：<b>${v}</b>`})});
   const uniqV=rows.filter(x=>x.r[4]===v).length===1;
   const names=uniq(rows.filter(x=>x.r[4]!==v).map(x=>x.r[2]));
   if(uniqV&&at!=='答え'&&names.length>=2)Q.push({id:'r'+i,subj:s,unit:u,drill:'fact',make:()=>({p:`${at}が「${v}」なのはどれ？`,a:n,d:shuf(names).slice(0,3),why:`${n}の${at}：<b>${v}</b>`})});
  });
 });
})();
CALC.forEach(g=>Q.push({id:g.id,subj:g.subj,unit:g.unit,drill:g.drill||'calc',make:()=>{const q=g.fn();return {...q,p:q.p.replace(/\n/g,'<br>')}}}));

let P=LS(KEY,{});
let subj=LS(SKEY,'kiso');if(!SUBJ[subj])subj='kiso';
let unit='';
const mastered=id=>(P[id]?.s||0)>=2;
/* ===== 間隔をあけた再出題・学習日の記録 ===== */
const DAY=864e5,INTV=[1,3,7,14,30];
const dueNow=p=>!!(p&&p.due&&p.due<=Date.now());
const dkey=d=>{d=d||new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
let LOG=LS('bio-drill-days',{});
function logDay(){const k=dkey();LOG[k]=(LOG[k]||0)+1;setLS('bio-drill-days',LOG)}
const todayN=()=>LOG[dkey()]||0;
const streak=()=>{let n=0,d=new Date();if(!LOG[dkey(d)])d=new Date(Date.now()-DAY);while(LOG[dkey(d)]){n++;d=new Date(d.getTime()-DAY)}return n};
function record(id,ok){const p=P[id]||{s:0,n:0,w:0};p.n++;
 if(ok){p.s++;p.last='ok';if(p.w>0){if(p.s>INTV.length)delete p.due;else p.due=Date.now()+INTV[p.s-1]*DAY}}
 else{p.s=0;p.w++;p.last='ng';p.due=Date.now()}
 P[id]=p;setLS(KEY,P);logDay();return p}
const stat=qs=>({n:qs.length,m:qs.filter(q=>mastered(q.id)).length});
const sq=()=>Q.filter(q=>q.subj===subj);
const unitsOf=()=>uniq(sq().map(q=>q.unit));
const pool=(t)=>{let a=sq();if(t==='wrong')return a.filter(q=>{const p=P[q.id];return p&&(p.last==='ng'||dueNow(p))});if(unit)a=a.filter(q=>q.unit===unit);return t==='all'?a:a.filter(q=>q.drill===t)};
/* ===== 画面 ===== */
function home(){
 const all=stat(sq()),wl=pool('wrong'),wr=wl.length,ngc=wl.filter(q=>P[q.id].last==='ng').length,duc=wr-ngc,us=unitsOf();
 if(unit&&!us.includes(unit))unit='';
 $('app').innerHTML=`
 <header class="top"><div><h1>共通テスト 生物ドリル</h1><div class="sub">生物基礎・生物を、すきま時間のクイズで</div></div>
 <div class="total"><b>${all.m}</b> / ${all.n} 習得<div class="bar"><i style="width:${all.m/all.n*100}%"></i></div><div class="sub">きょう ${todayN()}問${streak()>1?`・連続 ${streak()}日`:''}</div></div></header>
 <div class="seg">${Object.keys(SUBJ).map(k=>`<button data-s="${k}" aria-pressed="${k===subj}">${SUBJ[k]}</button>`).join('')}</div>
 <h2>範囲をえらぶ</h2><div class="chips"><button class="chip" data-u="" aria-pressed="${unit===''}">全範囲</button>${us.map(u=>`<button class="chip" data-u="${u}" aria-pressed="${unit===u}">${u}</button>`).join('')}</div>
 <div class="row2"><button class="big" data-go="all">ぜんぶ混ぜて10問</button><button class="big ghost" data-go="wrong" ${wr?'':'disabled'}>${wr?`復習する<small>まちがえた問題 ${ngc}問${duc?`・復習の日が来た問題 ${duc}問`:''}（1回10問まで）</small>`:`復習する<small>復習する問題はありません</small>`}</button></div>
 <div class="row2"><button class="big ghost" id="stt">学習の記録<small>単元ごとの正答率・習得数・復習の予定</small></button></div>

 <h2>模擬テスト</h2><div class="card mockc"><span class="ic">模</span><span class="tx"><b>共通テスト形式 模擬10問</b><small>各ドリルからまんべんなく。時間を計って解き、終わってから採点します</small><span class="chips" style="margin-top:8px">${[10,15,20].map(m=>`<button class="chip" data-mm="${m}" aria-pressed="${m===mockMin}">${m}分</button>`).join('')}</span><button class="big" id="mgo" style="margin-top:8px">スタート</button>${(()=>{const H=LS('bio-drill-mock',[]).filter(h=>h.s===subj).slice(-3).reverse();return H.length?`<span class="n">最近：${H.map(h=>`${h.d} ${h.sc}/${h.n}（${fmtTime(h.sec)}）`).join('　')}</span>`:''})()}</span></div>
 <h2>ドリルをえらぶ</h2><div class="grid">${Object.keys(DR).map(t=>{const qs=pool(t),s=stat(qs);
  return `<button class="card" data-go="${t}" ${qs.length?'':'disabled'}><span class="ic">${DR[t].ic}</span><span class="tx"><b>${DR[t].name}</b><small>${DR[t].desc}</small>
  <span class="n">${s.m} / ${s.n} 習得</span><span class="bar"><i style="width:${s.n?s.m/s.n*100:0}%"></i></span></span></button>`}).join('')}</div>
 <div class="tools"><button class="btn" id="exp">記録を書き出す</button><button class="btn" id="imp">記録を読み込む</button><button class="btn" id="rst">記録をリセット</button><button class="btn" id="fxb">演出：${FX.on()?'オン':'オフ'}</button></div>
 <div id="bk" hidden><div id="bkh" class="sub"></div><textarea id="bkt" rows="4"></textarea><div class="tools"><button class="btn" id="bkok"></button><button class="btn" id="bkx">閉じる</button><span id="bkm"></span></div></div>
 <p class="foot">共通テスト範囲の学習用に作成した問題です（問題文・解説は独自作成）。2回続けて正解すると「習得」。計算問題は数値が毎回かわります。内容は教科書・参考書で確認してください。</p>`;
 document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>start(b.dataset.go));
 document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{subj=b.dataset.s;unit='';setLS(SKEY,subj);home()});
 document.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{unit=b.dataset.u;home()});
 document.querySelectorAll('[data-mm]').forEach(b=>b.onclick=()=>{mockMin=+b.dataset.mm;setLS('bio-drill-mockmin',mockMin);home()});
 $('mgo').onclick=mockStart;$('stt').onclick=stats;
 backup();
 $('fxb').onclick=()=>{setLS('bio-drill-fx',FX.on()?'off':'on');home();if(FX.on())FX.pop('🎉 演出オン！')};
}

/* ===== 学習の記録（単元ごとの正答率・復習の予定） ===== */
function agg(arr){let n=0,c=0,tried=0,m=0;arr.forEach(q=>{const p=P[q.id];if(p&&p.n){tried++;n+=p.n;c+=p.n-p.w}if(mastered(q.id))m++});return{N:arr.length,tried,n,c,m,rate:n?Math.round(c*100/n):null}}
function srow(label,a,extra){const wk=a.rate!==null&&a.n>=5&&a.rate<60;
 return `<div class="srow"><div class="sl"><span><b>${label}</b>${wk?'<span class="wk">弱点</span>':''}</span>${extra||''}</div><span class="bar"><i style="width:${a.N?a.m/a.N*100:0}%"></i></span>
 <div class="sn">習得 ${a.m} / ${a.N}　挑戦 ${a.tried}問　${a.rate===null?'正答率 ―':`正答率 <b class="${a.rate<60?'lowr':''}">${a.rate}％</b>（${a.c} / ${a.n}回）`}</div></div>`}
function reportText(){const d=new Date(),L=[`生物ドリル 学習レポート（${d.getFullYear()}/${d.getMonth()+1}/${d.getDate()}）`,`きょう ${todayN()}問／連続 ${streak()}日`];
 Object.keys(SUBJ).forEach(k=>{const qs=Q.filter(q=>q.subj===k),a=agg(qs);L.push('',`【${SUBJ[k]}】習得 ${a.m}/${a.N}　正答率 ${a.rate===null?'―':a.rate+'％'}（${a.c}/${a.n}回）`);
  uniq(qs.map(q=>q.unit)).forEach(u=>{const b=agg(qs.filter(q=>q.unit===u));L.push(`・${u}：習得 ${b.m}/${b.N}　正答率 ${b.rate===null?'―':b.rate+'％'}（挑戦 ${b.tried}問）`)})});
 const H=LS('bio-drill-mock',[]).slice(-5);if(H.length)L.push('',`模擬テスト（直近）：${H.map(h=>`${h.d} ${SUBJ[h.s]||''} ${h.sc}/${h.n}`).join('、')}`);return L.join('\n')}
function stats(){
 const qs=sq(),a=agg(qs),now=Date.now();
 const dueCnt=qs.filter(q=>{const p=P[q.id];return p&&(p.last==='ng'||dueNow(p))}).length;
 const wk=qs.filter(q=>{const p=P[q.id];return p&&p.due&&p.due>now&&p.due<=now+7*DAY}).length;
 const H=LS('bio-drill-mock',[]).filter(h=>h.s===subj).slice(-5).reverse();
 $('app').innerHTML=`<div class="qh"><button class="back" id="sb">◀ ホーム</button><span class="tag">学習の記録</span></div>
 <div class="seg">${Object.keys(SUBJ).map(k=>`<button data-s2="${k}" aria-pressed="${k===subj}">${SUBJ[k]}</button>`).join('')}</div>
 <div class="stat3"><div><b>${todayN()}</b>きょうの問題数</div><div><b>${streak()}</b>連続日数</div><div><b>${a.rate===null?'―':a.rate+'％'}</b>これまでの正答率</div></div>
 <h2>復習の予定</h2><div class="rule">いま復習する問題：<b>${dueCnt}問</b>　／　今後7日以内に復習の日が来る問題：<b>${wk}問</b><br><small>まちがえた問題は、すぐに「復習する」に入り、正解するたびに、1日後・3日後・7日後・14日後・30日後と、間隔をあけて再出題されます。</small></div>
 <h2>単元ごとの正答率</h2>${unitsOf().map(u=>srow(u,agg(qs.filter(q=>q.unit===u)),`<button class="btn sm" data-su="${u}">この単元を解く</button>`)).join('')}
 <h2>ドリルごとの正答率</h2>${Object.keys(DR).map(t=>{const x=agg(qs.filter(q=>q.drill===t));return x.N?srow(DR[t].name,x):''}).join('')}
 ${H.length?`<h2>模擬テストの記録</h2><div class="rule">${H.map(h=>`${h.d}　<b>${h.sc} / ${h.n}</b>（${fmtTime(h.sec)}）`).join('<br>')}</div>`:''}
 <div class="tools"><button class="btn" id="rpt">レポートをコピー</button><span id="rpm"></span></div><p class="sub">レポートは、先生や保護者に見せるための、文字だけのまとめです。</p>`;
 $('sb').onclick=home;
 document.querySelectorAll('[data-s2]').forEach(b=>b.onclick=()=>{subj=b.dataset.s2;unit='';setLS(SKEY,subj);stats()});
 document.querySelectorAll('[data-su]').forEach(b=>b.onclick=()=>{unit=b.dataset.su;start('all')});
 $('rpt').onclick=async()=>{const t=reportText();try{await navigator.clipboard.writeText(t);$('rpm').textContent='コピーしました'}catch(e){prompt('コピーしてください',t)}};
 window.scrollTo(0,0);
}
/* ===== 模擬テスト（10問・時間つき） ===== */
let mockMin=+LS('bio-drill-mockmin',15);if(![10,15,20].includes(mockMin))mockMin=15;
let mk=null;
const fmtTime=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
function mockPick(){
 const pick10=[];const types=['know','fact','calc','graph','exp','tf','res'];
 const base=sq().filter(q=>!unit||q.unit===unit);
 const used=new Set();
 types.forEach(t=>{shuf(base.filter(q=>q.drill===t)).slice(0,2).forEach(q=>{pick10.push(q);used.add(q.id)})});
 shuf(base.filter(q=>!used.has(q.id))).slice(0,Math.max(0,10-pick10.length)).forEach(q=>pick10.push(q));
 return shuf(pick10).slice(0,10);
}
function mockStart(){
 const qs=mockPick();if(qs.length<2)return;
 mk={qs:qs.map(q=>{const m=q.make();return {q,m,opts:shuf([m.a,...m.d]),ans:-1}}),i:0,min:mockMin,t0:Date.now(),end:Date.now()+mockMin*60000,done:false};
 clearInterval(mk.timer);mk.timer=setInterval(mtick,1000);mshow();
}
function mtick(){
 if(!mk||mk.done)return;const left=Math.max(0,Math.ceil((mk.end-Date.now())/1000));
 const el=$('mt');if(el){el.textContent='残り '+fmtTime(left);el.classList.toggle('low',left<=60)}
 if(left<=0)mfinish(true);
}
function mshow(){
 const c=mk.qs[mk.i],n=mk.qs.length;
 $('app').innerHTML=`<div class="qh"><button class="back" id="mq">◀ やめる</button><span class="mtime" id="mt"></span><span class="tag">${mk.i+1} / ${n}</span></div>
 <div class="mdots">${mk.qs.map((x,j)=>`<button class="md${j===mk.i?' cur':''}${x.ans>=0?' done':''}" data-j="${j}" aria-label="${j+1}問目">${j+1}</button>`).join('')}</div>
 <div class="qbox"><div class="qtext">${c.m.p}</div></div>
 <div class="opts">${c.opts.map((o,k)=>`<button class="opt${c.ans===k?' sel':''}" data-k="${k}">${o}</button>`).join('')}</div>
 <div class="row2"><button class="big ghost" id="mp" ${mk.i?'':'disabled'}>◀ 前へ</button>${mk.i<n-1?'<button class="big" id="mn">次へ ▶</button>':'<button class="big" id="mf">終了して採点</button>'}</div>
 ${mk.i<n-1?'<div class="row2"><button class="big ghost" id="mf2">ここで終了して採点</button></div>':''}
 <p class="sub">答えは選びなおせます。上の番号で、ほかの問題に移れます。</p>`;
 mtick();
 $('mq').onclick=()=>{if(confirm('やめると、この模擬テストの結果は保存されません。ホームに戻りますか？')){clearInterval(mk.timer);mk=null;home()}};
 document.querySelectorAll('.md').forEach(b=>b.onclick=()=>{mk.i=+b.dataset.j;mshow();window.scrollTo(0,0)});
 document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{c.ans=+b.dataset.k;document.querySelectorAll('.opt').forEach(x=>x.classList.toggle('sel',x===b));document.querySelectorAll('.md')[mk.i].classList.add('done')});
 if($('mp'))$('mp').onclick=()=>{mk.i--;mshow();window.scrollTo(0,0)};
 if($('mn'))$('mn').onclick=()=>{mk.i++;mshow();window.scrollTo(0,0)};
 const fin=()=>{const un=mk.qs.filter(x=>x.ans<0).length;if(!un||confirm(`まだ答えていない問題が ${un} 問あります。採点しますか？`))mfinish(false)};
 if($('mf'))$('mf').onclick=fin;if($('mf2'))$('mf2').onclick=fin;
}
function mfinish(timeup){
 if(!mk||mk.done)return;mk.done=true;clearInterval(mk.timer);
 const used=Math.min(mk.min*60,Math.round((Date.now()-mk.t0)/1000));const n=mk.qs.length;
 let sc=0;const byU={};
 mk.qs.forEach(x=>{const ok=x.ans>=0&&x.opts[x.ans]===x.m.a;x.ok=ok;if(ok)sc++;
  (byU[x.q.unit]=byU[x.q.unit]||{n:0,ok:0}).n++;if(ok)byU[x.q.unit].ok++;
  if(x.ans>=0)record(x.q.id,ok)});
 setLS(KEY,P);
 const H=LS('bio-drill-mock',[]);const d=new Date();H.push({d:`${d.getMonth()+1}/${d.getDate()}`,s:subj,sc,n,sec:used});setLS('bio-drill-mock',H.slice(-20));
 const miss=mk.qs.filter(x=>!x.ok);
 $('app').innerHTML=`<h1 class="rt">模擬テスト　${sc} / ${n}</h1>
 <div class="bar lg"><i style="width:${sc/n*100}%"></i></div>
 <p class="sub"><b>${Math.round(sc*100/n)}点</b>｜所要時間 ${fmtTime(used)}（制限 ${mk.min}分）${timeup?'｜時間切れで終了しました':''}</p>
 <h2>単元ごとの結果</h2><div class="rule">${Object.entries(byU).map(([u,v])=>`<div>${u}：<b>${v.ok} / ${v.n}</b></div>`).join('')}</div>
 ${miss.length?`<h2>まちがい・未回答の問題</h2>${miss.map(x=>`<div class="miss"><div class="qtext">${x.m.p}</div><div class="fb ng"><div>${x.ans<0?'<b>未回答</b>':'あなたの答え：'+x.opts[x.ans]}<br>正解：<b>${x.m.a}</b><br>${x.m.why}</div></div></div>`).join('')}`:'<p class="sub">全問正解！すばらしい。</p>'}
 <div class="row2"><button class="big" id="again">もう一度（新しい10問）</button><button class="big ghost" id="hm">ホーム</button></div>`;
 $('again').onclick=mockStart;$('hm').onclick=()=>{mk=null;home()};window.scrollTo(0,0);
}
let run=null;
function start(t){
 const pl=pool(t);if(!pl.length)return;
 let qs;if(t==='wrong')qs=pl.slice().sort((a,b)=>(P[a.id].due||0)-(P[b.id].due||0));
 else{const ng=shuf(pl.filter(q=>!mastered(q.id))),ok=shuf(pl.filter(q=>mastered(q.id)));qs=[...ng,...ok]}
 run={t,qs:qs.slice(0,10),i:0,sc:0,miss:[]};show();
}
function show(){
 const q=run.qs[run.i],m=q.make();run.cur={q,m,opts:shuf([m.a,...m.d]),done:false};
 $('app').innerHTML=`<div class="qh"><button class="back" id="bk1">◀ もどる</button><span>${run.i+1} / ${run.qs.length}</span><span class="tag">${q.unit}</span></div>
 <div class="bar lg"><i style="width:${run.i/run.qs.length*100}%"></i></div>
 <div class="qbox"><div class="qtext">${m.p}</div></div>
 <button class="big think" id="think">まず自分で答えを考えよう<small>考えたらタップして、選択肢を見る</small></button>
 <div class="opts" id="opts" hidden>${run.cur.opts.map((o,i)=>`<button class="opt" data-i="${i}">${o}</button>`).join('')}</div>
 <div id="fb"></div>`;
 $('think').onclick=()=>{$('think').hidden=true;$('opts').hidden=false;$('opts').scrollIntoView({block:'nearest',behavior:'smooth'})};
 $('bk1').onclick=()=>{if(confirm('ここまでの結果は保存されます。ホームに戻りますか？'))home()};
 document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>answer(+b.dataset.i));
 window.scrollTo(0,0);
}
let STK=0;
function cheer(ok){
 if(ok){STK++;
  if(STK%10===0)FX.big('🏆 '+STK+'連続正解！！ 天才！');
  else if(STK%5===0)FX.big('🎊 '+STK+'連続正解！');
  else if(STK>=7)FX.pop('🔥 '+STK+'連続！止まらない！',4);
  else if(STK>=5)FX.pop('🌟 '+STK+'連続！すごい！',3);
  else if(STK>=3)FX.pop('✨ '+STK+'連続！いいね！',2);
  else FX.pop(['🎉 正解！','🎯 ばっちり！'][STK%2],1)
 }else{const lost=STK>=3;
  FX.oops(lost?'😢 '+STK+'連続でストップ… 次はいける！':['😣 残念…','💪 次はいける！','🔥 もっと頑張れ！','🌱 ここから伸びる！'][(run.i+String(run.cur.q.id).length)%4],lost);STK=0}
}
function answer(i){
 const c=run.cur;if(c.done)return;c.done=true;const q=c.q,m=c.m,ok=c.opts[i]===m.a;cheer(ok);
 record(q.id,ok);if(ok)run.sc++;else run.miss.push({q,m});
 document.querySelectorAll('.opt').forEach((b,j)=>{b.disabled=true;if(c.opts[j]===m.a)b.classList.add('ok');else if(j===i)b.classList.add('ng')});
 $('fb').innerHTML=`<div class="fb ${ok?'ok':'ng'}"><b>${ok?'○ 正解！':'× 残念'}</b><div>${ok?'':'正解：<b>'+m.a+'</b><br>'}${m.why}</div></div>
 <button class="big" id="nx">${run.i+1<run.qs.length?'次の問題へ':'結果を見る'}</button>`;
 $('nx').onclick=()=>{run.i++;run.i<run.qs.length?show():result()};
 $('nx').scrollIntoView({block:'nearest',behavior:'smooth'});
}
function result(){
 const n=run.qs.length,s=run.sc,w=pool('wrong').length;
 $('app').innerHTML=`<h1 class="rt">結果　${s} / ${n}</h1>
 <div class="bar lg"><i style="width:${s/n*100}%"></i></div>
 <p class="sub">${s===n?'全問正解！すばらしい。':s>=n*.7?'よくできました。まちがえた問題をもう一度。':'まずは解説を読んで、もう一度挑戦しましょう。'}</p>
 ${run.miss.length?`<h2>まちがえた問題</h2>${run.miss.map(({m})=>`<div class="miss"><div class="qtext">${m.p}</div><div class="fb ng"><div>正解：<b>${m.a}</b><br>${m.why}</div></div></div>`).join('')}`:''}
 <p class="sub" id="pend">${w?`復習待ち：あと${w}問`:'復習待ち：なし'}</p>
 <div class="row2">${run.t==='wrong'&&!w?'':`<button class="big" id="again">${run.t==='wrong'?'もう一度（次の復習へ）':'もう10問'}</button>`}<button class="big ghost" id="hm">ホーム</button></div>`;
 if($('again'))$('again').onclick=()=>start(run.t);$('hm').onclick=home;
 if(s===n&&n>=5)setTimeout(()=>FX.big('🎊 全問正解！おめでとう！'),250);
 window.scrollTo(0,0);
}
function backup(){
 const b64e=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o))));
 const b64d=t=>JSON.parse(decodeURIComponent(escape(atob(t.replace(/\s+/g,'')))));
 let mode='';
 const open=m=>{mode=m;$('bk').hidden=false;$('bkm').textContent='';
  if(m==='exp'){$('bkh').textContent='この文字列を全部コピーして、メモなどに保存してください。';$('bkt').value=b64e({app:'bio-drill',v:1,p:P});$('bkt').readOnly=true;$('bkok').textContent='コピーする';}
  else{$('bkh').textContent='書き出した文字列を貼り付けて「読み込む」を押してください。';$('bkt').value='';$('bkt').readOnly=false;$('bkok').textContent='読み込む';}};
 $('exp').onclick=()=>open('exp');$('imp').onclick=()=>open('imp');$('bkx').onclick=()=>{$('bk').hidden=true};
 $('rst').onclick=()=>{if(confirm('学習記録をすべて消します。よろしいですか？')){P={};setLS(KEY,P);home()}};
 $('bkok').onclick=async()=>{
  if(mode==='exp'){try{await navigator.clipboard.writeText($('bkt').value);$('bkm').textContent='コピーしました'}catch(e){$('bkt').select();$('bkm').textContent='選択しました。コピーしてください'}return}
  let o;try{o=b64d($('bkt').value);if(o.app!=='bio-drill'||!o.p)throw 0}catch(e){$('bkm').textContent='読み込めません。文字列を確認してください。';return}
  let n=0;for(const id of Object.keys(o.p)){const a=P[id],b=o.p[id];if(!a||(b.s||0)>(a.s||0)){P[id]=b;n++}}setLS(KEY,P);$('bkm').textContent=n?`${n}問分の記録を読み込みました`:'新しく追加する記録はありませんでした';
  setTimeout(home,900)};
}
home();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
