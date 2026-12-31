/* Lecture des tickets, entièrement dans le navigateur : aucune image ne part ailleurs. */
window.Lecture=(()=>{
/* lit le texte d'un ticket et propose des lignes : utilisé dans le site */
const tkP=(txt,an)=>{
const L=String(txt||'').split('\n').map(l=>l.replace(/[|_]+/g,' ').replace(/[.…:·\-~=]{2,}/g,' ').replace(/\s+/g,' ').trim()).filter(Boolean),T=L.join('\n'),
nb=s=>{const tv=/T\.?V\.?A/i.test(s),o=[],R=/(?<!\d)(?<!\d[.,])(\d{1,3}(?:[ '’]\d{3})+|\d{1,5})\s?[.,]\s?(\d{2})(?![\d]|\s?%|[.,\/]\d)/g;let m;while(m=R.exec(s))o.push(+(m[1].replace(/\D/g,'')+'.'+m[2]));return tv&&o.length>1?o.filter((x,i)=>i||![20,10,5.5,2.1,8.1,2.6,3.8,7.7].includes(x)):o},
dts=s=>[...s.matchAll(/(?<!\d)(\d{1,2})\s?[.\/-]\s?(\d{1,2})\s?[.\/-]\s?(20\d\d|\d\d)(?!\d)/g)].map(m=>[m[3].length===2?'20'+m[3]:m[3],m[2].padStart(2,'0'),m[1].padStart(2,'0')]).filter(([y,m,d])=>+m>=1&&+m<=12&&+d>=1&&+d<=31&&+y>=an-1&&+y<=an+1).map(x=>x.join('-')),
r2=x=>Math.round(x*100)/100,has=r=>r.test(T),low=T.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),h=r=>r.test(low);
const chf=/\bCHF\b|\bCHE-|\bSFr/i.test(T)&&!/\bEUR\b|€|euros?\b/i.test(T),cur=chf?'CHF':'EUR';
/* chaque « HT / TVA / TTC » est un ticket ; sinon un seul ticket */
const isHT=l=>/(^|[^A-Z])H\.?\s?T\.?(?![A-Z])/i.test(l)&&!/TTC|T\.T\.C/i.test(l)&&nb(l).length>0,isTV=l=>/\bT\.?V\.?A\b|\d\d?[.,]?0*\s?%/i.test(l)&&nb(l).length>0,isTT=l=>/T\.?\s?[T1]\.?\s?C\b|[1TI]TC\b/i.test(l),isPa=l=>/paiement|montant|total|a payer|à payer|carte|net/i.test(l)&&!/sous.?total|total\s*(ht|tva)/i.test(l);
const G=[];let g=null;
L.forEach((l,i)=>{const n=nb(l);if(isHT(l)){g={i,ht:n.at(-1)};G.push(g)}else if(g&&isTV(l)&&g.tva==null&&i-g.i<4)g.tva=n.at(-1);else if(g&&n.length&&(isTT(l)||isPa(l))&&i-g.i<18)(g.c??=[]).push(n.at(-1))});
const T1=[];G.forEach(q=>{const c=q.c||[],s=q.tva!=null?r2(q.ht+q.tva):null;let t=null,sur=0;
if(s!=null&&c.includes(s)){t=s;sur=1}else{const b=c.find(x=>x>q.ht&&x<=q.ht*1.27);if(b!=null){t=b;q.tva=r2(b-q.ht);sur=c.filter(x=>x===b).length>1?1:0}else if(s!=null&&q.tva<=q.ht*.27)t=s}
if(t!=null&&!T1.some(z=>z.ttc===t&&z.tva===q.tva))T1.push({ttc:t,tva:q.tva,sur,i:q.i})});
let O=T1;
/* un ticket dont la ligne HT est illisible : on le retrouve par son TTC ou son paiement */
if(O.length)L.forEach((l,i)=>{if(!isTT(l)&&!/paiement/i.test(l))return;const t=nb(l).at(-1);if(!t||O.some(z=>Math.abs(z.ttc-t)<.005||Math.abs(z.ttc-z.tva-t)<.005))return;const near=L.slice(Math.max(0,i-3),i).filter(x=>!isTT(x)).flatMap(nb),v=near.find(x=>near.some(y=>y!==x&&Math.abs(x+y-t)<.011&&x<y)),v0=near.find(x=>x<t&&Math.abs((t-x)*.2-x)<.02);if(!O.some(z=>z.i>i-12&&z.i<i&&z.sur))O.push({ttc:t,tva:v??v0??0,sur:v!=null?1:0,i})});
O.sort((a,b)=>a.i-b.i);
if(!O.length){const pick=r=>{const c=L.filter(l=>r.test(l)&&!/sous.?total|total\s*(ht|tva)|rendu|especes re/i.test(l)).flatMap(nb);return c.length?Math.max(...c):0},t=pick(/T\.?T\.?C/i)||pick(/total|à payer|a payer|zu zahlen/i)||pick(/montant|paiement|amende/i)||pick(/CHF|EUR|€|euros?/i)||Math.max(0,...L.flatMap(nb));if(t){const tv=[...new Set(L.filter(l=>isTV(l)&&/%/.test(l)).map(l=>nb(l).filter(x=>x<t*.17).at(-1)||0))],z=r2(tv.reduce((a,x)=>a+x,0));O=[{ttc:t,tva:!chf&&z<t*.17?z:0,sur:0,i:0}]}}
const lieu=r=>{const m=L.map(l=>l.match(r)).find(Boolean);const x=m?m[1].replace(/[^A-Za-zÀ-ÿ' -]+/g,' ').replace(/\s+/g,' ').trim():'';return x.length>2&&x.length<32?x.toLowerCase().replace(/(^|[ '-])(\p{L})/gu,(a,b,c)=>b+c.toUpperCase()):''},pE=O.length===1?lieu(/entr[ée]e\s*[^A-Za-zÀ-ÿ]*([A-ZÀ-Ý].{2,})/i):'',pS=O.length===1?lieu(/sortie\s*[^A-Za-zÀ-ÿ]*([A-ZÀ-Ý].{2,})/i):'';
const K=h(/peage|autoroute|\baprr\b|\basf\b|vinci|\barea\b|sanef|sapn|atmb|cofiroute|escota|classe.{0,2}tarif|\bsortie\b[^\n]*\n(?:[^\n]*\n){0,3}[^\n]*(entree|classe)|bourg.les.valence/)?['a','Péage']:h(/amende|contravention/)?['a','Amende de stationnement']:h(/parking|stationnement|parkhaus|horodateur/)?['a','Parking']:h(/sbb|cff|sncf|tgv|\bter\b|ouigo|billet de (parcours|train)|db bahn|trenitalia/)?['t','Train']:h(/\btaxi\b|\buber\b|flixbus|blablacar|\bavion\b|boarding|easyjet/)?['t','Transport']:h(/hotel|airbnb|nuitee|booking|chambre|auberge|hostel|camping/)?['h','Hébergement']:h(/restaurant|\bcafe\b|pizz|boulang|repas|couvert|\bmenu\b|brasserie|\bsnack|kebab|\bbar\b|bistro|creperie/)?['r','Repas']:h(/migros|\bcoop\b|denner|\baldi\b|\blidl\b|carrefour|leclerc|intermarche|super u|casino|monoprix|biocoop|\bspar\b/)?['r','Courses']:h(/carburant|gazole|sans plomb|sp95|\bdiesel\b|total ?energies|\bshell\b|\bavia\b/)?['a','Essence']:['a','Achat'];
const nom=(low.match(/migros|coop\b|denner|aldi|lidl|carrefour|leclerc|intermarche|super u|monoprix|biocoop|spar\b/)||[])[0],D=L.flatMap((l,i)=>dts(l).map(d=>({d,i}))),va=T.match(/valable\s*:?\s*(20\d\d)/i);if(!D.length&&va)L.some((l,i)=>{const m=l.match(/(?<!\d)([0-3]?\d)\.([01]\d)(?![\d.])\s+\d\d:\d\d/);if(m&&+m[2]>=1&&+m[2]<=12&&+m[1]>=1&&+m[1]<=31){D.push({d:`${va[1]}-${m[2]}-${m[1].padStart(2,'0')}`,i});return true}});
return O.map((o,j)=>{/* date : la plus proche entre le ticket d'avant et celui d'après */
const lo=j?O[j-1].i:-1,hi=O[j+1]?.i??1e9,c=D.filter(x=>O.length===1||(x.i>lo&&x.i<hi)),q=O.length===1?c[0]:c.sort((a,b)=>Math.abs(a.i-o.i)-Math.abs(b.i-o.i)||a.i-b.i)[0];
return{d:q?.d||'',cat:K[0],lib:K[1]+(K[1]==='Péage'&&pE&&pS?` ${pE} - ${pS}`:'')+(nom&&K[1]==='Courses'?' '+nom[0].toUpperCase()+nom.slice(1):''),cur,ttc:o.ttc,tva:chf||K[0]==='t'?0:o.tva||0,sur:o.sur&&q?1:0}})},
tkN=(txt,an)=>{const p=tkP(txt,an);return p.length*3+p.filter(x=>x.d).length*2+p.filter(x=>x.sur).length*3+(String(txt).match(/[A-Za-zÀ-ÿ]{4,}/g)||[]).length*.03};
/* --- images --- */
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c},
sc=(src,k)=>{const c=cv(src.width*k,src.height*k),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(src,0,0,c.width,c.height);return c},
rot=(src,a)=>{if(!a)return src;const c=a%180?cv(src.height,src.width):cv(src.width,src.height),g=c.getContext('2d',{willReadFrequently:true});g.translate(c.width/2,c.height/2);g.rotate(a*Math.PI/180);g.drawImage(src,-src.width/2,-src.height/2);return c},
/* repère les papiers clairs sur un fond plus sombre */
papiers=src=>{const k=Math.min(1,480/Math.max(src.width,src.height)),c=sc(src,k),W=c.width,H=c.height,d=c.getContext('2d').getImageData(0,0,W,H).data,G=new Uint8Array(W*H),hi=new Array(256).fill(0);
for(let i=0;i<G.length;i++){G[i]=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)|0;hi[G[i]]++}
let sB=0,wB=0,best=0,th=127,S=hi.reduce((a,x,i)=>a+x*i,0);for(let t=0;t<256;t++){wB+=hi[t];if(!wB)continue;const wF=G.length-wB;if(!wF)break;sB+=t*hi[t];const v=wB*wF*(sB/wB-(S-sB)/wF)**2;if(v>best){best=v;th=t}}
/* on lisse d'abord : le texte ne doit pas couper le papier, un tissu clair ne doit pas en faire un */
const I=new Float64Array((W+1)*(H+1));for(let y=0;y<H;y++){let r=0;for(let x=0;x<W;x++){r+=G[y*W+x]>th?1:0;I[(y+1)*(W+1)+x+1]=I[y*(W+1)+x+1]+r}}
const R=3,B=new Uint8Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const a=Math.max(0,x-R),b=Math.min(W,x+R+1),e=Math.max(0,y-R),f=Math.min(H,y+R+1);B[y*W+x]=(I[f*(W+1)+b]-I[e*(W+1)+b]-I[f*(W+1)+a]+I[e*(W+1)+a])/((b-a)*(f-e))>.62?1:0}
const O=[],Q=new Int32Array(W*H);for(let i=0;i<B.length;i++){if(B[i]!==1)continue;let n=0,m=0;Q[m++]=i;B[i]=2;let x0=W,x1=0,y0=H,y1=0;while(n<m){const j=Q[n++],x=j%W,y=(j/W)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(x&&B[j-1]===1){B[j-1]=2;Q[m++]=j-1}if(x<W-1&&B[j+1]===1){B[j+1]=2;Q[m++]=j+1}if(y&&B[j-W]===1){B[j-W]=2;Q[m++]=j-W}if(y<H-1&&B[j+W]===1){B[j+W]=2;Q[m++]=j+W}}
const w=x1-x0+1,h=y1-y0+1;if(m>W*H*.025&&m/(w*h)>.6&&Math.min(w,h)>28)O.push({x:x0,y:y0,w,h,m})}
if(!O.length||O.length>8)return[src];const M=Math.max(...O.map(o=>o.m)),P=O.filter(o=>o.m>M*.12);if(P.length===1&&P[0].w*P[0].h>W*H*.9)return[src];
return P.map(o=>{const p=4,x=Math.max(0,o.x-p)/k,y=Math.max(0,o.y-p)/k,w=Math.min(src.width-x,(o.w+2*p)/k),h=Math.min(src.height-y,(o.h+2*p)/k),q=cv(w,h);q.getContext('2d').drawImage(src,x,y,w,h,0,0,w,h);q.pos=[x,y];return q})},
gris=(c,m)=>{const k=Math.min(3,Math.max(.4,(m==='6'?1300:c.width*c.height>25e5?2400:1900)/Math.max(c.width,c.height))),o=sc(c,k),g=o.getContext('2d'),D=g.getImageData(0,0,o.width,o.height),d=D.data;for(let i=0;i<d.length;i+=4)d[i]=d[i+1]=d[i+2]=d[i]*.3+d[i+1]*.59+d[i+2]*.11;g.putImageData(D,0,0);return o};
let wk=null;const base=new URL('ocr/',document.baseURI).href,
scr=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.append(s)}),
moteur=()=>wk??=(async()=>{if(!window.Tesseract)await scr(base+'tesseract.min.js');return Tesseract.createWorker('fra',1,{workerPath:base+'worker.min.js',corePath:base+'tesseract-core-simd-lstm.wasm.js',langPath:base.replace(/\/$/,''),workerBlobURL:false,gzip:true})})().catch(e=>{wk=null;throw e}),
lire=async(c,m='3')=>{const w=await moteur();await w.setParameters({tessedit_pageseg_mode:m});return(await w.recognize(gris(c,m))).data.text},
an=()=>new Date().getFullYear(),
/* essaie les quatre sens et garde le meilleur */
sens=async(c,a0,m='3')=>{const y=an(),L=a0!=null?[a0,...[0,90,270,180].filter(a=>a!==a0)]:c.width>c.height*1.15?[90,270,0,180]:[0,90,270,180];let b=null;for(const a of L){const t=await lire(rot(c,a),m),s=tkN(t,y);if(!b||s>b.s)b={a,t,s};if(s>=6||(s>=4.5&&tkP(t,y).some(z=>z.sur)))break}return b},
image=async(src,dit)=>{const P=papiers(src);P.sort((p,q)=>(p.pos?.[0]||0)-(q.pos?.[0]||0)||0);let a=null;const O=[],V={};for(let i=0;i<P.length;i++){dit?.(i+1,P.length);let b=await sens(P[i],a,P[i].pos?'6':'3');if(P[i].pos&&!tkP(b.t,an()).some(z=>z.sur)){const t=await lire(rot(P[i],b.a)),s=tkN(t,an());if(s>b.s)b={...b,t,s}}if(b.s>=4.5){a=b.a}V[b.a]=(V[b.a]||0)+(b.s>=3?b.s:0);O.push(...tkP(b.t,an()))}const A=+(Object.entries(V).sort((x,y)=>y[1]-x[1])[0]?.[0]||0);
/* un reste de papier sans date ni montant sûr n'apporte rien quand d'autres sont bien lus */
return{lignes:O.length>1&&O.some(x=>x.d)?O.filter(x=>x.d||x.sur||x.cat!=='a'):O,sens:O.length?A:0}},
charge=async f=>{const u=URL.createObjectURL(f);try{const i=new Image();i.src=u;await i.decode();const m=Math.max(i.naturalWidth,i.naturalHeight),k=Math.min(1,2600/m),c=cv(i.naturalWidth*k,i.naturalHeight*k),g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);return c}finally{URL.revokeObjectURL(u)}},
pdf=async(b,dit)=>{const X=await import(base+'pdf.min.mjs');X.GlobalWorkerOptions.workerSrc=base+'pdf.worker.min.mjs';const D=await X.getDocument({data:b.slice(0),isEvalSupported:false}).promise,O=[],V=[];for(let n=1;n<=Math.min(D.numPages,12);n++){dit?.(n,D.numPages);const p=await D.getPage(n),v=p.getViewport({scale:1}),w=p.getViewport({scale:Math.min(3,2200/Math.max(v.width,v.height))}),c=cv(w.width,w.height),g=c.getContext('2d',{willReadFrequently:true});await p.render({canvasContext:g,viewport:w}).promise;V.push(c);
/* si le PDF contient du vrai texte, pas besoin de reconnaissance */
const T=await p.getTextContent();let t='',y=null;T.items.forEach(z=>{if(!('str'in z))return;const q=Math.round(z.transform[5]);if(y!=null&&Math.abs(q-y)>3)t+='\n';else if(t)t+=' ';t+=z.str;y=q});let L=t.replace(/\s/g,'').length>40?tkP(t,an()):[];if(!L.length)L=tkP(await lire(c),an());O.push(...L)}return{lignes:O,pages:V}},
vues=async b=>{const X=await import(base+'pdf.min.mjs');X.GlobalWorkerOptions.workerSrc=base+'pdf.worker.min.mjs';const D=await X.getDocument({data:b,isEvalSupported:false}).promise,V=[];for(let n=1;n<=Math.min(D.numPages,6);n++){const p=await D.getPage(n),v=p.getViewport({scale:1}),w=p.getViewport({scale:1600/Math.max(v.width,v.height)}),c=cv(w.width,w.height);await p.render({canvasContext:c.getContext('2d'),viewport:w}).promise;V.push(c)}return V};
return{vues,lire,tkP,image,pdf,charge,rot,papiers}})();
