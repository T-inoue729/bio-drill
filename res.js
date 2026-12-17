/* ===== 資料の読み取り（家系図・系統樹・食物網・DNA配列）。tf.js のあとに読み込む ===== */
const SVGO=(w,h,a,inner)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${a}" style="display:block;margin:6px 0;width:100%;max-width:${w+40}px;color:var(--ink)">${inner}</svg>`;
const GR=(id,subj,unit,name,fn)=>G(id,subj,unit,name,fn,'res');
/* ---------- 家系図 ---------- */
function ped(nodes,marr,kids,W,H){const N={};nodes.forEach(n=>N[n.id]=n);let o='<g stroke="currentColor" stroke-width="1.6" fill="none">';
 marr.forEach(([a,b])=>{o+=`<path d="M${N[a].x+13} ${N[a].y}H${N[b].x-13}"/>`});
 kids.forEach(([a,b,cs])=>{const mx=(N[a].x+N[b].x)/2,y0=N[a].y,yb=y0+36,xs=cs.map(c=>N[c].x),x0=Math.min(mx,...xs),x1=Math.max(mx,...xs);o+=`<path d="M${mx} ${y0}V${yb}M${x0} ${yb}H${x1}${cs.map(c=>`M${N[c].x} ${yb}V${N[c].y-13}`).join('')}"/>`});
 nodes.forEach(n=>{const f=n.a?'currentColor':'none';o+=n.s==='m'?`<rect x="${n.x-13}" y="${n.y-13}" width="26" height="26" fill="${f}"/>`:`<circle cx="${n.x}" cy="${n.y}" r="13" fill="${f}"/>`});
 o+='</g><g fill="currentColor" font-size="11" text-anchor="middle">'+nodes.map(n=>`<text x="${n.x}" y="${n.y+28}">${n.l}</text>`).join('')+'</g>';
 return SVGO(W,H,'家系図',o)}
function fam2(par,kids){const W=300,H=150,n=kids.length,nodes=[{id:'f',x:W/2-40,y:28,s:'m',a:par[0],l:'Ⅰ-1'},{id:'m',x:W/2+40,y:28,s:'f',a:par[1],l:'Ⅰ-2'}];
 kids.forEach((k,i)=>nodes.push({id:'c'+i,x:W/2+(i-(n-1)/2)*64,y:112,s:k.s,a:k.a,l:'Ⅱ-'+(i+1)}));
 return ped(nodes,[['f','m']],[['f','m',kids.map((_,i)=>'c'+i)]],W,H)}
function fam3(a2,s2,s3,a1=0,a3=1){const W=270,H=214;
 return ped([{id:'a',x:100,y:26,s:'m',a:a1,l:'Ⅰ-1'},{id:'b',x:160,y:26,s:'f',a:0,l:'Ⅰ-2'},{id:'c',x:60,y:104,s:s2,a:a2,l:'Ⅱ-1'},{id:'d',x:150,y:104,s:'f',a:0,l:'Ⅱ-2'},{id:'e',x:210,y:104,s:'m',a:0,l:'Ⅱ-3'},{id:'g',x:180,y:182,s:s3,a:a3,l:'Ⅲ-1'}],[['a','b'],['d','e']],[['a','b',['c','d']],['d','e',['g']]],W,H)}
const rsx=()=>pick(['m','f']);
GR('ds1','bio','生殖と発生','家系図から遺伝のしかたを判断する',()=>{const ad=Math.random()<.5;let kids;
 if(!ad){const nn=rnd(1,2);kids=shuf([...Array.from({length:nn},()=>({s:rsx(),a:0})),{s:'f',a:1}])}
 else kids=shuf([{s:'f',a:0},{s:rsx(),a:1},...(Math.random()<.5?[{s:rsx(),a:1}]:[])]);
 const i=kids.findIndex(k=>ad?!k.a:k.a)+1,M=['常染色体劣性（潜性）遺伝','常染色体優性（顕性）遺伝','X染色体連鎖劣性（潜性）遺伝','X染色体連鎖優性（顕性）遺伝'];
 return{p:`次の家系図は、ある遺伝病（黒塗りが患者）を表す。この遺伝病の遺伝のしかたとして、最も適切なものはどれか。<br>${fam2(ad?[1,1]:[0,0],kids)}`,...optsOf(M[ad?1:0],M),why:ad?`両親は患者なのに、正常な娘（Ⅱ-${i}）が生まれている。劣性なら、両親は劣性ホモ接合体なので、子はすべて患者になる。X染色体連鎖優性なら、患者の父の娘はすべて患者になるので、正常な娘がいることと合わない。よって<b>常染色体優性</b>。`:`両親は正常なのに、娘（Ⅱ-${i}）が患者。優性なら、正常な親から患者は生まれない。X染色体連鎖劣性なら、患者の娘の父は必ず患者になるが、父は正常。よって<b>常染色体劣性</b>。`}});
GR('ds2','bio','生殖と発生','家系図と確率',()=>{const nn=rnd(1,2),kids=shuf([...Array.from({length:nn},()=>({s:rsx(),a:0})),{s:rsx(),a:1}]);
 const ns=kids.map((k,i)=>[k,i+1]).filter(x=>!x[0].a).map(x=>x[1]),k=pick(ns),t=pick(['a','b','c','d']);
 const intro=`次の家系図は、常染色体劣性（潜性）遺伝病（黒塗りが患者）を表す。<br>${fam2([0,0],kids)}`;const all=['1/2','1/3','1/4','1/6','1/8','2/3','1/12'];
 const Q={a:[`両親（Ⅰ-1、Ⅰ-2）に、次に生まれる子が患者である確率はいくらか。`,'1/4','両親はともにAa（保因者）。Aa×Aaの子が aa になる確率は 1/4。'],
  b:[`Ⅱ-${k} が保因者（Aa）である確率はいくらか。`,'2/3','両親はAa×Aa。子は AA：Aa：aa＝1：2：1。Ⅱ-'+k+'は正常なので、AAか Aa で、Aaである確率は 2/3。'],
  c:[`Ⅱ-${k} が、保因者（Aa）の人と結婚した。生まれる子が患者である確率はいくらか。`,'1/6','Ⅱ-'+k+'がAaである確率は 2/3。Aa×Aaの子が患者になる確率は 1/4。2/3×1/4＝1/6。'],
  d:[`Ⅱ-${k} が、この病気の患者と結婚した。生まれる子が患者である確率はいくらか。`,'1/3','Ⅱ-'+k+'がAaである確率は 2/3。Aa×aaの子が患者になる確率は 1/2。2/3×1/2＝1/3。']}[t];
 return{p:`${intro}${Q[0]}`,...optsOf(Q[1],all),why:Q[2]}});
GR('ds3','bio','生殖と発生','家系図と保因者',()=>{const v=pick([1,2,3]);let svg,n,w;
 if(v===1){svg=fam2([0,0],shuf([{s:rsx(),a:0},{s:rsx(),a:1}]));n=2;w='患者の両親（Ⅰ-1、Ⅰ-2）は、正常なので、確実に保因者（Aa）。ほかの正常な子は、AAの可能性もあり、確実とはいえない。'}
 else if(v===2){svg=fam3(1,rsx(),rsx());n=4;w='Ⅱ-1が患者なので、その両親Ⅰ-1、Ⅰ-2は保因者。Ⅲ-1が患者なので、その両親Ⅱ-2、Ⅱ-3も保因者。合計4人。'}
 else{svg=fam3(0,rsx(),rsx());n=2;w='Ⅲ-1が患者なので、その両親Ⅱ-2、Ⅱ-3は保因者。Ⅰ-1、Ⅰ-2は、患者の子がいないので、確実とはいえない。合計2人。'}
 return{p:`次の家系図は、常染色体劣性（潜性）遺伝病（黒塗りが患者）を表す。図の中で、保因者（ヘテロ接合体）であることが確実な人は何人か。（外から結婚してきた人も、図の中の個体に数える）<br>${svg}`,...optsOf(n+'人',['1人','2人','3人','4人','5人','6人']),why:w}});
/* ---------- 系統樹と分子時計 ---------- */
function tree(T,opt={}){const lv=[];(function c(n){if(typeof n==='string')lv.push(n);else{c(n[1]);c(n[2])}})(T);
 const W=opt.W||300,H=(opt.p||30)+lv.length*(opt.S||34),L=opt.L||34,R=opt.R||210,Tm=T[0],X=t=>L+(Tm-t)/Tm*(R-L);let li=0,o='<g stroke="currentColor" stroke-width="2.2" fill="none">',tx='',cs='';
 function lay(n){if(typeof n==='string'){const y=(opt.t||24)+li*(opt.S||34);li++;tx+=`<text x="${R+8}" y="${y+4}" font-size="${opt.fs||13}" fill="currentColor">${n}</text>`;return{y,t:0}}
  const a=lay(n[1]),b=lay(n[2]),x=X(n[0]),y=(a.y+b.y)/2;o+=`<path d="M${x} ${a.y}V${b.y}M${x} ${a.y}H${X(a.t)}M${x} ${b.y}H${X(b.t)}"/>`;
  if(n[3])cs+=`<circle cx="${x}" cy="${y}" r="11" fill="#fff" stroke="#1b6f7a" stroke-width="1.8"/><text x="${x}" y="${y+4}" font-size="12" font-weight="700" fill="#1b6f7a" text-anchor="middle">${n[3]}</text>`;return{y,t:n[0]}}
 const r=lay(T);o+=`<path d="M${X(T[0])-14} ${r.y}H${X(T[0])}"/></g>`;return SVGO(W,H,'系統樹',o+cs+tx)}
function phy(){const lb=shuf(['ア','イ','ウ']),bal=Math.random()<.5;let T;
 if(bal){const t1=pick([20,40]),t2=t1+pick([20,40]),Tr=t2+pick([20,40]);T=[Tr,[t1,'種A','種B',lb[0]],[t2,'種C','種D',lb[1]],lb[2]]}
 else{const t1=20,t3=pick([40,60]),Tr=t3+pick([20,40]);T=[Tr,[t3,[t1,'種A','種B',lb[0]],'種C',lb[1]],'種D',lb[2]]}
 const nodes=[];(function c(n){if(typeof n!=='string'){nodes.push({l:n[3],t:n[0]});c(n[1]);c(n[2])}})(T);
 const lca=(n,x,y)=>{if(typeof n==='string')return null;const ha=(m,k)=>typeof m==='string'?m===k:ha(m[1],k)||ha(m[2],k);const inA=ha(n[1],x)&&ha(n[1],y),inB=ha(n[2],x)&&ha(n[2],y);return inA?lca(n[1],x,y):inB?lca(n[2],x,y):n[0]};
 const S=['種A','種B','種C','種D'],pr=[];for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)pr.push([S[i],S[j],lca(T,S[i],S[j])]);return{T,nodes,pr}}
GR('ds4','bio','生態と進化','系統樹と分子時計（分岐の年代）',()=>{const {T,nodes,pr}=phy(),kn=pick(nodes),tg=pick(nodes.filter(x=>x!==kn));
 return{p:`ある遺伝子がコードするタンパク質について、4種のアミノ酸配列を比べた。違いの数は、2種が分かれてからの時間に比例して増える。下の表は、各2種間の違いの数、図は系統樹である。分岐点${kn.l}は、約 ${kn.t} 百万年前だった。分岐点${tg.l}は、約何百万年前か。<br>${tree(T)}${tbl([['種の組み合わせ','アミノ酸の違いの数'],...pr.map(p=>[p[0]+'と'+p[1],p[2]/4])])}`,...mkNum(tg.t,[kn.t,tg.t+20,tg.t-20],' 百万年前'),why:`違いの数は、分岐してからの時間に比例する。分岐点${kn.l}に当たる種の組み合わせの違いは ${kn.t/4}、分岐点${tg.l}に当たる組み合わせの違いは ${tg.t/4}。${kn.t}×${tg.t/4}÷${kn.t/4}＝<b>${tg.t} 百万年前</b>。`}});
GR('ds5','bio','生態と進化','アミノ酸の違いの数から近縁な種を選ぶ',()=>{const {pr}=phy(),m=Math.min(...pr.map(p=>p[2])),a=pr.find(p=>p[2]===m),all=pr.map(p=>p[0]+'と'+p[1]);
 return{p:`4種の、あるタンパク質のアミノ酸配列を比べ、2種間の違いの数を表にした。最も近縁と考えられる2種はどれか。<br>${tbl([['種の組み合わせ','アミノ酸の違いの数'],...pr.map(p=>[p[0]+'と'+p[1],p[2]/4])])}`,...optsOf(a[0]+'と'+a[1],all),why:`違いの数が最も少ない（${m/4}）のは、${a[0]}と${a[1]}。分岐してからの時間が短く、近縁と考えられる。`}});
/* ---------- 食物網 ---------- */
const FWT=[{P:['ススキ','クローバー','ヨモギ'],H:['バッタ','ウサギ','ネズミ','チョウの幼虫'],C:['カエル','ヘビ','モズ'],T:'タカ'},{P:['植物プランクトン','水草','藻類'],H:['ミジンコ','貝','オタマジャクシ','ユスリカの幼虫'],C:['メダカ','ヤゴ','タナゴ'],T:'サギ'},{P:['ブナ','ササ','ススキ'],H:['リス','シカ','ケムシ','ノウサギ'],C:['フクロウ','ヘビ','モズ'],T:'ワシ'}];
function fw(){const t=pick(FWT),P=shuf(t.P).slice(0,rnd(2,3)),H=shuf(t.H).slice(0,rnd(3,4)),C=shuf(t.C).slice(0,rnd(2,3)),T=t.T,E=[];
 H.forEach(h=>shuf(P).slice(0,rnd(1,2)).forEach(p=>E.push([p,h])));P.forEach(p=>{if(!E.some(e=>e[0]===p))E.push([p,pick(H)])});
 C.forEach(c=>shuf(H).slice(0,rnd(1,2)).forEach(h=>E.push([h,c])));H.forEach(h=>{if(!E.some(e=>e[0]===h))E.push([h,pick(C)])});
 C.forEach(c=>E.push([c,T]));
 const seen=new Set(),Ed=E.filter(e=>{const k=e.join('>');return seen.has(k)?false:seen.add(k)});return{P,H,C,T,E:Ed}}
function fwSvg(f){const W=390,H=230,Y=[22,84,146,208],pos={},P=f.P.slice(),Hh=f.H.slice(),C=f.C.slice();
 const mn=(n,arr,isPrey)=>{const k=f.E.filter(e=>isPrey?(e[1]===n&&arr.includes(e[0])):(e[0]===n&&arr.includes(e[1]))).map(e=>arr.indexOf(isPrey?e[0]:e[1]));return k.length?k.reduce((a,b)=>a+b,0)/k.length:0};
 for(let r=0;r<4;r++){Hh.sort((a,b)=>mn(a,P,1)-mn(b,P,1));C.sort((a,b)=>mn(a,Hh,1)-mn(b,Hh,1));P.sort((a,b)=>mn(a,Hh,0)-mn(b,Hh,0));Hh.sort((a,b)=>(mn(a,P,1)+mn(a,C,0))-(mn(b,P,1)+mn(b,C,0)))}
 [[f.T],C,Hh,P].forEach((a,i)=>a.forEach((n,j)=>{pos[n]={x:W*(j+.5)/a.length,y:Y[i]}}));
 let o='<defs><marker id="ar" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" fill="currentColor"/></marker></defs><g stroke="currentColor" stroke-width="1.3" fill="none" marker-end="url(#ar)">';
 f.E.forEach(([a,b])=>{const p=pos[a],q=pos[b],dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy),s=14/d*1,x1=p.x+dx*(14/d),y1=p.y+dy*(14/d),x2=q.x-dx*(17/d),y2=q.y-dy*(17/d);o+=`<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}" marker-end="url(#ar)"/>`});
 o+='</g>';Object.entries(pos).forEach(([n,p])=>{const w=Math.max(54,n.length*12+16);o+=`<rect x="${p.x-w/2}" y="${p.y-12}" width="${w}" height="24" rx="12" fill="#e8f0f1" stroke="#1b6f7a"/><text x="${p.x}" y="${p.y+4}" font-size="11.5" text-anchor="middle" fill="#10262a">${n}</text>`});
 return SVGO(W,H,'食物網',o)}
const FWN='矢印は、食べられる生物から、食べる生物に向かう。';
GR('ds6','kiso','多様性と生態系','食物網の一次消費者',()=>{const f=fw();
 return{p:`次の図は、ある生態系の食物網である。${FWN}生産者を直接食べる生物（一次消費者）は何種か。<br>${fwSvg(f)}`,...optsOf(f.H.length+'種',['1種','2種','3種','4種','5種','6種']),why:`生産者（${f.P.join('、')}）を直接食べている生物は、${f.H.join('、')}の ${f.H.length} 種。`}});
GR('ds7','kiso','多様性と生態系','食物網の食物連鎖の数',()=>{const f=fw(),pre=n=>f.E.filter(e=>e[1]===n).map(e=>e[0]),memo={};const g=n=>f.P.includes(n)?1:(memo[n]??(memo[n]=pre(n).reduce((s,x)=>s+g(x),0)));const a=g(f.T);
 const line=n=>`${n}＝${pre(n).map(x=>`${x}（${g(x)}）`).join('＋')}＝${g(n)}`;
 return{p:`次の図は、ある生態系の食物網である。${FWN}生産者から${f.T}までの食物連鎖は、全部で何通りあるか。<br>${fwSvg(f)}`,...optsOf(a+'通り',[a-2,a-1,a+1,a+2,a+3].filter(x=>x>0).map(x=>x+'通り')),why:`各生物に、生産者からたどり着く連鎖の数を、食べられる側から順に足していく。生産者は 1 通り。<br>${[...f.H,...f.C,f.T].map(line).join('<br>')}<br>よって、<b>${a} 通り</b>。`}});
GR('ds8','kiso','多様性と生態系','食物網と個体数の変化',()=>{const f=fw(),c=pick(f.C),prey=f.E.filter(e=>e[1]===c).map(e=>e[0]),a=pick(prey),oth=[...f.P,...f.H,...f.C,f.T].filter(x=>x!==c&&!prey.includes(x));
 return{p:`次の図は、ある生態系の食物網である。${FWN}${c}の個体数が、急に増加した。その直接の影響として、個体数が減少すると予想される生物はどれか。<br>${fwSvg(f)}`,a,d:shuf(oth).slice(0,3),why:`${c}は、${prey.join('、')}を食べている。${c}が増えると、これらの生物が食べられる量が増え、個体数が減少する。（ほかの生物には、間接的な影響はあっても、直接の影響はない。）`}});
/* ---------- DNA塩基配列の比較 ---------- */
GR('ds9','bio','生態と進化','塩基配列の比較と近縁度',()=>{let seqs,pr;
 for(let k=0;k<50;k++){const B='ACGT',R=Array.from({length:14},()=>pick(B.split('')));const mut=n=>{const r=[...R],ps=shuf([...Array(14).keys()]).slice(0,n);ps.forEach(i=>r[i]=pick(B.split('').filter(c=>c!==R[i])));return r.join('')};
  seqs=shuf([mut(1),mut(1),mut(4),mut(5)]);const nm=['種A','種B','種C','種D'];pr=[];for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){let d=0;for(let x=0;x<14;x++)if(seqs[i][x]!==seqs[j][x])d++;pr.push([nm[i],nm[j],d])}
  const m=Math.min(...pr.map(p=>p[2]));if(pr.filter(p=>p[2]===m).length===1)break}
 const m=Math.min(...pr.map(p=>p[2])),a=pr.find(p=>p[2]===m),nm=['種A','種B','種C','種D'];
 return{p:`4種の生物の、ある遺伝子の塩基配列（一部、14塩基）を比べた。最も近縁と考えられる2種はどれか。<br><div style="font-family:ui-monospace,Menlo,monospace;font-size:15px;letter-spacing:.12em;margin:8px 0;line-height:1.9">${nm.map((n,i)=>n+'　'+seqs[i]).join('<br>')}</div>`,...optsOf(a[0]+'と'+a[1],pr.map(p=>p[0]+'と'+p[1])),why:`塩基配列の違う場所の数を数える。${pr.map(p=>p[0]+'と'+p[1]+'：'+p[2]).join('、')}。違いが最も少ない <b>${a[0]}と${a[1]}（${m}か所）</b>が、近縁。`}});
