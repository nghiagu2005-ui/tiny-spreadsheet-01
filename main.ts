import{mkdirSync as MD,readdirSync as RD,readFileSync as FL,writeFileSync as WF}from'node:fs';
import{join as J}from'node:path';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const B={b:1},E=(c)=>({e:c}),iE=(v)=>typeof v==='object'&&v!==null&&'e' in v;
const DV=E('#DIV/0!'),VA=E('#VALUE!'),RF=E('#REF!'),NM=E('#NAME?'),NA=E('#N/A'),NU=E('#NUM!'),CI=E('#CIRC!');
const NRE=/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?(%?)$/i,EP=Date.UTC(1899,11,30);
function N(v){if(iE(v))throw v;if(v===B)return 0;if(typeof v==='number')return v;if(typeof v==='boolean')return v?1:0;const m=NRE.exec(v.trim());if(!m)return VA;const n=parseFloat(v);return m[3]==='%'?n/100:n;}
function T(v){if(iE(v))throw v;if(v===B)return '';if(typeof v==='string')return v;if(typeof v==='boolean')return v?'TRUE':'FALSE';return String(Number(v.toPrecision(15)));}
function Bo(v){if(iE(v))throw v;if(v===B)return false;if(typeof v==='boolean')return v;if(typeof v==='number')return v!==0;const t=v.toUpperCase();return t==='TRUE'?true:t==='FALSE'?false:VA;}
function C(a,b){const df=(v)=>typeof v==='number'?0:typeof v==='string'?'':false;if(a===B)a=b===B?0:df(b);if(b===B)b=df(a);const ta=typeof a,tb=typeof b;if(ta!==tb){const r=(t)=>t==='number'?0:t==='string'?1:2;return r(ta)<r(tb)?-1:1;}if(ta==='string'){a=a.toLowerCase();b=b.toLowerCase();}return a<b?-1:a>b?1:0;}
let S,p,D=0,COL,cvNow;
const PR={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5};
const AM=Array.isArray;
function V(x){if(AM(x)){if(x.length===1)return cvNow(x[0]);throw VA;}if(iE(x))throw x;return x;}
function bin(min){let l=un();for(;;){let o=S[p];if((o==='<'||o==='>')&&S[p+1]==='=')o+='=';else if(o==='<'&&S[p+1]==='>')o='<>';if(!(PR[o]>=min))return l;p+=o.length;const r=bin(PR[o]+1);
if(D){l=B;continue;}
const x=V(l),y=V(r);
if(o==='&'){l=T(x)+T(y);continue;}
if(PR[o]===1){const c=C(x,y);l=o==='='?c===0:o==='<>'?c!==0:o==='<'?c<0:o==='>'?c>0:o==='<='?c<=0:c>=0;continue;}
const a=N(x),b=N(y);
l=o==='+'?a+b:o==='-'?a-b:o==='*'?a*b:o==='/'?(b===0?DV:a/b):a===0&&b===0?NU:a===0&&b<0?DV:Math.pow(a,b);
if(!iE(l))l=Number.isFinite(l)?l:NU;}}
function un(){const c=S[p];if(c==='-'||c==='+'){p++;const x=un();if(D)return B;if(c==='+')return V(x);const n=N(V(x));return n===0?0:-n;}let x=prim();for(;;){if(S[p]!=='%')return x;p++;if(D){x=B;continue;}x=N(V(x))/100;}}
function refAt(){const m=/^\$?[A-Za-z]\$?\d+/.exec(S.slice(p));if(!m)return null;const w=m[0].replace(/\$/g,'').toUpperCase();p+=m[0].length;return[w,w.charCodeAt(0)-65,+w.slice(1)-1];}
function prim(){const ch=S[p];
if(ch>='0'&&ch<='9'){const m=/^\d+(\.\d+)?/.exec(S.slice(p));p+=m[0].length;return+m[0];}
if(ch==='"'){const m=/^"((?:[^"]|"")*)"/.exec(S.slice(p));p+=m[0].length;return m[1].replace(/""/g,'"');}
if(ch==='('){p++;const x=bin(1);p++;return x;}
const rf=refAt();
if(rf){if(S[p]===':'){p++;const u=refAt();const g=[Math.min(rf[1],u[1]),Math.min(rf[2],u[2]),Math.max(rf[1],u[1]),Math.max(rf[2],u[2])];if(D){if(D===2)COL.push(g);return B;}return g;}
if(D){if(D===2)COL.push(rf[0]);return B;}return[rf[0]];}
const w=/^[A-Za-z]+/.exec(S.slice(p))[0].toUpperCase();p+=w.length;
if(S[p]==='('){p++;if(w==='IF'&&!D)return doIf();
const a=[];if(S[p]!==')')for(a.push(bin(1));S[p]===',';){p++;a.push(bin(1));}p++;
return D?B:ecall(w,a);}
return w==='TRUE'?true:w==='FALSE'?false:NM;}
function doIf(){let c;try{c=Bo(V(bin(1)));}catch(e){p++;D++;bin(1);if(S[p]===','){p++;bin(1);}D--;p++;throw e;}
p++;let res;
if(c)res=bin(1);else{D++;bin(1);D--;}
if(S[p]===','){p++;if(c){D++;bin(1);D--;}else res=bin(1);}else if(!c)res=false;
p++;return res;}
function lk(val,vals,type){let best=-1,i=0;for(const v of vals){if(v!==B&&!iE(v)&&typeof v===typeof val){const c=C(v,val);if(type===0&&c===0)return i;if(type===1){if(c>0)break;best=i;}if(type===-1){if(c<0)break;best=i;}}i++;}return type===0?-1:best;}
function keys(m){if(m.length===1)return[m[0]];const out=[];for(let r=m[1];r<=m[3];r++)for(let c=m[0];c<=m[2];c++)out.push(String.fromCharCode(65+c)+(r+1));return out;}
function ecall(name,a){const ii=(x)=>Math.trunc(N(V(x)));
switch(name){
case'SUM':case'AVERAGE':case'MIN':case'MAX':case'COUNT':case'CONCAT':return agg(name,a);
case'VLOOKUP':case'INDEX':case'MATCH':{
const isI=name==='INDEX',m=a[isI?0:1];
if(!AM(m))return VA;
const ks=keys(m),w=m[2]-m[0]+1||1,h=m[3]-m[1]+1||1;
if(isI){const x=ii(a[1]);let row,col;
if(a.length===2){if(h===1&&w>1){row=1;col=x;}else{row=x;col=1;}}else{row=x;col=ii(a[2]);}
if(row<1||col<1)return VA;if(row>h||col>w)return RF;return cvNow(ks[(row-1)*w+col-1]);}
const val=V(a[0]);if(val===B)return NA;
if(name==='VLOOKUP'){const col=ii(a[2]);let ap=true;if(a.length===4)ap=Bo(V(a[3]));
if(col<1)return VA;if(col>w)return RF;const hit=lk(val,ks.filter((_,x)=>x%w===0).map(cvNow),ap?1:0);return hit<0?NA:cvNow(ks[hit*w+col-1]);}
let type=1;if(a.length===3)type=Math.sign(ii(a[2]));
if(w>1&&h>1)return NA;const hit=lk(val,ks.map(cvNow),type);return hit<0?NA:hit+1;}
case'LEFT':case'RIGHT':case'LEN':{const t=T(V(a[0]));if(name==='LEN')return t.length;
let cnt=1;if(a.length===2)cnt=ii(a[1]);if(cnt<0)return VA;
return name==='LEFT'?t.slice(0,cnt):t.slice(Math.max(0,t.length-cnt));}
case'DATE':case'YEAR':case'MONTH':case'DAY':{let s;
if(name==='DATE'){const[y,m,d]=a.map(ii);if(y<1900||y>9999)return NU;s=Math.round((Date.UTC(y,m-1,d)-EP)/864e5);}
else s=Math.floor(N(V(a[0])));
if(s<61||s>2958465)return NU;
if(name==='DATE')return s;
const dt=new Date(EP+s*864e5);return name==='YEAR'?dt.getUTCFullYear():name==='MONTH'?dt.getUTCMonth()+1:dt.getUTCDate();}
}
return NM;}
function agg(name,a){const nums=[],isC=name==='COUNT',isT=name==='CONCAT';let text='',cnt=0;
for(const arg of a){const isR=AM(arg);const vs=isR?keys(arg).map(cvNow):[arg];
for(const v of vs){
if(isC){if(isR?typeof v==='number':typeof v==='number'||typeof v==='boolean'||(typeof v==='string'&&!iE(N(v))))cnt++;continue;}
if(isT){text+=T(v);continue;}
if(isR){if(iE(v))return v;if(typeof v==='number')nums.push(v);}
else nums.push(N(v));}}
if(isT)return text;if(isC)return cnt;
let sum=0;for(const x of nums)sum+=x;
if(name==='SUM')return Number.isFinite(sum)?sum:NU;
if(name==='AVERAGE')return nums.length?(Number.isFinite(sum)?sum/nums.length:NU):DV;
return nums.length?(name==='MIN'?Math.min(...nums):Math.max(...nums)):0;}
function EV(cells){
const forms=Object.keys(cells).filter((k)=>cells[k][0]===1);
const isF=(k)=>k in cells&&cells[k][0]===1,cd=(s)=>[s.charCodeAt(0)-65,+s.slice(1)-1];
const edges={},memo={},circ=new Set();
const run=(txt,mode)=>{const sS=S,sP=p;S=txt;p=0;D=mode;const v=bin(1);S=sS;p=sP;D=0;return v;};
for(const k of forms){COL=[];run(cells[k][1],2);
const set=new Set();for(const it of COL){if(typeof it==='string'){if(isF(it))set.add(it);}else for(const fk of forms){const f=cd(fk);if(f[0]>=it[0]&&f[0]<=it[2]&&f[1]>=it[1]&&f[1]<=it[3])set.add(fk);}}
edges[k]=set;}
const reach=(k,x,seen)=>{for(const y of edges[x]){if(y===k)return true;if(!seen.has(y)){seen.add(y);if(reach(k,y,seen))return true;}}return false;};
for(const k of forms)if(reach(k,k,new Set()))circ.add(k);
cvNow=(k)=>{const cell=cells[k];if(!cell)return B;if(cell[0]===0)return cell[1];if(circ.has(k))return CI;
if(!(k in memo)){try{memo[k]=V(run(cell[1],0));}catch(e){if(!iE(e))throw e;memo[k]=e;}}
return memo[k];};
const out=new Map();for(const k of forms)out.set(k,cvNow(k));out.order=forms;return out;}
for(const id of RD(I)){
try{const cells={};
for(const line of FL(J(I,id,'workbook.txt'),'utf8').split('\n')){if(!line)continue;
const t=line.indexOf('\t'),ref=line.slice(0,t).toUpperCase(),ct=line.slice(t+1);
if(ct[0]==='=')cells[ref]=[1,ct.slice(1)];
else if(ct[0]==="'")cells[ref]=[0,ct.slice(1)];
else cells[ref]=[0,ct==='TRUE'?true:ct==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(ct)?+ct:ct];}
const values=EV(cells);MD(J(O,id),{recursive:true});
WF(J(O,id,'values.txt'),values.order.map((r)=>{const v=values.get(r);return r+'\t'+(iE(v)?v.e:v===B?'0':typeof v==='number'?String(v):typeof v==='boolean'?(v?'TRUE':'FALSE'):JSON.stringify(v));}).join('\n')+'\n');
}catch{}}
