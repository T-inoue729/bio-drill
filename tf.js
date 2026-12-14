/* ===== 正誤・組み合わせ（共通テスト形式）。暗記表（F）から、毎回ちがう組み合わせで自動生成する ===== */
const BLK=new Set(['kiso|特徴・構造','kiso|意味（代謝）','kiso|働き','kiso|免疫での働き','kiso|血管の特徴','kiso|腎臓の構造のはたらき','kiso|バイオームの特徴','kiso|遷移の段階の特徴','bio|輸送の特徴','bio|意味（タンパク質）','bio|役割（物質）','bio|説明（代謝）','bio|用語の意味','bio|説明（DNA複製）','bio|減数分裂の特徴','bio|役割（発生の遺伝子・因子）','bio|分化してできるもの','bio|意味（遺伝の用語）','bio|眼の構造のはたらき','bio|光受容体の作用','bio|説明（進化の概念）','bio|例（進化・器官）','bio|特徴（ドメイン）','bio|おもな働き']); /* 内容が重なり、正誤が一つに決まらない表は除く */
(()=>{const gs={};F.forEach(r=>{const k=r[0]+'|'+r[1]+'|'+r[3];(gs[k]=gs[k]||[]).push(r)});
 const L=['a','b','c','d'],st=(n,v)=>`${n} ： ${v}`;let n=0;
 Object.values(gs).forEach(rs=>{const seen=new Set();const rows=rs.filter(r=>!seen.has(r[4])&&seen.add(r[4]));
  if(rows.length<4)return;const s=rows[0][0],u=rows[0][1],at=rows[0][3];n++;if(BLK.has(s+'|'+at))return;
  /* A：a〜dのうち、正しいものの組み合わせ（正2・誤2） */
  G('tfA'+n,s,u,`${at}（正誤の組み合わせ）`,()=>{const r=shuf(rows).slice(0,4);
   const it=shuf([[1,st(r[0][2],r[0][4])],[1,st(r[1][2],r[1][4])],[0,st(r[2][2],r[3][4])],[0,st(r[3][2],r[2][4])]]);
   const ans=it.map((x,i)=>x[0]?L[i]:'').filter(Boolean).join('・'),all=[];for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)all.push(L[i]+'・'+L[j]);
   return{p:`次のa〜dは、「${at}」について、語とその内容を組み合わせたものである。正しいものの組み合わせはどれか。<br>${it.map((x,i)=>L[i]+'　'+x[1]).join('<br>')}`,...optsOf(ans,all),why:`判定：${it.map((x,i)=>L[i]+(x[0]?'○':'×')).join('　')}。正しい組み合わせは次のとおり。<br>${r.map(x=>st(x[2],x[4])).join('<br>')}`}},'tf');
  /* B：誤っているものを1つ選ぶ（5行以上の表のみ） */
  if(rows.length>=5)G('tfB'+n,s,u,`${at}（誤りを選ぶ）`,()=>{const r=shuf(rows).slice(0,5);
   const bad=st(r[3][2],r[4][4]);
   return{p:`次の語とその内容（「${at}」）の組み合わせのうち、誤っているものはどれか。`,a:bad,d:[0,1,2].map(i=>st(r[i][2],r[i][4])),why:`誤り：「${bad}」。正しくは「${st(r[3][2],r[3][4])}」。`}},'tf');
  /* C：ア・イの内容にあてはまる語の組み合わせ */
  G('tfC'+n,s,u,`${at}（空欄の組み合わせ）`,()=>{const r=shuf(rows).slice(0,3);const f=(a,b)=>`ア：${a}，イ：${b}`;
   return{p:`次のア・イは、「${at}」について述べたものである。ア・イにあてはまる語の組み合わせとして、正しいものはどれか。<br>ア　${r[0][4]}<br>イ　${r[1][4]}`,a:f(r[0][2],r[1][2]),d:[f(r[1][2],r[0][2]),f(r[0][2],r[2][2]),f(r[2][2],r[1][2])],why:`${st(r[0][2],r[0][4])}<br>${st(r[1][2],r[1][4])}`}},'tf');
 });})();
