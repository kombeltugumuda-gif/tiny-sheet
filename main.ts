import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const e=process.env,I=e.MAKEFUN_INPUT_DIR??'/input',O=e.MAKEFUN_OUTPUT_DIR??'/output';
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)],fl=Math.floor;
const Y={e:'#VALUE!'},G={e:'#N/A'},K={e:'#REF!'},J={e:'#NUM!'},Q={e:'#DIV/0!'},H={e:'#CIRC!'},P={e:'#NAME?'};
const E=v=>v&&typeof v==='object'&&v.e!==undefined;
const f=x=>Number.isFinite(x)?x:J;
const W=v=>E(v)?v:Math.trunc(v);
const nn=v=>typeof v==='number',ss=v=>typeof v==='string',bl=v=>typeof v==='boolean';
let m,u;
const RE=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const N=v=>nn(v)?v:v==null?0:E(v)?v:bl(v)?v?1:0:(m=RE.exec(v))?m[2]?+m[1]/100:+m[1]:Y;
const S=v=>ss(v)?v:v==null?'':E(v)?v:bl(v)?v?'TRUE':'FALSE':v==0?'0':String(Number(v.toPrecision(15)));
const T=v=>bl(v)?v:E(v)?v:v==null?false:nn(v)?v!=0:(u=v.toUpperCase())=='TRUE'?true:u=='FALSE'?false:Y;
const Or=(a,b)=>{if(a==null||b==null){if(a==null&&b==null)return 0;if(a==null)a=nn(b)?0:ss(b)?'':false;else b=nn(a)?0:ss(a)?'':false}const x=nn(a)?0:ss(a)?1:2,y=nn(b)?0:ss(b)?1:2;if(x!=y)return x<y?-1:1;if(x==1){const p=a.toLowerCase(),q=b.toLowerCase();return p<q?-1:p>q?1:0}return a<b?-1:a>b?1:0};
function parse(s){const t=[];let q,i=0;TOK.lastIndex=0;while(TOK.lastIndex<s.length&&(q=TOK.exec(s)))t.push(q);const op=v=>t[i]?.[5]==v,bin=(n,o)=>()=>{let a=n();while(t[i]&&o.includes(t[i][5]))a=['b',t[i++][5],a,n()];return a},prim=()=>{const x=t[i++];if(x[1])return['l',+x[1]];if(x[2])return['l',x[2].slice(1,-1).replaceAll('""','"')];if(x[3]){const[p,r=p]=x[3].replaceAll('$','').split(':').map(at);return['g',{c1:Math.min(p[0],r[0]),r1:Math.min(p[1],r[1]),c2:Math.max(p[0],r[0]),r2:Math.max(p[1],r[1])},p==r]}if(x[4]){const w=x[4].toUpperCase(),a=[];if(!op('('))return w=='TRUE'?['l',true]:w=='FALSE'?['l',false]:['m'];for(i++;!op(')');op(',')&&i++)a.push(cmp());i++;return['f',w,a]}const e=cmp();i++;return e},un=()=>op('-')||op('+')?['n',t[i++][5],un()]:prim(),pct=()=>{let a=un();for(;op('%');i++)a=['p',a];return a},cmp=bin(bin(bin(bin(bin(pct,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);return cmp()}
function wb(text){const cl=new Map(),od=[];for(const line of text.split('\n')){if(!line)continue;const[ref,s]=line.split('\t'),[c,r]=at(ref),x={};if(s[0]=='=')(x.ast=parse(s.slice(1))),od.push(ref);else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;cl.set(r*32+c,x)}
const nm=(n,out)=>{if(n[0]=='g')out.push(n);else if(n[0]=='b'){nm(n[2],out);nm(n[3],out)}else if(n[0]=='n')nm(n[2],out);else if(n[0]=='p')nm(n[1],out);else if(n[0]=='f')for(const a of n[2])nm(a,out)};
const fo=[...cl.entries()].filter(([,x])=>x.ast),dp=new Map();
for(const[k,x]of fo){const ns=[];nm(x.ast,ns);const d=new Set();for(const g of ns){const q=g[1];if(g[2]){const y=cl.get(q.r1*32+q.c1);if(y&&y.ast)d.add(q.r1*32+q.c1)}else for(let r=q.r1;r<=q.r2;r++)for(let c=q.c1;c<=q.c2;c++){const y=cl.get(r*32+c);if(y&&y.ast)d.add(r*32+c)}}dp.set(k,[...d])}
const ci=new Set();
for(const[k]of fo){const seen=new Set([k]),st=[...dp.get(k)];while(st.length){const j=st.pop();if(j==k){ci.add(k);break}if(seen.has(j))continue;seen.add(j);for(const d of dp.get(j))st.push(d)}}
const g=(c,r)=>{const x=cl.get(r*32+c);if(!x)return null;if(x.v!==undefined)return x.v;if(ci.has(r*32+c))return H;const v=ev(x.ast);x.v=v==null?0:v;return x.v};
const rc=n=>n[0]=='g'?n[1]:null;
const al=q=>{const out=[];for(let r=q.r1;r<=q.r2;r++)for(let c=q.c1;c<=q.c2;c++)out.push(g(c,r));return out};
const nu=a=>{const out=[];for(const n of a){const q=rc(n);if(q){for(const v of al(q)){if(E(v))return v;if(nn(v))out.push(v)}}else{const v=N(ev(n));if(E(v))return v;out.push(v)}}return out};
const lk=(v,l,t)=>{let z=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x==null||typeof x!=typeof v)continue;const o=Or(x,v);if(t==0){if(o==0)return k}else if(t==1?o<=0:o>=0)z=k;else break}return z};
const sm=x=>x.reduce((s,y)=>s+y,0);
const ex=(x,hi)=>x.reduce((n,y)=>((hi?y>n:y<n)?y:n),x.length?x[0]:0);
const Z=n=>W(N(ev(n)));
const ac=(a,x,y)=>a.length<x||a.length>y;
const sd=(a,left)=>{if(ac(a,1,2))return Y;const t=S(ev(a[0]));if(E(t))return t;const n=a.length==2?Z(a[1]):1;if(E(n))return n;if(n<0)return Y;return left?t.slice(0,n):n==0?'':t.slice(-n)};
const pt=(a,k)=>{if(a.length!=1)return Y;let n=N(ev(a[0]));if(E(n))return n;n=fl(n);if(n<61||n>2958465)return J;const w=new Date((n-25569)*864e5);return[w.getUTCFullYear(),w.getUTCMonth()+1,w.getUTCDate()][k]};
const R=(a,h)=>{const x=nu(a);return E(x)?x:h(x)},F={SUM:a=>R(a,x=>f(sm(x))),AVERAGE:a=>R(a,x=>x.length?f(sm(x)/x.length):Q),MIN:a=>R(a,x=>ex(x,0)),MAX:a=>R(a,x=>ex(x,1)),COUNT:a=>{let n=0;for(const x of a){const q=rc(x);if(q){for(const v of al(q))if(nn(v))n++}else{const v=ev(x);if(nn(v))n++;else if(bl(v)||(ss(v)&&!E(N(v))))n++}}return n},IF:a=>{if(ac(a,2,3))return Y;const c=T(ev(a[0]));if(E(c))return c;return c?ev(a[1]):a.length==3?ev(a[2]):false},VLOOKUP:a=>{if(ac(a,3,4))return Y;const v=ev(a[0]);if(E(v))return v;if(v==null)return G;const q=rc(a[1]);if(!q)return Y;const c=Z(a[2]);if(E(c))return c;const p=a.length==4?T(ev(a[3])):true;if(E(p))return p;if(c<1)return Y;if(c>q.c2-q.c1+1)return K;const k=lk(v,al({c1:q.c1,r1:q.r1,c2:q.c1,r2:q.r2}),p?1:0);return k<0?G:g(q.c1+c-1,q.r1+k)},INDEX:a=>{if(ac(a,2,3))return Y;const q=rc(a[0]);if(!q)return Y;let r=Z(a[1]);if(E(r))return r;let c=1;if(a.length==3){c=Z(a[2]);if(E(c))return c}else if(q.r1==q.r2&&q.c2>q.c1){c=r;r=1}if(r<1||c<1)return Y;if(r>q.r2-q.r1+1||c>q.c2-q.c1+1)return K;return g(q.c1+c-1,q.r1+r-1)},MATCH:a=>{if(ac(a,2,3))return Y;const v=ev(a[0]);if(E(v))return v;if(v==null)return G;const q=rc(a[1]);if(!q)return Y;let t=1;if(a.length==3){t=Z(a[2]);if(E(t))return t;t=Math.sign(t)}if(q.r1!=q.r2&&q.c1!=q.c2)return G;const k=lk(v,al(q),t);return k<0?G:k+1},CONCAT:a=>{let s='';for(const n of a){const q=rc(n);for(const v of q?al(q):[ev(n)]){const t=S(v);if(E(t))return t;s+=t}}return s},LEFT:a=>sd(a,1),RIGHT:a=>sd(a,0),LEN:a=>{if(a.length!=1)return Y;const t=S(ev(a[0]));return E(t)?t:t.length},DATE:a=>{if(ac(a,3,3))return Y;const p=[];for(const n of a){const x=Z(n);if(E(x))return x;p.push(x)}const[y,n,d]=p;if(y<1900||y>9999)return J;const s=(Date.UTC(y,n-1,1)+(d-1)*864e5)/864e5+25569;return s<61||s>2958465?J:s},YEAR:a=>pt(a,0),MONTH:a=>pt(a,1),DAY:a=>pt(a,2)};
const B=(op,a,b)=>{if(op=='&'){const s=S(a);if(E(s))return s;const t=S(b);return E(t)?t:s+t}if(op=='='||op=='<'||op=='>'||op[1]){if(E(a))return a;if(E(b))return b;const o=Or(a,b);return op=='='?o==0:op=='<>'?o!=0:op=='<'?o<0:op=='>'?o>0:op=='<='?o<=0:o>=0}const x=N(a);if(E(x))return x;const y=N(b);if(E(y))return y;if(op=='+')return f(x+y);if(op=='-')return f(x-y);if(op=='*')return f(x*y);if(op=='/')return y==0?Q:f(x/y);if(!x)return y?y<0?Q:0:J;const p=Math.pow(x,y);return Number.isNaN(p)?J:f(p)};
function ev(n){const[k,a,b,c]=n;if(k=='l')return a;if(k=='g')return b?g(a.c1,a.r1):Y;if(k=='m')return P;if(k=='n'){if(a=='+')return ev(b);const x=N(ev(b));return E(x)?x:x==0?0:-x}if(k=='p'){const x=N(ev(a));return E(x)?x:x/100}if(k=='f')return F[a]?F[a](b):P;return B(a,ev(b),ev(c))}
const fm=v=>ss(v)?JSON.stringify(v):bl(v)?v?'TRUE':'FALSE':E(v)?v.e:String(v==0?0:v);
return od.map(ref=>`${ref}\t${fm(g(at(ref)[0],at(ref)[1]))}\n`).join('')}
for(const id of readdirSync(I)){mkdirSync(O+'/'+id,{recursive:true});writeFileSync(O+'/'+id+'/values.txt',wb(readFileSync(I+'/'+id+'/workbook.txt','utf8')))}
