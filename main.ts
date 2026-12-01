import fs from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR||'/input',O=process.env.MAKEFUN_OUTPUT_DIR||'/output';
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const eV={e:'#VALUE!'},eN={e:'#N/A'},eR={e:'#REF!'},eD={e:'#DIV/0!'},eU={e:'#NUM!'},eC={e:'#CIRC!'},eM={e:'#NAME?'};
const isE=v=>v?.e!==undefined;
const fin=x=>Number.isFinite(x)?x:eU;
const E0=Date.UTC(1899,11,30);
const CD=s=>{const d=new Date(E0+s*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()]};
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)|([A-Za-z]+)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
function parse(src){
 const ts=[];let m;TOK.lastIndex=0;
 while(TOK.lastIndex<src.length&&(m=TOK.exec(src)))ts.push(m);
 let i=0;const op=v=>ts[i]?.[5]===v;
 const bin=(n,o)=>()=>{let a=n();while(o.includes(ts[i]?.[5]))a=['b',ts[i++][5],a,n()];return a};
 const prim=()=>{const t=ts[i++],[,nu,s2,rf,wd]=t;
  if(nu)return['l',+nu];
  if(s2)return['l',s2.slice(1,-1)];
  if(rf){const[a,b]=rf.replaceAll('$','').split(':').map(at);
   return b?['g',Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])]:['r',a[0],a[1],a[0],a[1]]}
  if(wd){const w=wd.toUpperCase();
   if(op('(')){i++;const a=[];if(!op(')')){a.push(cmp());while(op(',')){i++;a.push(cmp())}}i++;return['f',w,a]}
   return w==='TRUE'?['l',true]:w==='FALSE'?['l',false]:['n',w]}
  const e=cmp();i++;return e};
 const un=()=>{let a=op('-')||op('+')?['u',ts[i++][5],un()]:prim();
  while(op('%')){i++;a=['p',a]}return a};
 let cmp=un;for(const o of[['^'],['*','/'],['+','-'],['&'],['=','<>','<','>','<=','>=']])cmp=bin(cmp,o);
 return cmp()}
function workbook(text){
 const cells={},ord=[];
 for(const line of text.split('\n')){
  if(!line)continue;
  const t=line.indexOf('\t'),rf=line.slice(0,t),[c,r]=at(rf),s=line.slice(t+1),x={c,r,ref:rf};
  if(s[0]==='='){x.ast=parse(s.slice(1));ord.push(x)}
  else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
  cells[r*32+c]=x}
 const fm=Object.values(cells).filter(x=>x.ast);
 const dn=(n,o)=>{const k=n[0];
  if(k==='r'){const g=cells[n[2]*32+n[1]];if(g&&g.ast)o.add(g)}
  else if(k==='g'){const[,a,b,c,d]=n;for(const h of fm)if(h.c>=a&&h.c<=c&&h.r>=b&&h.r<=d)o.add(h)}
  else if(k==='b'){dn(n[2],o);dn(n[3],o)}
  else if(k==='u')dn(n[2],o);else if(k==='p')dn(n[1],o);
  else if(k==='f')for(const a of n[2])dn(a,o)};
 const reach=(f,t,sn)=>{const o=new Set();dn(f.ast,o);
  for(const g of o){if(g===t)return true;if(sn.has(g))continue;sn.add(g);if(reach(g,t,sn))return true}return false};
 for(const f of fm)if(reach(f,f,new Set()))f.cc=1;
 const V=(c,r)=>{const x=cells[r*32+c];
  if(!x)return null;if(!x.ast)return x.v;if(x.cc)return eC;
  if(x.v===undefined)x.v=ev(x.ast)??0;return x.v};
 const NR=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
 const N=v=>typeof v==='number'?v:v===null?0:isE(v)?v:typeof v==='boolean'?(v?1:0):(m=>m?m[2]?+m[1]/100:+m[1]:eV)(NR.exec(v));
 const T=v=>typeof v==='string'?v:v===null?'':isE(v)?v:typeof v==='boolean'?(v?'TRUE':'FALSE'):''+(+v.toPrecision(15));
 const B=v=>typeof v==='boolean'?v:isE(v)?v:v===null?false:typeof v==='number'?v!==0:(u=>u==='TRUE'?true:u==='FALSE'?false:eV)(v.toUpperCase());
 const rk=v=>typeof v==='number'?0:typeof v==='string'?1:2;
 const z=(v,w)=>v===null?typeof w==='number'?0:typeof w==='string'?'':false:v;
 const O=(a,b)=>{a=z(a,b);b=z(b,a);
  const x=rk(a),y=rk(b);if(x!==y)return x<y?-1:1;
  if(x===1){a=a.toLowerCase();b=b.toLowerCase()}return a<b?-1:a>b?1:0};
 const R=n=>n[0]==='g'||n[0]==='r'?n.slice(1):null;
 const A=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(V(c,r));return o};
 const Z=n=>(v=>isE(v)?v:Math.trunc(v))(N(ev(n)));
 const nums=a=>{const o=[];for(const n of a){const q=R(n);
  if(q)for(const v of A(q)){if(isE(v))return v;if(typeof v==='number')o.push(v)}
  else{const v=N(ev(n));if(isE(v))return v;o.push(v)}}return o};
 const lk=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];
  if(x!==null&&!isE(x)&&rk(x)===rk(v)){const o=O(x,v);
   if(t===0&&o===0)return k;if(t!==0&&(t===1?o<=0:o>=0))f=k;else if(t!==0)break}}return f};
 const sd=(a,l)=>{const t=T(ev(a[0]));if(isE(t))return t;
  const n=a.length===2?Z(a[1]):1;if(isE(n))return n;if(n<0)return eV;
  return l?t.slice(0,n):n===0?'':t.slice(-n)};
 const pt=(a,k)=>{const n=(v=>isE(v)?v:Math.floor(v))(N(ev(a[0])));if(isE(n))return n;
  if(n<61||n>2958465)return eU;return CD(n)[k]};
 const F={
  SUM:a=>{const x=nums(a);return isE(x)?x:fin(x.reduce((s,v)=>s+v,0))},
  AVERAGE:a=>{const x=nums(a);return isE(x)?x:x.length?fin(x.reduce((s,v)=>s+v,0)/x.length):eD},
  MIN:a=>{const x=nums(a);return isE(x)?x:x.reduce((m,v)=>v<m?v:m,x.length?x[0]:0)},
  MAX:a=>{const x=nums(a);return isE(x)?x:x.reduce((m,v)=>v>m?v:m,x.length?x[0]:0)},
  COUNT:a=>{let n=0;for(const x of a){const q=R(x);
   if(q){for(const v of A(q))if(typeof v==='number')n++;continue}
   const v=ev(x);if(typeof v==='number')n++;
   else if(typeof v==='boolean'||(typeof v==='string'&&!isE(N(v))))n++}return n},
  IF:a=>(c=>isE(c)?c:c?ev(a[1]):a.length===3?ev(a[2]):false)(B(ev(a[0]))),
  VLOOKUP:a=>{const v=ev(a[0]);if(isE(v))return v;if(v===null)return eN;
   const q=R(a[1]);if(!q)return eV;const c=Z(a[2]);if(isE(c))return c;
   const p=a.length===4?B(ev(a[3])):true;if(isE(p))return p;
   if(c<1)return eV;if(c>q[2]-q[0]+1)return eR;
   const k=lk(v,A([q[0],q[1],q[0],q[3]]),p?1:0);return k<0?eN:V(q[0]+c-1,q[1]+k)},
  INDEX:a=>{const q=R(a[0]);if(!q)return eV;
   let r=Z(a[1]);if(isE(r))return r;let c=1;
   if(a.length===3){c=Z(a[2]);if(isE(c))return c}
   else if(q[1]===q[3]&&q[2]>q[0]){c=r;r=1}
   if(r<1||c<1)return eV;if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return eR;
   return V(q[0]+c-1,q[1]+r-1)},
  MATCH:a=>{const v=ev(a[0]);if(isE(v))return v;if(v===null)return eN;
   const q=R(a[1]);if(!q)return eV;let t=1;
   if(a.length===3){t=Z(a[2]);if(isE(t))return t;t=Math.sign(t)}
   if(q[1]!==q[3]&&q[0]!==q[2])return eN;
   const k=lk(v,A(q),t);return k<0?eN:k+1},
  CONCAT:a=>{let s='';for(const n of a){const q=R(n);
   for(const v of q?A(q):[ev(n)]){const t=T(v);if(isE(t))return t;s+=t}}return s},
  LEFT:a=>sd(a,1),RIGHT:a=>sd(a,0),
  LEN:a=>(t=>isE(t)?t:t.length)(T(ev(a[0]))),
  DATE:a=>{const p=a.map(Z);for(const x of p)if(isE(x))return x;const[y,m,d]=p;
   if(y<1900||y>9999)return eU;const mo=y*12+(m-1),yy=Math.floor(mo/12);
   const s=(Date.UTC(yy,mo-yy*12,1)-E0)/864e5+(d-1);return s<61||s>2958465||s!==s?eU:s},
  YEAR:a=>pt(a,0),MONTH:a=>pt(a,1),DAY:a=>pt(a,2)};
 function be(o,a,b){
  if(o==='&'){const s=T(a);if(isE(s))return s;const t=T(b);return isE(t)?t:s+t}
  if(o[0]==='='||o[0]==='<'||o[0]==='>'){if(isE(a))return a;if(isE(b))return b;const x=O(a,b);
   return{'=':x===0,'<>':x!==0,'<':x<0,'>':x>0,'<=':x<=0,'>=':x>=0}[o]}
  const x=N(a);if(isE(x))return x;const y=N(b);if(isE(y))return y;
  const r={'+':fin(x+y),'-':fin(x-y),'*':fin(x*y),'/':y===0?eD:fin(x/y)}[o];
  if(r!==undefined)return r;
  if(x===0)return y===0?eU:y<0?eD:0;
  const p=x**y;return p!==p?eU:fin(p)}
 function ev(n){const k=n[0];
  return k==='l'?n[1]:k==='r'?V(n[1],n[2]):k==='g'?eV:k==='n'?eM
  :k==='u'?n[1]==='+'?ev(n[2]):(x=>isE(x)?x:-x||0)(N(ev(n[2])))
  :k==='p'?(x=>isE(x)?x:x/100)(N(ev(n[1])))
  :k==='f'?Object.hasOwn(F,n[1])?F[n[1]](n[2]):eM:be(n[1],ev(n[2]),ev(n[3]))}
 const fv=v=>isE(v)?v.e:typeof v==='boolean'?(v?'TRUE':'FALSE'):typeof v==='string'?JSON.stringify(v):''+(v||0);
 return ord.map(x=>x.ref+'\t'+fv(V(x.c,x.r))+'\n').join('')}
for(const id of fs.readdirSync(I).sort()){const o=O+'/'+id;fs.mkdirSync(o,{recursive:true});fs.writeFileSync(o+'/values.txt',workbook(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')))}
