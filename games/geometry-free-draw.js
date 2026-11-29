/* 几何造图局 · 自由找点和构造扩展。随 HTML 内联发布，离线仍可运行。 */
function installGeometryFreeDraw(){
  let tool='line', moving=null, moved=false, suppressClickUntil=0;
  const oldFinish=finish, oldRecord=geoRecord, oldTemplate=geoTemplate;
  const originalStatus=status;
  function freeState(){
    const s=S(),l=L();
    if(s._freeMigrated)return s;
    if(s.passed&&!Array.isArray(s.points))s._legacyCompleted=true;
    s.points??=[];s.segments??=[];s.undoStack??=[];
    if(!s.points.length&&Array.isArray(s.edges)&&s.edges.length){
      for(const edge of s.edges){
        if(typeof edge!=='string'||edge.length!==2)continue;
        const pair=[];
        for(const letter of edge){
          const xy=l.pts[letter];if(!xy)continue;
          let p=s.points.find(p=>p.legacy===letter);
          if(!p){p={id:'p'+s.points.length,x:xy[0],y:xy[1],legacy:letter};s.points.push(p);}
          pair.push(p.id);
        }
        if(pair.length===2)s.segments.push(pair);
      }
    }
    s._freeMigrated=true;s.selected=null;return s;
  }
  function pid(){const s=freeState();return 'p'+(Math.max(-1,...s.points.map(p=>Number(String(p.id).slice(1))||0))+1);}
  function point(id){return freeState().points.find(p=>p.id===id);}
  function snap(ev){
    const svg=$('svg'),p=svg.createSVGPoint();p.x=ev.clientX;p.y=ev.clientY;
    const m=svg.getScreenCTM();let x,y;
    if(m){const out=p.matrixTransform(m.inverse());x=out.x;y=out.y;}
    else {const box=svg.getBoundingClientRect();x=(ev.clientX-box.left)*360/box.width;y=(ev.clientY-box.top)*270/box.height;}
    x=Math.max(5,Math.min(355,x));y=Math.max(5,Math.min(265,y));
    // 不提前显示关键点；只有孩子已点到附近时，给予轻微的容错吸附。
    if($('snapGrid').checked){
      let nearest=null, distance=Infinity;
      for(const target of Object.values(L().pts)){
        const d=Math.hypot(x-target[0],y-target[1]);
        if(d<distance){distance=d;nearest=target;}
      }
      if(nearest&&distance<=13)return [nearest[0],nearest[1]];
    }
    const unit=$('snapGrid').checked?5:0;
    return unit?[Math.round(x/unit)*unit,Math.round(y/unit)*unit]:[+x.toFixed(1),+y.toFixed(1)];
  }
  function markUndo(){
    const s=freeState();s.undoStack??=[];
    s.undoStack.push(JSON.stringify({points:s.points,segments:s.segments,selected:s.selected}));
    if(s.undoStack.length>60)s.undoStack.shift();
  }
  function put(xy){
    const s=freeState();let old=s.points.find(p=>Math.hypot(p.x-xy[0],p.y-xy[1])<16);
    if(old)return old.id;
    markUndo();const id=pid();s.points.push({id,x:xy[0],y:xy[1]});return id;
  }
  function select(id){
    const s=freeState();if(s.drawOK)return;
    if(tool!=='line'){s.selected=id;draw();return;}
    if(s.selected===id){s.selected=null;draw();return;}
    if(!s.selected){s.selected=id;draw();return;}
    if(!s.segments.some(e=>e.includes(s.selected)&&e.includes(id))){
      markUndo();s.segments.push([s.selected,id]);
    }
    s.selected=null;draw();
  }
  function mode(next){
    tool=next;freeState().selected=null;
    for(const [n,id] of [['point','toolPoint'],['line','toolLine'],['move','toolMove']]){
      $(id).classList.toggle('active',n===tool);$(id).setAttribute('aria-pressed',String(n===tool));
    }
    draw();
  }
  function edgeMatches(){
    const s=freeState(),l=L();
    const nearest=id=>{
      const p=point(id);if(!p)return null;
      let best=null,d=Infinity;
      for(const [name,xy] of Object.entries(l.pts)){
        const delta=Math.hypot(p.x-xy[0],p.y-xy[1]);
        if(delta<d){d=delta;best=name;}
      }
      return d<=17?best:null;
    };
    const edges=s.segments.map(([a,b])=>{const x=nearest(a),y=nearest(b);return x&&y&&x!==y?key(x,y):null;});
    if(edges.some(x=>!x)||new Set(edges).size!==edges.length)return {match:null,partial:false};
    return {match:l.solutions.find(sol=>sol.edges.length===edges.length&&sol.edges.every(x=>edges.includes(x))),
      partial:l.solutions.some(sol=>edges.every(x=>sol.edges.includes(x)))};
  }
  draw=function(){
    const svg=$('svg'),l=L(),s=freeState();svg.replaceChildren();
    for(let x=10;x<360;x+=20)for(let y=10;y<270;y+=20)
      svg.append(svgEl('circle',{cx:x,cy:y,r:1.5,class:'grid-mark'}));
    for(const d of l.shade||[])svg.append(svgEl('path',{d,class:'shade'}));
    for(const d of l.base)svg.append(svgEl('path',{d,class:'base'}));
    for(const [a,b] of s.segments){
      const p=point(a),q=point(b);if(!p||!q)continue;
      svg.append(svgEl('line',{x1:p.x,y1:p.y,x2:q.x,y2:q.y,class:'user-segment'+(s.drawOK?' accepted':'')}));
    }
    if(s.hints>=2){
      for(const [n,xy] of Object.entries(l.pts)){
        svg.append(svgEl('circle',{cx:xy[0],cy:xy[1],r:7,class:'hint-point'}));
        if(s.hints>=l.hints.length){
          const t=svgEl('text',{x:xy[0]+8,y:xy[1]-8,class:'hint-label'});t.textContent=n;svg.append(t);
        }
      }
    }
    for(const [i,p] of s.points.entries()){
      const g=svgEl('g',{'data-free-id':p.id,role:'button',tabindex:s.drawOK?-1:0,'aria-label':'自己放置的第'+(i+1)+'个点'});
      g.append(svgEl('circle',{cx:p.x,cy:p.y,r:21,class:'node-touch'}));
      g.append(svgEl('circle',{cx:p.x,cy:p.y,r:6.5,class:'user-node'+(s.selected===p.id?' hot':'')}));
      const t=svgEl('text',{x:p.x+8,y:p.y-9,class:'user-label'});t.textContent=i+1;g.append(t);
      g.addEventListener('click',ev=>{ev.stopPropagation();if(!moving&&Date.now()>=suppressClickUntil)select(p.id);});
      g.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();select(p.id);}});
      g.addEventListener('pointerdown',ev=>{
        if(s.drawOK)return;
        // 所有模式都可按住现有点直接拖动，不再需要先切到“移动点”。
        ev.stopPropagation();
        moving={id:p.id,pointerId:ev.pointerId,startX:ev.clientX,startY:ev.clientY,drag:false};
        moved=false;
      });
      svg.append(g);
    }
    $('selection').textContent=s.drawOK?'构造已通过。':
      tool==='point'?'单独放点：点击图上任意位置，放好后可直接拖动调整。':
      s.selected?'第一端已经选好，请点第二个位置；点偏了可以拖动修正。':'画线：在想要的位置点一下，再点第二下就连成线。点偏了直接拖动圆点。';
    $('undo').disabled=s.drawOK||!(s.undoStack?.length);
    $('clear').disabled=s.drawOK||!s.segments.length;
    $('clearAll').disabled=s.drawOK||!(s.points.length||s.segments.length);
    $('check').disabled=s.drawOK;
    $('parentReview').hidden=s.drawOK||!(s.segments.length&&s.tries>0);
  };
  function accept(match,manual=false){
    const s=freeState(),l=L();
    if(l.multi){
      const type=manual?'parent-'+s.methods.length:match.type;
      if(!manual&&s.methods.some(m=>m.type===type)){message('这与刚才还是同一类分法，再换一种。','warn');return;}
      if(manual&&s.methods.length&&!confirm('家长确认这是与第一次不同类型的分法吗？'))return;
      s.methods.push({type,label:manual?'家长核实的分法':match.label,
        points:s.points.map(p=>({...p})),segments:s.segments.map(e=>e.slice()),parentVerified:manual});
      if(s.methods.length<2){
        s.points=[];s.segments=[];s.selected=null;s.undoStack=[];
        message('第一种分法成立。现在自己找点，试着构造另一种！','ok');
        draw();geoSave();return;
      }
    }
    s.drawOK=true;s.selected=null;s.reviewMode=manual?'家长确认':'系统检查';
    draw();
    if(l.reason&&!manual){
      message('几何构造位置符合要求，请继续分析面积关系。','ok');showReason();
    }else{
      message(manual?'家长核实的合理画法已记录。':l.multi?'两种分法都成立！':'你自己找点构造成功！','ok');
      finish();
    }
    geoSave();
  }
  check=function(){
    const s=freeState();if(s.drawOK)return;
    s.tries++;
    s.attemptLog.push(JSON.stringify({points:s.points.map(p=>[p.x,p.y]),segments:s.segments.map(x=>x.slice())}));
    stats();
    if(!s.segments.length){message('请先放点并连出辅助线，再检查。','warn');return;}
    const m=edgeMatches();
    if(m.match){accept(m.match);return;}
    message(m.partial?'这组辅助线可能还缺一部分。想想需要补上什么，也可以提出新构造由家长核实。':
      '系统暂时无法识别这组画法，不代表一定错误。可以继续修改，或解释自己的方案请家长核对。','warn');
    draw();geoSave();
  };
  finish=function(){oldFinish();geoSave();geoAutoSync();};
  status=function(s){return s.reviewMode==='家长确认'&&s.passed?'家长核实通过':originalStatus(s);};
  geoRecord=function(s){
    const r=oldRecord(s);
    if(s._legacyCompleted)return r;
    return {...r,points:(s.points||[]).map(p=>({...p})),segments:(s.segments||[]).map(e=>e.slice()),
      reviewMode:s.reviewMode||'',independentCreation:true};
  };
  geoTemplate=function(){return oldTemplate().map(s=>({...s,points:[],segments:[],reviewMode:'',_freeMigrated:true}));};
  geoProgress=function(sess){return (sess.levels||[]).some(s=>s.passed||s.tries||s.hints||s.note||
    (s.edges||[]).length||(s.points||[]).length||(s.segments||[]).length||s.time>10);};
  load=function(i){
    tick();index=i;const l=L(),s=freeState();s.started=true;stamp=Date.now();moving=null;
    $('level').textContent=l.group+' / '+(i+1)+' OF '+levels.length;
    $('title').textContent=l.name;$('task').textContent=l.task;$('sideTask').textContent=l.side;
    $('hintText').hidden=!s.hints;$('hintText').textContent=s.hints?l.hints[s.hints-1]:'';
    $('hintBtn').disabled=s.hints>=l.hints.length||s.passed;
    $('reflection').hidden=!s.passed;$('reflectionText').textContent=l.reflection;
    $('note').value=s.note||'';$('constructExplain').value=s.note||'';
    $('next').disabled=!s.passed;$('next').textContent=i===levels.length-1?'查看本次练习记录':'下一关';
    message(s.lastMsg||'先自己找点，再连接辅助线。',s.lastKind||'');
    stats();renderNav();mode('line');showReason();tick();
  };
  $('svg').addEventListener('click',ev=>{
    if(Date.now()<suppressClickUntil||S().drawOK||tool==='move'||moving||ev.target.closest?.('[data-free-id]'))return;
    const id=put(snap(ev));
    if(tool==='line')select(id);else{S().selected=null;draw();}
  });
  $('svg').addEventListener('pointermove',ev=>{
    if(!moving||moving.pointerId!==ev.pointerId||S().drawOK)return;
    const dx=ev.clientX-moving.startX,dy=ev.clientY-moving.startY;
    if(!moving.drag){
      if(Math.hypot(dx,dy)<6)return; // 轻点仍然是选择连线端点，不误触为拖动
      markUndo();moving.drag=true;moved=true;
      try{$('svg').setPointerCapture(ev.pointerId)}catch(_){}
    }
    const p=point(moving.id);if(!p)return;
    const [x,y]=snap(ev);p.x=x;p.y=y;draw();
  });
  const stopMove=ev=>{
    if(!moving||moving.pointerId!==ev.pointerId)return;
    const dragged=moving.drag;
    moving=null;
    if(dragged){
      suppressClickUntil=Date.now()+500; // 防止松开手指又误生成一个点
      try{$('svg').releasePointerCapture(ev.pointerId)}catch(_){}
      draw();geoSave();
    }
  };
  $('svg').addEventListener('pointerup',stopMove);
  $('svg').addEventListener('pointercancel',stopMove);
  $('toolPoint').onclick=()=>mode('point');
  $('toolLine').onclick=()=>mode('line');
  $('toolMove').onclick=()=>mode('move');
  $('undo').onclick=()=>{const s=freeState();if(s.drawOK||!s.undoStack?.length)return;
    const item=JSON.parse(s.undoStack.pop());s.points=item.points;s.segments=item.segments;s.selected=item.selected;draw();geoSave();};
  $('clear').onclick=()=>{const s=freeState();if(s.drawOK||!s.segments.length)return;
    markUndo();s.segments=[];s.selected=null;draw();geoSave();};
  $('clearAll').onclick=()=>{const s=freeState();if(s.drawOK||!confirm('清除本关所有自己放的点和辅助线？'))return;
    markUndo();s.points=[];s.segments=[];s.selected=null;draw();geoSave();};
  $('check').onclick=check;
  $('hintBtn').onclick=()=>{const s=freeState(),l=L();if(s.hints>=l.hints.length)return;
    $('hintText').hidden=false;$('hintText').textContent=l.hints[s.hints++];
    stats();draw();$('hintBtn').disabled=s.hints>=l.hints.length;geoSave();};
  function explanation(value){S().note=value;$('note').value=value;
    if($('constructExplain').value!==value)$('constructExplain').value=value;
    geoSave();if(S().passed)geoAutoSync();}
  $('constructExplain').oninput=e=>explanation(e.target.value);
  $('note').oninput=e=>explanation(e.target.value);
  $('parentApprove').onclick=()=>{
    const s=freeState();if(!s.segments.length||s.drawOK)return;
    if(!s.note||s.note.trim().length<6){alert('先说明你为什么这样画，再请家长核对。');$('constructExplain').focus();return;}
    if(!confirm('家长已检查辅助线、圆心、长度、角度及面积关系，确认这种画法合理且有效吗？'))return;
    accept(null,true);
  };
  // 练习记录遵循家长确认的“自主找点→构造→解释→核实”规则，保留旧版成绩标识。
  renderReport=function(){
    const root=$('reportTable');root.replaceChildren();
    const t=document.createElement('table');
    const head=document.createElement('thead'),hr=document.createElement('tr');
    for(const k of ['关卡','完成状态','自放点','辅助线','检查','提示','用时','核实方式']){
      const cell=document.createElement('th');cell.textContent=k;hr.append(cell);
    }
    head.append(hr);t.append(head);
    const body=document.createElement('tbody');
    levels.forEach((level,i)=>{
      const s=state[i],tr=document.createElement('tr');
      const method=s._legacyCompleted?'旧版给定点记录':
        !s.passed?'尚未通过':s.reviewMode==='家长确认'?'家长核实':
        s.reviewMode==='系统检查'?'系统核实':'旧版或未知';
      const values=[(i+1)+' '+level.short,status(s),
        s._legacyCompleted?'旧版未记':String((s.points||[]).length),
        s._legacyCompleted?'旧版未记':String((s.segments||[]).length),
        String(s.tries),String(s.hints),Math.round(s.time)+'秒',method];
      for(const v of values){const cell=document.createElement('td');cell.textContent=v;tr.append(cell);}
      body.append(tr);
    });
    t.append(body);root.append(t);
  };
  // 兼容原来的TXT导出，并加入自由放点、连线和家长核实记录。
  $('export').onclick=()=>{
    tick();
    const text='几何造图局｜练习记录（规则：自主找点→自主构造→说明理由→核实方案）\n'+new Date().toLocaleString()+'\n评估口径：无提示独立/尝试后独立/提示后完成/家长核实通过/未完成；系统不认识不等于错误。\n旧版给定点记录不视为新版自主找点记录。\n\n'+
    levels.map((l,i)=>{const s=state[i],lines=(s.segments||[]).map(([a,b])=>{
      const pa=(s.points||[]).find(p=>p.id===a),pb=(s.points||[]).find(p=>p.id===b);
      return pa&&pb?'('+pa.x+','+pa.y+')→('+pb.x+','+pb.y+')':'';
    }).filter(Boolean).join('；');
    return (i+1)+'. '+l.name+'\n结果：'+status(s)+'；用时：'+Math.round(s.time)+'秒；提示：'+s.hints+
      '；检查：'+s.tries+'；核实方式：'+(s._legacyCompleted?'旧版给定点记录':(s.reviewMode||'未核实'))+'\n辅助线：'+(lines||(s.edges||[]).join(',')||'无')+
      '\n自己放的点：'+JSON.stringify(s.points||[])+'\n尝试记录：'+(s.attemptLog||[]).join(' / ')+
      '\n思路解释：'+(s.note||'未填写')+'\n\n';
    }).join('');
    const url=URL.createObjectURL(new Blob(['\ufeff',text],{type:'text/plain;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download='几何造图局-自由构造练习记录.txt';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
}
