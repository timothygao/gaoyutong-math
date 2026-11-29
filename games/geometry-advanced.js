/* 面积侦探 · 原创八题练习卷：答题、订正、草稿、家长核实、家庭云端 */
(()=>{
'use strict';
const questions=ADV_QUESTIONS;
const STORE='gaoyutong-area-advanced-circle-v2',QUIZ_ID='gaoyutong-grade6-math-area-advanced-circle-v2';
const CHILD='高语桐',TERM='2026秋'; // v2新题单独记分，不覆盖原版v1成绩
const SB_URL='https://iqlnwzxmtjjgzisufljd.supabase.co';
const SB_KEY='sb_publishable_jnY3xbWPgPFBd6naW35bXQ_tzZcNOTE';
const $=id=>document.getElementById(id);
function uuid(){if(globalThis.crypto?.randomUUID)return globalThis.crypto.randomUUID();return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const n=Math.random()*16|0;return (c==='x'?n:(n&3|8)).toString(16)})}
function blank(){return {method:null,answer:'',reason:'',hints:0,checks:0,attempts:[],firstCorrect:null,lastCorrect:false,solutionViewed:false,parentApproved:false,lines:[],time:0,started:false,lastFeedback:''}}
function newSession(round){return {id:uuid(),roundNo:round,startedAt:new Date().toISOString(),submittedAt:null,synced:false,records:questions.map(blank)}}
function valid(s){return s&&typeof s.id==='string'&&Array.isArray(s.records)&&s.records.length===questions.length&&s.records.every(r=>r&&Array.isArray(r.attempts))}
function read(){try{const v=JSON.parse(localStorage.getItem(STORE));return v&&valid(v.active)?{active:v.active,history:Array.isArray(v.history)?v.history.filter(valid):[]}:null}catch{return null}}
let data=read()||{active:newSession(1),history:[]};
let index=0,stamp=Date.now(),pen=false,stroke=null,cloud=null,user=null,unlocked=false,cloudBusy=false;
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
function choiceButton(text,i,selected,readOnly){
 const b=document.createElement('button');b.type='button';b.className='choice'+(selected?' selected':'');
 const n=document.createElement('b');n.textContent=i===-2?'＋':String.fromCharCode(65+i);
 const t=document.createElement('span');t.textContent=text;b.append(n,t);
 b.disabled=readOnly;b.onclick=()=>{rec().method=i;rec().lastCorrect=false;rec().parentApproved=false;rec().lastFeedback='';save();renderChoices();renderFeedback();renderNav()};
 return b;
}
function renderChoices(){
 const root=$('methods');root.replaceChildren();const locked=!!active().submittedAt,r=rec(),q=question();
 q.methods.forEach((txt,i)=>root.append(choiceButton(txt,i,r.method===i,locked)));
 root.append(choiceButton('我想到了其他合理方法（填写算式，请家长核对）',-2,r.method===-2,locked));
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
 for(const ln of rec().lines||[]){const a=document.createElementNS(NS,'line');
 for(const [k,v] of Object.entries({x1:ln[0],y1:ln[1],x2:ln[2],y2:ln[3],class:'line-mark'}))a.setAttribute(k,v);layer.append(a)}
 if(stroke){const a=document.createElementNS(NS,'line');
 for(const [k,v] of Object.entries({x1:stroke[0],y1:stroke[1],x2:stroke[2],y2:stroke[3],class:'line-mark'}))a.setAttribute(k,v);layer.append(a)}
 layer.hidden=!pen&&!(rec().lines||[]).length;layer.style.pointerEvents=pen?'auto':'none';
 $('drawToggle').classList.toggle('pen-on',pen);$('drawToggle').textContent=pen?'✓ 结束画线':'✏️ 画辅助线（可选）';
 $('undoDraw').disabled=!!active().submittedAt||!(rec().lines||[]).length;
 $('clearDraw').disabled=!!active().submittedAt||!(rec().lines||[]).length;
}
function pos(ev){const svg=$('drawLayer'),p=svg.createSVGPoint();p.x=ev.clientX;p.y=ev.clientY;const m=svg.getScreenCTM();if(m){const pt=p.matrixTransform(m.inverse());return [Math.max(0,Math.min(360,pt.x)),Math.max(0,Math.min(270,pt.y))]}
 const rect=svg.getBoundingClientRect();return [(ev.clientX-rect.left)*360/rect.width,(ev.clientY-rect.top)*270/rect.height]}
$('drawLayer').addEventListener('pointerdown',ev=>{if(!pen||active().submittedAt)return;ev.preventDefault();const [x,y]=pos(ev);stroke=[x,y,x,y];try{$('drawLayer').setPointerCapture(ev.pointerId)}catch{};renderStrokes()});
$('drawLayer').addEventListener('pointermove',ev=>{if(!stroke)return;ev.preventDefault();const [x,y]=pos(ev);stroke[2]=x;stroke[3]=y;renderStrokes()});
function endStroke(ev){if(!stroke)return;const l=stroke;stroke=null;if(Math.hypot(l[2]-l[0],l[3]-l[1])>=7){rec().lines??=[];rec().lines.push(l.map(x=>+x.toFixed(1)));save()}renderStrokes()}
$('drawLayer').addEventListener('pointerup',endStroke);$('drawLayer').addEventListener('pointercancel',endStroke);
$('drawToggle').onclick=()=>{if(active().submittedAt)return;pen=!pen;renderStrokes()};
$('undoDraw').onclick=()=>{rec().lines.pop();save();renderStrokes()};
$('clearDraw').onclick=()=>{if(!confirm('清除这道题的辅助线草稿？'))return;rec().lines=[];save();renderStrokes()};
function renderFeedback(){
 const f=$('feedback'),r=rec(),q=question();
 if(r.lastFeedback){f.hidden=false;f.className='feedback '+(r.lastCorrect?'ok':'warn');f.textContent=r.lastFeedback}
 else f.hidden=true;
 $('parentApprove').hidden=!(r.checks>0&&r.method===-2&&close(parseNumber(r.answer),q.answer)&&!r.lastCorrect&&!active().submittedAt);
 $('solution').hidden=!r.solutionViewed;$('solution').textContent=r.solutionViewed?'参考解析：'+q.solution:'';
 $('hintBox').hidden=!r.hints;$('hintBox').textContent=r.hints?'提示 '+r.hints+'/'+q.hints.length+'：'+q.hints[r.hints-1]:'';
 $('hint').disabled=!!active().submittedAt||r.hints>=q.hints.length;
 $('check').disabled=!!active().submittedAt;
 $('showSolution').disabled=false;
 $('next').textContent=index===questions.length-1?'查看答题报告':'下一题 →';
}
function load(i){
 tick();index=i;stamp=Date.now();const r=rec(),q=question();r.started=true;
 $('stageLabel').textContent=q.stage+' · 原创几何进阶';
 $('questionNumber').textContent=i+1;$('progressLabel').textContent=(i+1)+' / '+questions.length;
 $('questionTitle').textContent=q.title;$('prompt').textContent=q.prompt;$('answer').value=r.answer||'';
 $('unit').textContent=q.unit;$('reason').value=r.reason||'';
 $('answer').disabled=!!active().submittedAt;$('reason').disabled=!!active().submittedAt;
 $('roundLabel').textContent='第 '+active().roundNo+' 轮'+(active().submittedAt?' · 已交卷':' · 练习中');
 $('checkCount').textContent=r.checks;$('hintCount').textContent=r.hints;
 renderNav();renderChoices();renderFigure();renderFeedback();tick();save();renderReport();
}
$('answer').addEventListener('input',()=>{
 if(active().submittedAt)return;
 rec().answer=$('answer').value;rec().lastCorrect=false;rec().parentApproved=false;rec().lastFeedback='';
 save();renderNav();renderFeedback();
});
$('reason').addEventListener('input',()=>{if(active().submittedAt)return;rec().reason=$('reason').value;save()});
$('hint').onclick=()=>{const r=rec(),q=question();if(active().submittedAt||r.hints>=q.hints.length)return;r.hints++;$('hintCount').textContent=r.hints;save();renderFeedback()};
function checkQuestion(){
 if(active().submittedAt)return;const r=rec(),q=question();
 const v=parseNumber($('answer').value);if(r.method===null){$('feedback').textContent='先选择一种计算思路，或选择“其他合理方法”。';$('feedback').className='feedback warn';$('feedback').hidden=false;return}
 if(!Number.isFinite(v)){$('feedback').textContent='请在结果框填写数字，算式可以写在下面的解释栏。';$('feedback').className='feedback warn';$('feedback').hidden=false;return}
 r.answer=$('answer').value;r.reason=$('reason').value;
 const answerOk=close(v,q.answer),methodOk=r.method===q.correct;
 r.checks++;if(r.firstCorrect===null)r.firstCorrect=answerOk&&methodOk&&!r.solutionViewed&&r.hints===0;
 r.lastCorrect=answerOk&&methodOk;r.parentApproved=false;
 r.attempts.push({at:new Date().toISOString(),method:r.method,answer:r.answer,reason:r.reason,answerCorrect:answerOk,methodCorrect:methodOk,independent:!r.hints&&!r.solutionViewed});
 if(r.lastCorrect)r.lastFeedback='计算结果和方法都正确！'+(r.firstCorrect?'这题首答独立完成。':'订正通过。');
 else if(answerOk&&r.method===-2)r.lastFeedback='数字正确；你的自创算法还需要家长核实。请写清算式后点击“家长核实”。';
 else if(answerOk)r.lastFeedback='计算数字正确，不过选择的计算关系不合适。再检查方法，或者写出另一种合理算式。';
 else if(methodOk)r.lastFeedback='思考方法选对了，但结果还需要检查。看看单位、乘除和多算/少算的部分。';
 else r.lastFeedback='思路和结果都需要再想想。可以先观察原图，必要时查看分步提示。';
 $('checkCount').textContent=r.checks;save();renderFeedback();renderNav();renderReport();
}
$('check').onclick=checkQuestion;
$('parentApprove').onclick=()=>{
 if(active().submittedAt)return;const r=rec(),q=question();
 if(r.method!==-2||!close(parseNumber(r.answer),q.answer))return;
 if((r.reason||'').trim().length<8){alert('请先让孩子写出足够清楚的算式或几何理由，再核实。');$('reason').focus();return}
 if(!confirm('家长已核对：这是一种数学上成立的替代算法，且计算结果正确？确认后将标注为家长核实通过。'))return;
 r.parentApproved=true;r.lastCorrect=true;r.lastFeedback='家长已核实自创算法与结果正确。';
 r.attempts.push({at:new Date().toISOString(),parentApproved:true,method:-2,answer:r.answer,reason:r.reason});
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
 if(!r.checks)return r.answer||r.method!==null?'已填写未检查':'未作答';
 if(r.lastCorrect&&r.parentApproved)return '家长核实正确';
 if(r.lastCorrect&&r.solutionViewed)return '看过解析后订正';
 if(r.lastCorrect&&r.hints)return '提示后正确';
 if(r.lastCorrect&&r.checks>1)return '订正正确';
 if(r.lastCorrect)return '独立首答正确';
 return '尚未订正正确';
}
function makeReport(s,root){
 root.replaceChildren();const t=document.createElement('table'),thead=document.createElement('thead'),tr=document.createElement('tr');
 for(const k of ['题号 / 题目','结果','方法','首答','检查','提示','用时']){const c=document.createElement('th');c.textContent=k;tr.append(c)}
 thead.append(tr);t.append(thead);const tb=document.createElement('tbody');
 s.records.forEach((r,i)=>{const q=questions[i],row=document.createElement('tr');
 const values=[(i+1)+'. '+q.title,resultLabel(r),(r.method===-2?'自创方法':r.method===null?'未选':String.fromCharCode(65+r.method)),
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
 '\n所选方法：'+(r.method===-2?'自创方法':r.method===null?'未选':q.methods[r.method])+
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
      phase:'圆弧阴影进阶实战卷V2',round_no:s.roundNo,total_questions:questions.length,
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