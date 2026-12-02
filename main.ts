// Tiny spreadsheet evaluator: make.fun's formula subset (SPEC v1) in one file.
import{mkdirSync as MD,readdirSync as RD,readFileSync as FL,writeFileSync as WF}from'node:fs';
import{join as J}from'node:path';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const B={b:1},E=(c)=>({e:c}),iE=(v)=>typeof v==='object'&&v!==null&&'e' in v;
const DV=E('#DIV/0!'),VA=E('#VALUE!'),RF=E('#REF!'),NM=E('#NAME?'),NA=E('#N/A'),NU=E('#NUM!'),CI=E('#CIRC!');
const NRE=/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?(%?)$/,EP=Date.UTC(1899,11,30);
function N(v){if(iE(v))return v;if(v===B)return 0;if(typeof v==='number')return v;if(typeof v==='boolean')return v?1:0;const m=NRE.exec(v.trim());if(!m)return VA;const n=parseFloat(v);return m[3]==='%'?n/100:n;}
function T(v){if(iE(v))return v;if(v===B)return '';if(typeof v==='string')return v;if(typeof v==='boolean')return v?'TRUE':'FALSE';return String(Number(v.toPrecision(15)));}
function Bo(v){if(iE(v))return v;if(v===B)return false;if(typeof v==='boolean')return v;if(typeof v==='number')return v!==0;const t=v.toUpperCase();return t==='TRUE'?true:t==='FALSE'?false:VA;}
function In(v){const n=N(v);return iE(n)?n:Math.trunc(n);}
function C(a,b){if(a===B&&b===B)return 0;if(a===B)a=typeof b==='number'?0:typeof b==='string'?'':false;if(b===B)b=typeof a==='number'?0:typeof a==='string'?'':false;const ta=typeof a,tb=typeof b;if(ta!==tb){const r=(t)=>t==='number'?0:t==='string'?1:2;return r(ta)<r(tb)?-1:1;}if(ta==='string'){const x=a.toLowerCase(),y=b.toLowerCase();return x<y?-1:x>y?1:0;}return a<b?-1:a>b?1:0;}
// one-pass parser that evaluates as it parses; D>0 parses without evaluating (IF's untaken branch, unknown calls)
let S,p,D=0,cvNow;
const PR={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5};
const iM=(x)=>typeof x==='object'&&x!==null&&('r' in x||'g' in x);
function V(x){if(!iM(x))return x;if('r' in x)return cvNow(x.r);return VA;}
function bin(min){let l=un();for(;;){const two=S.slice(p,p+2);const o=two==='<='||two==='>='||two==='<>'?two:S[p];if(PR[o]===undefined||PR[o]<min)return l;p+=o.length;const r=bin(PR[o]+1);l=D?B:ebin(o,l,r);}}
function un(){const c=S[p];if(c==='-'||c==='+'){p++;const x=un();if(D)return B;if(c==='+')return V(x);const n=N(V(x));if(iE(n))return n;return n===0?0:-n;}let x=prim();for(;;){if(S[p]!=='%')return x;p++;if(D){x=B;continue;}const n=N(V(x));if(iE(n))return n;x=n/100;}}
function refAt(){const m=/^\$?[A-Za-z]\$?\d+/.exec(S.slice(p));if(!m)return null;const w=m[0].replace(/\$/g,'').toUpperCase();p+=m[0].length;return{k:w,c:w.charCodeAt(0)-65,r:+w.slice(1)-1};}
function prim(){const ch=S[p];
if(ch>='0'&&ch<='9'){const m=/^\d+(\.\d+)?/.exec(S.slice(p));p+=m[0].length;return parseFloat(m[0]);}
if(ch==='"'){const m=/^"((?:[^"]|"")*)"/.exec(S.slice(p));p+=m[0].length;return m[1].replace(/""/g,'"');}
if(ch==='('){p++;const x=bin(1);p++;return x;}
const rf=refAt();
if(rf){if(S[p]===':'){p++;const u=refAt();return{g:[Math.min(rf.c,u.c),Math.min(rf.r,u.r),Math.max(rf.c,u.c),Math.max(rf.r,u.r)]};}return D?B:{r:rf.k};}
const w=/^[A-Za-z]+/.exec(S.slice(p))[0].toUpperCase();p+=w.length;
if(S[p]==='('){p++;if(w==='IF'&&!D)return doIf();
const a=[];if(S[p]!==')'){a.push(bin(1));for(;;){if(S[p]!==',')break;p++;a.push(bin(1));}}p++;
return D?B:ecall(w,a);}
return w==='TRUE'?true:w==='FALSE'?false:NM;}
function doIf(){const c0=bin(1);p++;const c=Bo(V(c0));
if(iE(c)){D++;bin(1);if(S[p]===','){p++;bin(1);}D--;p++;return c;}
let res;
if(c)res=bin(1);else{D++;bin(1);D--;}
if(S[p]===','){p++;if(c){D++;bin(1);D--;}else res=bin(1);}else if(!c)res=false;
p++;return res;}
function ebin(op,l,r){l=V(l);if(iE(l))return l;r=V(r);if(iE(r))return r;
if(op==='&')return T(l)+T(r);
if(PR[op]===1){const c=C(l,r);return op==='='?c===0:op==='<>'?c!==0:op==='<'?c<0:op==='>'?c>0:op==='<='?c<=0:c>=0;}
const a=N(l);if(iE(a))return a;const b=N(r);if(iE(b))return b;let out;
if(op==='+')out=a+b;else if(op==='-')out=a-b;else if(op==='*')out=a*b;
else if(op==='/'){if(b===0)return DV;out=a/b;}
else{if(a===0&&b===0)return NU;if(a===0&&b<0)return DV;out=Math.pow(a,b);}
return Number.isFinite(out)?out:NU;}
function lk(val,vals,type){let best=-1,i=0;for(const v of vals){if(v!==B&&!iE(v)&&typeof v===typeof val){const c=C(v,val);if(type===0&&c===0)return i;if(type===1){if(c>0)break;best=i;}if(type===-1){if(c<0)break;best=i;}}i++;}return type===0?-1:best;}
function keys(m){if('r' in m)return[m.r];const out=[];for(let r=m.g[1];r<=m.g[3];r++)for(let c=m.g[0];c<=m.g[2];c++)out.push(String.fromCharCode(65+c)+(r+1));return out;}
const WH=(m)=>'r' in m?[1,1]:[m.g[2]-m.g[0]+1,m.g[3]-m.g[1]+1];
function ecall(name,a){const ii=(x)=>In(V(x));
switch(name){
case'SUM':case'AVERAGE':case'MIN':case'MAX':case'COUNT':case'CONCAT':return agg(name,a);
case'VLOOKUP':{const val=V(a[0]);if(iE(val))return val;if(val===B)return NA;if(!iM(a[1]))return VA;
const col=ii(a[2]);if(iE(col))return col;let ap=true;if(a.length===4){ap=Bo(V(a[3]));if(iE(ap))return ap;}
const ks=keys(a[1]),[w,h]=WH(a[1]);if(col<1)return VA;if(col>w)return RF;
const hit=lk(val,ks.filter((_,x)=>x%w===0).map(cvNow),ap?1:0);return hit<0?NA:cvNow(ks[hit*w+col-1]);}
case'INDEX':{if(!iM(a[0]))return VA;const ks=keys(a[0]),[w,h]=WH(a[0]);const x=ii(a[1]);if(iE(x))return x;
let row,col;if(a.length===2){if(h===1&&w>1){row=1;col=x;}else{row=x;col=1;}}else{row=x;col=ii(a[2]);if(iE(col))return col;}
if(row<1||col<1)return VA;if(row>h||col>w)return RF;return cvNow(ks[(row-1)*w+col-1]);}
case'MATCH':{const val=V(a[0]);if(iE(val))return val;if(val===B)return NA;if(!iM(a[1]))return VA;
let type=1;if(a.length===3){type=ii(a[2]);if(iE(type))return type;type=Math.sign(type);}
const[w,h]=WH(a[1]);if(w>1&&h>1)return NA;const hit=lk(val,keys(a[1]).map(cvNow),type);return hit<0?NA:hit+1;}
case'LEFT':case'RIGHT':case'LEN':{const t=T(V(a[0]));if(iE(t))return t;if(name==='LEN')return t.length;
let cnt=1;if(a.length===2){cnt=ii(a[1]);if(iE(cnt))return cnt;}if(cnt<0)return VA;
return name==='LEFT'?t.slice(0,cnt):t.slice(Math.max(0,t.length-cnt));}
case'DATE':{const q=a.map(ii);if(q.some(iE))return q.find(iE);const[y,m,d]=q;if(y<1900||y>9999)return NU;const s=Math.round((Date.UTC(y,m-1,d)-EP)/864e5);return s<61||s>2958465?NU:s;}
case'YEAR':case'MONTH':case'DAY':{const x=N(V(a[0]));if(iE(x))return x;const s=Math.floor(x);if(s<61||s>2958465)return NU;const dt=new Date(EP+s*864e5);return name==='YEAR'?dt.getUTCFullYear():name==='MONTH'?dt.getUTCMonth()+1:dt.getUTCDate();}
}
return NM;}
function agg(name,a){const nums=[];let text='',cnt=0;
for(const arg of a){const isR=iM(arg);const vs=isR?keys(arg).map(cvNow):[V(arg)];
for(const v of vs){
if(name==='COUNT'){if(isR?typeof v==='number':typeof v==='number'||typeof v==='boolean'||(typeof v==='string'&&!iE(N(v))))cnt++;continue;}
if(name==='CONCAT'){const t=T(v);if(iE(t))return t;text+=t;continue;}
if(isR){if(iE(v))return v;if(typeof v==='number')nums.push(v);}
else{const x=N(v);if(iE(x))return x;nums.push(x);}}}
if(name==='CONCAT')return text;if(name==='COUNT')return cnt;
let sum=0;for(const x of nums)sum+=x;
if(name==='SUM')return Number.isFinite(sum)?sum:NU;
if(name==='AVERAGE')return nums.length?(Number.isFinite(sum)?sum/nums.length:NU):DV;
return nums.length?(name==='MIN'?Math.min(...nums):Math.max(...nums)):0;}
function EV(cells){
const forms=[...cells.keys()].filter((k)=>'t' in cells.get(k));
const edges={},memo={},circ=new Set();
for(const k of forms){const set=new Set();const txt=cells.get(k).t;
for(const m of txt.matchAll(/\$?[A-Z]\$?\d+(:\$?[A-Z]\$?\d+)?/g)){const parts=m[0].replace(/\$/g,'').split(':');
if(parts.length===1){if(cells.has(parts[0])&&'t' in cells.get(parts[0]))set.add(parts[0]);}
else{const A=parts[0],Z=parts[1];const c1=Math.min(A.charCodeAt(0),Z.charCodeAt(0))-65,c2=Math.max(A.charCodeAt(0),Z.charCodeAt(0))-65,r1=Math.min(+A.slice(1),+Z.slice(1))-1,r2=Math.max(+A.slice(1),+Z.slice(1))-1;
for(const fk of forms){const c=fk.charCodeAt(0)-65,r=+fk.slice(1)-1;if(c>=c1&&r>=r1&&c<=c2&&r<=r2)set.add(fk);}}}
edges[k]=set;}
for(const k of forms){const seen=new Set(),stack=[...edges[k]];while(stack.length){const x=stack.pop();if(x===k){circ.add(k);break;}if(!seen.has(x)){seen.add(x);for(const y of edges[x])stack.push(y);}}}
cvNow=(k)=>{const cell=cells.get(k);if(!cell)return B;if('v' in cell)return cell.v;if(circ.has(k))return CI;
if(!(k in memo)){const sS=S,sP=p,sD=D;S=cell.t;p=0;D=0;memo[k]=V(bin(1));S=sS;p=sP;D=sD;}
return memo[k];};
const out=new Map();for(const k of forms)out.set(k,cvNow(k));return out;}
function F(v){if(iE(v))return v.e;if(v===B)return '0';if(typeof v==='number')return String(v);if(typeof v==='boolean')return v?'TRUE':'FALSE';return JSON.stringify(v);}
for(const id of RD(I)){
try{const cells=new Map();
for(const line of FL(J(I,id,'workbook.txt'),'utf8').split('\n')){if(!line)continue;
const tab=line.indexOf('\t'),ref=line.slice(0,tab).toUpperCase(),content=line.slice(tab+1);
if(content.startsWith('='))cells.set(ref,{t:content.slice(1)});
else if(content.startsWith("'"))cells.set(ref,{v:content.slice(1)});
else cells.set(ref,{v:content==='TRUE'?true:content==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(content)?parseFloat(content):content});}
const values=EV(cells);MD(J(O,id),{recursive:true});
WF(J(O,id,'values.txt'),[...cells.keys()].filter((r)=>'t' in cells.get(r)).map((r)=>r+'\t'+F(values.get(r))).join('\n')+'\n');
}catch{}}
