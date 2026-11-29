/* 面积侦探 · 原创八题练习卷：答题、订正、草稿、家长核实、家庭云端 */
(()=>{
'use strict';
const questions=ADV_QUESTIONS;
const STORE='gaoyutong-area-advanced-olympiad-v3',QUIZ_ID='gaoyutong-grade6-math-area-advanced-olympiad-v3';
const CHILD='高语桐',TERM='2026秋'; // V3 独立记录，不覆盖V1/V2任何已答卷数据
const SB_URL='https://iqlnwzxmtjjgzisufljd.supabase.co';
const SB_KEY='sb_publishable_jnY3xbWPgPFBd6naW35bXQ_tzZcNOTE';
const $=id=>document.getElementById(id);
function uuid(){if(globalThis.crypto?.randomUUID)return globalThis.crypto.randomUUID();return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const n=Math.random()*16|0;return (c==='x'?n:(n&3|8)).toString(16)})}
function blank(){return {method:null,answer:'',reason:'',paperWork:false,hints:0,checks:0,attempts:[],firstCorrect:null,lastCorrect:false,solutionViewed:false,parentApproved:false,lines:[],time:0,started:false,lastFeedback:''}}
function newSession(round){return {id:uuid(),roundNo:round,startedAt:new Date().toISOString(),submittedAt:null,synced:false,records:questions.map(blank)}}
function valid(s){return s&&typeof s.id==='string'&&Array.isArray(s.records)&&s.records.length===questions.length&&s.records.every(r=>r&&Array.isArray(r.attempts))}
function read(){try{const v=JSON.parse(localStorage.getItem(STORE));return v&&valid(v.active)?{active:v.active,history:Array.isArray(v.history)?v.history.filter(valid):[]}:null}catch{return null}}
let data=read()||{active:newSession(1),history:[]};
let index=0,stamp=Date.now(),pen=true,stroke=null,cloud=null,user=null,unlocked=false,cloudBusy=false;
let pendingPoint=null, pointerGesture=null, suppressClickUntil=0;
const active=()=>data.active,rec=()=>active().records[index],question=()=>questions[index];
const filled=r=>r.checks>0||!!r.answer||!!r.reason||r.method!==null||r.hints>0||r.lines?.length>0;
function save(){try{localStorage.setItem(STORE,JSON.stringify(data))}catch{$('reportMessage').textContent='本机空间不足，请下载TXT报告留存。'}}
function tick(){const now=Date.now();if(!active().submittedAt&&rec().started)rec().time+=(now-stamp)/1000;stamp=now;const n=Math.floor(rec().time);$('timer').textContent=Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}
setInterval(tick,1000);
setInterval(()=>{if(!active().submittedAt)save()},12000);
document.addEventListener('visibilitychange',()=>{if(document.hidden){tick();save()}});
window.addEventListener('pagehide',()=>{tick();save()});
function formatNumber(n){return Number.isFinite(n)?String(Math.round(n*100)/100):''}
function parseNumber(s){let v=String(s||'').trim().replace(/\s+/g,'').replace(/，/g,'.').replace(/。/g,'.');return v&&/^-?\d+(?:\.\d+)?$/.test(v)?Number(v):NaN}
function close(a,b){return Number.isFinite(a)&&Math.abs(a-b)<=.021}
// 奥数开放题：不再提供答案方向选择，不能靠辨认正确选项过关。
function renderChoices(){ $('methods').replaceChildren(); }
function hasWorking(r){return (r.reason||'').replace(/\s/g,'').length>=8||r.paperWork===true;}
function matchAnswer(value,expected){
 if(typeof expected==='number')return close(parseNumber(value),expected);
 return /^(无法确定|不能确定|条件不足|不确定|无法计算|不能唯一确定|没有唯一答案|不能求出)/.test(String(value||'').replace(/[\s。！!，,]/g,''));
}
function renderNav(){
 const root=$('nav');root.replaceChildren();
 questions.forEach((q,i)=>{const r=active().records[i],b=document.createElement('button');
 b.type='button';b.textContent=(i+1)+(r.lastCorrect?' ✓':r.checks?' ·':'');
 b.className='navbtn'+(i===index?' current':r.lastCorrect?' done':'');
 b.onclick=()=>load(i);root.append(b)});
}
function renderFigure(){
 $('baseDiagram').innerHTML=advancedGeometryFigure(question().figure);
 renderStrokes();
}
function renderStrokes(){
 const layer=$('drawLayer');layer.replaceChildren();const NS='http://www.w3.org/2000/svg';
 const make=(name,attrs)=>{const el=document.createElementNS(NS,name);for(const [key,val] of Object.entries(attrs))el.setAttribute(key,String(val));return el};
 // An explicit transparent SVG rectangle is crucial for taps in unpainted areas,
 // particularly in iOS Safari where empty transparent SVGs can fail hit testing.
 layer.append(make('rect',{x:0,y:0,width:360,height:270,fill:'transparent',class:'draw-hit','pointer-events':'all'}));
 for(const [i,ln] of (rec().lines||[]).entries()){
   layer.append(make('line',{x1:ln[0],y1:ln[1],x2:ln[2],y2:ln[3],class:'line-mark'}));
   if(pen&&!active().submittedAt){
     for(const end of [0,1]){
       const circle=make('circle',{cx:ln[end*2],cy:ln[end*2+1],r:12,class:'line-handle',
         'data-line':i,'data-end':end});
       layer.append(circle);
     }
   }
 }
 if(stroke)layer.append(make('line',{x1:stroke[0],y1:stroke[1],x2:stroke[2],y2:stroke[3],class:'line-preview'}));
 if(pendingPoint){
   layer.append(make('circle',{cx:pendingPoint[0],cy:pendingPoint[1],r:6,class:'pending-anchor'}));
 }
 layer.hidden=!pen&&!(rec().lines||[]).length;
 layer.style.pointerEvents=pen&&!active().submittedAt?'auto':'none';
 $('drawToggle').classList.toggle('pen-on',pen);
 $('drawToggle').textContent=pen?'✏️ 画线已开启':'✏️ 点击开启画线';
 $('undoDraw').disabled=!!active().submittedAt||!(rec().lines||[]).length&&!pendingPoint;
 $('clearDraw').disabled=!!active().submittedAt||!(rec().lines||[]).length&&!pendingPoint;
 const count=(rec().lines||[]).length;
 $('drawStatus').textContent=active().submittedAt?'已交卷：辅助线作为原始草稿保留。':
 !pen?'辅助线暂时关闭；点击“开启画线”即可继续。':
 pendingPoint?'已确定起点，请再点终点，或按住拖出一条线。':
 '画线已开启：点击两次成线，也可手指拖动。端点可拖动调整。当前有 '+count+' 条辅助线。';
}
function rawPos(ev){
 const svg=$('drawLayer'),p=svg.createSVGPoint();p.x=ev.clientX;p.y=ev.clientY;
 const m=svg.getScreenCTM();if(m){const pt=p.matrixTransform(m.inverse());return [Math.max(3,Math.min(357,pt.x)),Math.max(3,Math.min(267,pt.y))]}
 const r=svg.getBoundingClientRect();return [Math.max(3,Math.min(357,(ev.clientX-r.left)*360/r.width)),Math.max(3,Math.min(267,(ev.clientY-r.top)*270/r.height))]
}
function drawPos(ev){
 const v=rawPos(ev);
 let closest=null,distance=Infinity;
 for(const l of rec().lines||[])for(let k=0;k<4;k+=2){
  const d=Math.hypot(l[k]-v[0],l[k+1]-v[1]);if(d<distance){distance=d;closest=[l[k],l[k+1]];}
 }
 if(closest&&distance<12)return closest;
 return v.map(x=>Math.round(x/2)*2);
}
function addLine(a,b){
 if(Math.hypot(a[0]-b[0],a[1]-b[1])<5)return false;
 const l=[...a,...b].map(x=>Math.round(x*10)/10);
 rec().lines??=[];rec().lines.push(l);save();return true;
}
$('drawLayer').addEventListener('pointerdown',ev=>{
 if(!pen||active().submittedAt)return;
 ev.preventDefault();
 const lineNumber=ev.target.getAttribute?.('data-line');
 const endNumber=ev.target.getAttribute?.('data-end');
 if(lineNumber!==null&&lineNumber!==undefined&&endNumber!==null&&endNumber!==undefined){
   pointerGesture={type:'endpoint',index:Number(lineNumber),end:Number(endNumber),pointerId:ev.pointerId,
      original:rec().lines[Number(lineNumber)]?.slice(),start:[ev.clientX,ev.clientY],dragged:false};
 }else{
   const xy=drawPos(ev);
   pointerGesture={type:'line',start:xy,pointerId:ev.pointerId,
     screen:[ev.clientX,ev.clientY],dragged:false};
 }
 try{$('drawLayer').setPointerCapture(ev.pointerId)}catch{}
});
$('drawLayer').addEventListener('pointermove',ev=>{
 const g=pointerGesture;
 if(!g||g.pointerId!==ev.pointerId||!pen||active().submittedAt)return;
 const screenDistance=Math.hypot(ev.clientX-(g.screen?.[0]??g.start[0]),ev.clientY-(g.screen?.[1]??g.start[1]));
 if(screenDistance<7&&!g.dragged)return;
 g.dragged=true;
 const xy=drawPos(ev);
 if(g.type==='endpoint'){
   const ln=rec().lines?.[g.index];if(!ln)return;
   ln[g.end*2]=xy[0];ln[g.end*2+1]=xy[1];
 }else{
   const start=pendingPoint||g.start;stroke=[start[0],start[1],xy[0],xy[1]];
 }
 renderStrokes();
});
function tapPoint(xy){
 if(!pen||active().submittedAt)return;
 if(!pendingPoint){pendingPoint=xy;renderStrokes();return}
 if(!addLine(pendingPoint,xy))pendingPoint=xy;
 else pendingPoint=null;
 renderStrokes();
}
function finishPointer(ev,cancel=false){
 const g=pointerGesture;if(!g||g.pointerId!==ev.pointerId)return;
 pointerGesture=null;
 try{$('drawLayer').releasePointerCapture(ev.pointerId)}catch{}
 // Handle the tap on POINTER UP directly. Depending on iOS/webview configuration
 // preventDefault + pointer capture may suppress the subsequent synthetic click.
 if(g.type==='endpoint'){
   if(g.dragged){save();suppressClickUntil=Date.now()+650}
   else if(!cancel&&g.original){
     const n=g.end*2;
     tapPoint([g.original[n],g.original[n+1]]);
     suppressClickUntil=Date.now()+650;
   }
 }else if(g.dragged){
   const st=stroke;stroke=null;pendingPoint=null;
   if(!cancel&&st)addLine(st.slice(0,2),st.slice(2,4));
   suppressClickUntil=Date.now()+650;
 }else if(!cancel){
   tapPoint(g.start);
   suppressClickUntil=Date.now()+650;
 }
 renderStrokes();
}
$('drawLayer').addEventListener('pointerup',ev=>finishPointer(ev));
$('drawLayer').addEventListener('pointercancel',ev=>finishPointer(ev,true));
$('drawLayer').addEventListener('click',ev=>{
 // Legacy fallback for keyboard/old browsers with click but without pointer events.
 if(!pen||active().submittedAt||Date.now()<suppressClickUntil)return;
 if(ev.target.hasAttribute?.('data-line'))return;
 tapPoint(drawPos(ev));
});
$('drawToggle').onclick=()=>{if(active().submittedAt)return;pen=!pen;stroke=null;pendingPoint=null;pointerGesture=null;renderStrokes()};
$('undoDraw').onclick=()=>{
 if(pendingPoint){pendingPoint=null}else rec().lines.pop();
 save();renderStrokes();
};
$('clearDraw').onclick=()=>{
 if(!rec().lines?.length){pendingPoint=null;renderStrokes();return}
 if(!confirm('清除本题全部辅助线草稿？'))return;
 pendingPoint=null;rec().lines=[];save();renderStrokes();
};
function renderFeedback(){
 const f=$('feedback'),r=rec(),q=question();
 if(r.lastFeedback){f.hidden=false;f.className='feedback '+(r.lastCorrect?'ok':'warn');f.textContent=r.lastFeedback}
 else f.hidden=true;
 $('parentApprove').hidden=!(r.checks>0&&r.lastCorrect&&!r.parentApproved&&hasWorking(r)&&!active().submittedAt);
 $('solution').hidden=!r.solutionViewed;$('solution').textContent=r.solutionViewed?'参考解析：'+q.solution:'';
 $('hintBox').hidden=!r.hints;$('hintBox').textContent=r.hints?'提示 '+r.hints+'/'+q.hints.length+'：'+q.hints[r.hints-1]:'';
 $('hint').disabled=!!active().submittedAt||r.hints>=q.hints.length;
 $('check').disabled=!!active().submittedAt;
 $('showSolution').disabled=false;
 $('next').textContent=index===questions.length-1?'查看答题报告':'下一题 →';
}
function load(i){
 tick();index=i;stamp=Date.now();pendingPoint=null;stroke=null;pointerGesture=null;pen=true;const r=rec(),q=question();r.started=true;
 $('stageLabel').textContent=q.stage+' · 原创几何进阶';
 $('questionNumber').textContent=i+1;$('progressLabel').textContent=(i+1)+' / '+questions.length;
 $('questionTitle').textContent=q.title;$('prompt').textContent=q.prompt;$('answer').value=r.answer||'';
 $('unit').textContent=q.unit;$('reason').value=r.reason||'';$('paperWork').checked=!!r.paperWork;
 $('answer').disabled=!!active().submittedAt;$('reason').disabled=!!active().submittedAt;$('paperWork').disabled=!!active().submittedAt;
 $('roundLabel').textContent='第 '+active().roundNo+' 轮'+(active().submittedAt?' · 已交卷':' · 练习中');
 $('checkCount').textContent=r.checks;$('hintCount').textContent=r.hints;
 renderNav();renderChoices();renderFigure();renderFeedback();tick();save();renderReport();
}
$('answer').addEventListener('input',()=>{
 if(active().submittedAt)return;
 rec().answer=$('answer').value;rec().lastCorrect=false;rec().parentApproved=false;rec().lastFeedback='';
 save();renderNav();renderFeedback();
});
$('reason').addEventListener('input',()=>{if(active().submittedAt)return;rec().reason=$('reason').value;rec().parentApproved=false;save();renderFeedback()});
$('paperWork').addEventListener('change',()=>{if(active().submittedAt)return;rec().paperWork=$('paperWork').checked;rec().parentApproved=false;save();renderFeedback()});
$('hint').onclick=()=>{const r=rec(),q=question();if(active().submittedAt||r.hints>=q.hints.length)return;r.hints++;$('hintCount').textContent=r.hints;save();renderFeedback()};
function checkQuestion(){
 if(active().submittedAt)return;
 const r=rec(),q=question();
 const raw=$('answer').value.trim();
 if(!raw){$('feedback').textContent='请先写出答案；如果条件不足，也可以填“无法确定”。';$('feedback').className='feedback warn';$('feedback').hidden=false;return}
 r.answer=raw;r.reason=$('reason').value;r.paperWork=$('paperWork').checked;
 const answerOk=matchAnswer(raw,q.answer);
 const working=hasWorking(r);
 r.checks++;
 if(r.firstCorrect===null)r.firstCorrect=answerOk&&!r.solutionViewed&&r.hints===0&&working;
 r.lastCorrect=answerOk;r.parentApproved=false;
 r.attempts.push({at:new Date().toISOString(),answer:r.answer,reason:r.reason,paperWork:r.paperWork,
    answerCorrect:answerOk,workSubmitted:working,independent:!r.hints&&!r.solutionViewed});
 if(answerOk&&working)r.lastFeedback=(typeof q.answer==='string'?'判断与标准答案一致。':'结果正确。')+
   '真正的难点在推导过程，建议请家长核对算式与理由。';
 else if(answerOk)r.lastFeedback='结果正确，但还没有交代你是怎么得出的；请补上算式/说明，或勾选已在纸上列式。本题暂不算完整独立首答。';
 else r.lastFeedback='暂时未通过。不要只改数字，先检查自己找的图形关系。可以保留这次的推理并继续订正。';
 $('checkCount').textContent=r.checks;save();renderFeedback();renderNav();renderReport();
}
$('check').onclick=checkQuestion;
$('parentApprove').onclick=()=>{
 if(active().submittedAt)return;const r=rec(),q=question();
 if(!r.lastCorrect||!hasWorking(r))return;
 if(!confirm('家长已检查孩子的真实推导或纸上算式，确认关系成立、答案正确？这项核实会单独记录，不能由系统自动代替。'))return;
 r.parentApproved=true;r.lastFeedback='家长已经核实推导过程成立，结果正确。';
 r.attempts.push({at:new Date().toISOString(),parentApproved:true,answer:r.answer,reason:r.reason,paperWork:r.paperWork});
 save();renderFeedback();renderNav();renderReport();
};
$('showSolution').onclick=()=>{
 const r=rec();if(!r.solutionViewed&&!active().submittedAt&&!confirm('提前查看完整解析会被记录为“看过答案”，以后订正不计独立首答。确定查看吗？'))return;
 r.solutionViewed=true;save();renderFeedback();
};
$('next').onclick=()=>{if(index<questions.length-1)load(index+1);else{$('report').scrollIntoView({behavior:'smooth'})}};
function grade(s){
 const tried=s.records.filter(r=>r.checks>0).length,first=s.records.filter(r=>r.firstCorrect===true).length;
 const final=s.records.filter(r=>r.lastCorrect===true).length,hints=s.records.reduce((t,r)=>t+(r.hints||0),0);
 const reviewed=s.records.filter(r=>r.parentApproved).length;
 return {tried,first,final,hints,reviewed,percent:Math.round(final/questions.length*1000)/10};
}
function resultLabel(r){
 if(!r.checks)return r.answer?'已填写未检查':'未作答';
 if(r.lastCorrect&&r.parentApproved)return '家长核实推导正确';
 if(r.lastCorrect&&!hasWorking(r))return '数字正确，缺算式';
 if(r.lastCorrect&&r.solutionViewed)return '看过解析后订正';
 if(r.lastCorrect&&r.hints)return '提示后正确';
 if(r.lastCorrect&&r.checks>1)return '订正正确';
 if(r.lastCorrect)return '结果正确，推导待核对';
 return '尚未订正正确';
}
function makeReport(s,root){
 root.replaceChildren();const t=document.createElement('table'),thead=document.createElement('thead'),tr=document.createElement('tr');
 for(const k of ['题号 / 题目','结果','解题依据','首答','检查','提示','用时']){const c=document.createElement('th');c.textContent=k;tr.append(c)}
 thead.append(tr);t.append(thead);const tb=document.createElement('tbody');
 s.records.forEach((r,i)=>{const q=questions[i],row=document.createElement('tr');
 const values=[(i+1)+'. '+q.title,resultLabel(r),(r.reason||'').trim().slice(0,32)||(r.paperWork?'纸上列式':'未提交'),
 r.firstCorrect===null?'未检查':r.firstCorrect?'对':'需要订正',String(r.checks),String(r.hints),Math.round(r.time)+'秒'];
 for(const v of values){const cell=document.createElement('td');cell.textContent=v;row.append(cell)}tb.append(row)});
 t.append(tb);root.append(t);
}
function renderReport(){
 const g=grade(active());
 $('roundSummary').textContent=active().submittedAt?'已交卷 · '+g.final+'/8正确':'练习中 · '+g.final+'/8正确';
 $('reportMessage').textContent='已检查 '+g.tried+'/8题；独立无提示首答对 '+g.first+'题；当前订正正确 '+g.final+'题；共用提示 '+g.hints+'次。';
 $('reportMessage').className='feedback';
 $('submit').disabled=!!active().submittedAt;$('newRound').disabled=false;
 makeReport(active(),$('reportTable'));renderHistoryOptions();
}
function renderHistoryOptions(){
 const el=$('historySelect'),old=el.value;el.replaceChildren();
 for(const s of [active(),...data.history]){
  const o=document.createElement('option');o.value=s.id;const g=grade(s);
  o.textContent='第'+s.roundNo+'轮 · '+(s.submittedAt?'已交卷':'草稿')+' · '+g.final+'/8 · '+s.startedAt.slice(0,10);el.append(o);
 }
 if([...el.options].some(o=>o.value===old))el.value=old;
}
$('submit').onclick=()=>{
 if(active().submittedAt)return;tick();
 const n=grade(active()).tried;
 if(!n){alert('至少做完并检查一道题后才能交卷。');return}
 const pending=active().records.filter(r=>r.answer&&r.checks===0).length;
 if(!confirm('本轮检查 '+n+'/8题，'+(pending?pending+'题填写后未检查。':'')+'确认交卷？未做题会标记“未作答”，不会被当作错题训练记录。'))return;
 active().submittedAt=new Date().toISOString();save();load(index);
 $('reportMessage').textContent='交卷完成，已保存本机。请解锁家庭档案并同步本轮成绩；历史轮次不会覆盖。';
 if(unlocked)syncCloud();
};
$('newRound').onclick=()=>{
 tick();
 if(!confirm('开启新的练习轮次？这轮的答题草稿与报告会保留在本机历史中，不会被删除。'))return;
 const previous=JSON.parse(JSON.stringify(active()));data.history.unshift(previous);
 data.active=newSession(previous.roundNo+1);index=0;stamp=Date.now();pen=false;save();load(0);
 $('reportMessage').textContent='新一轮已开始；旧轮次保留在历史记录中。';
};
$('openHistory').onclick=()=>{
 const id=$('historySelect').value,s=[active(),...data.history].find(x=>x.id===id);if(!s)return;
 let panel=$('historyDetails');if(!panel){panel=document.createElement('div');panel.id='historyDetails';panel.className='scroll';$('report').append(panel)}
 panel.replaceChildren();const h=document.createElement('h3');const g=grade(s);h.textContent='第'+s.roundNo+'轮详情 · '+g.final+'/8 · '+(s.submittedAt?'已交卷':'未交卷');panel.append(h);
 makeReport(s,panel);
};
$('download').onclick=()=>{
 tick();const s=active(),g=grade(s);
 let txt='高语桐｜原创几何面积进阶实战卷｜第'+s.roundNo+'轮\n开始：'+s.startedAt+
 '\n交卷：'+(s.submittedAt||'尚未交卷')+'\n独立首答正确：'+g.first+'/8；订正后正确：'+g.final+'/8；提示次数：'+g.hints+'\n\n';
 questions.forEach((q,i)=>{const r=s.records[i];
 txt+=(i+1)+'. '+q.title+'\n题目：'+q.prompt+'\n结果状态：'+resultLabel(r)+'\n孩子的结果：'+(r.answer||'未填写')+' '+q.unit+
 '\n解题方式：开放列式'+(r.paperWork?'（已在纸上列式）':'')+
 '\n算式与解释：'+(r.reason||'未填写')+'\n检查：'+r.checks+'；提示：'+r.hints+'；用时：'+Math.round(r.time)+'秒'+
 '\n首答独立正确：'+(r.firstCorrect===null?'未检查':r.firstCorrect?'是':'否')+
 '\n看过解析：'+(r.solutionViewed?'是':'否')+'；家长核实：'+(r.parentApproved?'是':'否')+
 '\n答题过程：'+JSON.stringify(r.attempts)+'\n辅助线草稿：'+JSON.stringify(r.lines)+'\n\n'});
 const url=URL.createObjectURL(new Blob(['\ufeff',txt],{type:'text/plain;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='高语桐-面积侦探-第'+s.roundNo+'轮.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
};
const cloudStatus=t=>$('cloudStatus').textContent=t;
async function connectCloud(){
 if(!window.supabase)await new Promise((resolve,reject)=>{const tag=document.createElement('script');tag.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.118.0';tag.onload=resolve;tag.onerror=()=>reject(Error('云端组件未加载，请检查网络'));document.head.append(tag)});
 if(!cloud)cloud=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true}});
 let r=await cloud.auth.getSession();if(r.error)throw r.error;
 if(!r.data.session){r=await cloud.auth.signInAnonymously();if(r.error)throw r.error}
 const u=await cloud.auth.getUser();if(u.error||!u.data.user)throw u.error||Error('未得到登录身份');user=u.data.user;
 const a=await cloud.from('family_access').select('user_id').eq('user_id',user.id).maybeSingle();
 if(a.error)throw a.error;unlocked=!!a.data;
 cloudStatus(unlocked?'家庭档案已解锁。':'云端连接成功，请输入家庭暗号解锁。');
}
$('unlock').onclick=async()=>{
 if(cloudBusy)return;cloudBusy=true;
 try{await connectCloud();
  if(!unlocked){
   const pass=$('familyPass').value.trim();if(!pass)throw Error('请填写原家庭暗号');
   const r=await cloud.functions.invoke('unlock-family',{body:{passphrase:pass}});
   if(r.error)throw r.error;
   const v=await cloud.from('family_access').select('user_id').eq('user_id',user.id).maybeSingle();
   if(v.error)throw v.error;if(!v.data)throw Error('暗号未验证成功');
   unlocked=true;$('familyPass').value='';
  }
  cloudStatus('家庭档案已解锁，接下来同步已交卷记录。');
 }catch(e){cloudStatus('解锁失败：'+e.message+'。本机成绩不会丢失。')}finally{cloudBusy=false}
 if(unlocked)await syncCloud();
};
async function syncCloud(){
 if(cloudBusy)return;cloudBusy=true;
 try{
  if(!cloud||!user)await connectCloud();
  if(!unlocked)throw Error('先解锁家庭档案');
  let done=0;
  for(const s of [active(),...data.history]){
   if(!s.submittedAt||s.synced)continue;
   let r=await cloud.from('quiz_attempts_secure').select('id').eq('id',s.id).maybeSingle();if(r.error)throw r.error;
   const g=grade(s);
   if(!r.data){
    r=await cloud.from('quiz_attempts_secure').insert({
      id:s.id,created_by:user.id,child_name:CHILD,quiz_id:QUIZ_ID,semester:TERM,
      phase:'圆与曲边等积奥数挑战卷V3',round_no:s.roundNo,total_questions:questions.length,
      correct_questions:g.final,score:g.percent,completed_at:s.submittedAt
    });if(r.error)throw r.error;
   }
   for(let i=0;i<questions.length;i++){
    const q=questions[i],ans=s.records[i],type='area_advanced|'+q.id;
    let v=await cloud.from('quiz_item_results_secure').select('id')
      .eq('attempt_id',s.id).eq('question_type',type).limit(1);
    if(v.error)throw v.error;
    if(!(v.data||[]).length){
      v=await cloud.from('quiz_item_results_secure').insert({
        attempt_id:s.id,created_by:user.id,child_name:CHILD,semester:TERM,
        correct_char:q.id,expected_word:q.title,question_type:type,
        given_answer:JSON.stringify({quizId:QUIZ_ID,sessionId:s.id,roundNo:s.roundNo,
          startedAt:s.startedAt,submittedAt:s.submittedAt,questionId:q.id,record:ans}),
        is_correct:ans.lastCorrect===true,answered_at:s.submittedAt
      });if(v.error)throw v.error;
    }
   }
   const verify=await cloud.from('quiz_item_results_secure').select('question_type').eq('attempt_id',s.id)
     .like('question_type','area_advanced|%').limit(20);
   if(verify.error||new Set((verify.data||[]).map(v=>v.question_type)).size!==questions.length)throw verify.error||Error('云端题目数尚未完整');
   s.synced=true;done++;save();
  }
  cloudStatus('同步完成：新增 '+done+' 份整卷记录；已同步的历史不会重复保存。');
 }catch(e){cloudStatus('同步未完成：'+e.message+'。本机报告已保留，可稍后重试。')}finally{cloudBusy=false}
}
$('sync').onclick=syncCloud;
$('restore').onclick=async()=>{
 if(cloudBusy)return;cloudBusy=true;
 try{
  if(!cloud||!user)await connectCloud();if(!unlocked)throw Error('请先输入家庭暗号解锁');
  const r=await cloud.from('quiz_attempts_secure').select('id,completed_at,round_no')
    .eq('quiz_id',QUIZ_ID).eq('child_name',CHILD).order('completed_at',{ascending:false}).limit(100);
  if(r.error)throw r.error;
  const known=new Set([active().id,...data.history.map(s=>s.id)]),incoming=(r.data||[]).filter(s=>!known.has(s.id));
  let recovered=0;
  for(const a of incoming){
   const v=await cloud.from('quiz_item_results_secure').select('question_type,given_answer').eq('attempt_id',a.id).limit(20);
   if(v.error)throw v.error;const mapped=new Map();
   for(const row of v.data||[]){
    try{const item=JSON.parse(row.given_answer);if(item.quizId===QUIZ_ID&&questions.some(q=>q.id===item.questionId))mapped.set(item.questionId,item)}catch{}
   }
   if(!mapped.size)continue;
   const first=[...mapped.values()][0];
   const sess={id:a.id,roundNo:a.round_no||first.roundNo||1,
     startedAt:first.startedAt||a.completed_at,submittedAt:a.completed_at,synced:true,
     records:questions.map(q=>mapped.get(q.id)?.record||blank())};
   if(valid(sess)){data.history.push(sess);recovered++}
  }
  save();renderReport();
  cloudStatus('已恢复 '+recovered+' 份云端历史；当前正在完成的试卷未被覆盖。');
 }catch(e){cloudStatus('恢复失败：'+e.message+'。本机记录未改变。')}finally{cloudBusy=false}
};
load(0);
cloudStatus('本机自动保存已启用；家庭云端需联网并解锁后同步。');
})();