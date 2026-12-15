/* ===== 計算・グラフ問題ジェネレーター（数値は毎回ランダム）===== */
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const f3=x=>String(Number(x.toPrecision(3)));
function mkNum(ans,wr,u=''){const s=x=>f3(x)+u,A=s(ans),seen=new Set([A]),d=[];const add=x=>{if(!isFinite(x)||x<=0)return;const t=s(x);if(!seen.has(t)){seen.add(t);d.push(t)}};wr.forEach(add);[2,.5,10,.1,3,1.5].forEach(k=>{if(d.length<3)add(ans*k)});return{a:A,d:d.slice(0,3)}}
const CALC=[],DQ=[];
const G=(id,subj,unit,name,fn,drill)=>CALC.push({id,subj,unit,name,fn,drill});
G('b1','kiso','細胞と遺伝子','DNAの塩基の割合',()=>{const x=pick([10,15,20,22,28,30,35]);const a=50-x;
 return{p:`二本鎖DNAで、アデニン（A）が全塩基の ${x}％ を占めた。グアニン（G）は何％か。`,...mkNum(a,[x,100-x,100-2*x],'％'),why:`A＝T なので A＋T＝${2*x}％。残り ${100-2*x}％ が G＋C で、G＝C なので G＝<b>${a}％</b>。`}});
G('b2','kiso','多様性と生態系','標識再捕法',()=>{const M=pick([40,50,80,100]),m=pick([5,8,10,20]),k=rnd(3,8),n=m*k,N=M*k;
 return{p:`ある池でフナを ${M} 匹捕獲して標識をつけて放した。数日後に ${n} 匹を捕獲したところ、標識個体は ${m} 匹だった。池のフナの個体数は約何匹か。（個体数は変化しないとする）`,...mkNum(N,[M+n-m,M*n,M*m/n],' 匹'),why:`全個体数 N：${M} ＝ ${m}：${n}… すなわち N＝${M}×${n}÷${m}＝<b>${N} 匹</b>。`}});
G('b3','bio','遺伝情報の発現','PCRによる増幅',()=>{const c=rnd(0,0)+pick([1,2,5,10]),n=rnd(4,10);
 return{p:`二本鎖DNA ${c} 分子を鋳型にPCRを ${n} サイクル行った。理論上、二本鎖DNAは何分子になるか。`,...mkNum(c*2**n,[c*n*2,c*2**(n-1),c*(2**n-1)],' 分子'),why:`1サイクルごとに2倍になるので ${c}×2<sup>${n}</sup>＝<b>${c*2**n} 分子</b>。`}});
G('b4','bio','代謝','見かけと真の光合成速度',()=>{const a=rnd(4,12)*2,r=rnd(1,5)*2;
 return{p:`ある植物の見かけの光合成速度（CO₂吸収速度）が ${a}、呼吸速度が ${r}（単位はいずれも mg/時）のとき、真の光合成速度はいくらか。`,...mkNum(a+r,[a-r,a,r],' mg/時'),why:`真の光合成速度＝見かけの光合成速度＋呼吸速度＝${a}＋${r}＝<b>${a+r}</b>。`}});
G('b5','bio','生態と進化','ハーディ・ワインベルクの法則',()=>{const q=pick([.1,.2,.3,.4,.5,.6]),p=+(1-q).toFixed(1),aa=+(q*q).toFixed(2),het=+(2*p*q).toFixed(2);
 return{p:`ある集団で、劣性ホモ接合体（aa）の頻度が ${aa} だった。ハーディ・ワインベルクの法則が成り立つとき、ヘテロ接合体（Aa）の頻度はいくらか。`,...mkNum(het,[q,p*p,aa],''),why:`aa＝q²＝${aa} より q＝${q}、p＝${p}。Aa＝2pq＝2×${p}×${q}＝<b>${het}</b>。`}});
G('g1','bio','代謝','光−光合成曲線（グラフ）',()=>{const r=rnd(1,4)*2,p=rnd(3,8)*2,W=300,H=190,L=44,B=28,T=14;const xs=x=>L+x*(W-L-10)/10,ys=y=>H-B-(y+r)*(H-B-T)/(p+r+4);
 const pts=[[0,-r],[6,p],[10,p]].map(([x,y])=>xs(x)+' '+ys(y)).join(' L');
 const svg=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="光の強さと二酸化炭素吸収速度のグラフ" style="display:block;margin:6px 0;width:100%;max-width:340px;color:var(--ink)"><g stroke="currentColor" fill="none"><path d="M${L} ${T}V${H-B}M${L} ${ys(0)}H${W-10}" stroke-width="1.5"/><path d="M${xs(0)} ${ys(-r)}L${xs(6)} ${ys(p)}L${xs(10)} ${ys(p)}" stroke="#1b6f7a" stroke-width="3"/><path d="M${L} ${ys(p)}H${xs(6)}" stroke-dasharray="4 3"/></g><g fill="currentColor" font-size="11" text-anchor="end"><text x="${L-4}" y="${ys(p)+4}">${p}</text><text x="${L-4}" y="${ys(0)+4}">0</text><text x="${L-4}" y="${ys(-r)+4}">−${r}</text></g><text x="${(L+W)/2}" y="${H-6}" font-size="11" text-anchor="middle" fill="currentColor">光の強さ →</text><text transform="translate(12 ${(T+H-B)/2}) rotate(-90)" font-size="11" text-anchor="middle" fill="currentColor">CO₂吸収速度</text></svg>`;
 return{p:`次のグラフは、ある植物の光の強さとCO₂吸収速度（mg/時）の関係を表す。光飽和点以上での、真の光合成速度はいくらか。<br>${svg}`,...mkNum(p+r,[p,r,p-r],' mg/時'),why:`光の強さが0のとき −${r} なので呼吸速度は ${r}。光飽和点以上の見かけの光合成速度は ${p}。真の光合成速度＝${p}＋${r}＝<b>${p+r}</b>。`}},'graph');
G('b6','kiso','細胞と遺伝子','分裂期の長さ（細胞周期）',()=>{const T=pick([16,20,24,30]),t=pick([100,200,400]),n=pick([4,5,8,10,12,20]),a=T*n/t;
 return{p:`細胞周期が ${T} 時間の細胞を顕微鏡で観察すると、${t} 個の細胞のうち ${n} 個が分裂期だった。分裂期の長さは約何時間か。（細胞は同じ割合で分裂しているとする）`,...mkNum(a,[T*n/(t-n),n,T/n],' 時間'),why:`分裂期の細胞の割合＝周期に占める分裂期の割合。${T}×${n}÷${t}＝<b>${f3(a)} 時間</b>。`}});
G('b7','kiso','細胞と遺伝子','ミクロメーターによる大きさの測定',()=>{const n=pick([10,20,25]),m=pick([6,8,12,15,16]),x=pick([4,5,8,10,12]),a=x*10*m/n;
 return{p:`対物ミクロメーター（1目盛 10 μm）と接眼ミクロメーターを重ねると、接眼ミクロメーター ${n} 目盛が、対物ミクロメーター ${m} 目盛と一致した。接眼ミクロメーターで ${x} 目盛だった細胞の長さは何 μm か。`,...mkNum(a,[x*10*n/m,x*m/n,x*10],' μm'),why:`対物 ${m} 目盛＝${m*10} μm が接眼 ${n} 目盛。接眼 1 目盛＝${f3(m*10/n)} μm なので ${x}×${f3(m*10/n)}＝<b>${f3(a)} μm</b>。`}});
G('b8','kiso','多様性と生態系','エネルギー効率',()=>{const E=pick([1000,2000,5000,8000]),e=pick([5,10,12,15,20]),E2=E*e/100;
 return{p:`ある生態系で、生産者がもつエネルギー量が ${E}、一次消費者がもつエネルギー量が ${E2} だった。生産者から一次消費者へのエネルギー効率は何％か。`,...mkNum(e,[E2,100-e,e*2],'％'),why:`エネルギー効率＝${E2}÷${E}×100＝<b>${e}％</b>。`}});
G('b9','kiso','体内環境の維持','心臓の拍出量',()=>{const x=pick([60,70,80]),y=pick([60,70,75,80]),a=x*y/1000;
 return{p:`ヒトの心臓が、1回の拍動で ${x} mL の血液を送り出し、心拍数が毎分 ${y} 回のとき、1分間に送り出される血液は何 L か。`,...mkNum(a,[x*y,x/y,x*y/100],' L'),why:`${x} mL×${y}回＝${x*y} mL ＝ <b>${f3(a)} L</b>。`}});
