/* 《面积侦探》V3 八幅原创圆弧题示意图，不提供预设辅助线。 */
function advancedGeometryFigure(type){
 const B='#a5dceb',X='#ecaa6e',O='#38556a',L='#718999',W='#fff';
 const text=(x,y,t,cls='figure-label')=>'<text x="'+x+'" y="'+y+'" class="'+cls+'">'+t+'</text>';
 const path=(d,fill,extra='')=>'<path d="'+d+'" fill="'+fill+'" stroke="'+O+'" stroke-width="2" stroke-linejoin="round" '+extra+'/>';
 const circ=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+O+'" stroke-width="2"/>';
 const rect=(x,y,w,h,fill,extra='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" stroke="'+O+'" stroke-width="2" '+extra+'/>';
 const line=(x1,y1,x2,y2,extra='')=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+O+'" stroke-width="1.9" '+extra+'/>';
 let v='';
 switch(type){
 case 'hiddenArbelos':
  v=path('M40 205 A140 140 0 0 1 320 205 L40 205 Z',B)+
    path('M40 205 A56 56 0 0 1 152 205 Z',W)+
    path('M152 205 A84 84 0 0 1 320 205 Z',W)+
    line(40,205,320,205)+
    text(34,222,'A')+text(147,222,'P')+text(313,222,'B')+
    text(93,246,'a','figure-note')+text(218,246,'b','figure-note')+
    rect(164,231,91,29,W)+text(172,251,'ab = 96','figure-note')+
    text(128,40,'蓝色区域','figure-note');
  break;
 case 'exclusiveSectors':{
  const q='M80 225 L80 45 A180 180 0 0 1 260 225 Z';
  const s='M80 45 A90 90 0 0 0 260 45 Z';
  v='<defs>'+
    '<mask id="hideHalf" maskUnits="userSpaceOnUse" x="0" y="0" width="360" height="270"><rect width="360" height="270" fill="white"/><path d="'+s+'" fill="black"/></mask>'+
    '<mask id="hideQuarter" maskUnits="userSpaceOnUse" x="0" y="0" width="360" height="270"><rect width="360" height="270" fill="white"/><path d="'+q+'" fill="black"/></mask></defs>'+
    rect(80,45,180,180,'none')+
    '<path d="'+q+'" fill="'+B+'" mask="url(#hideHalf)" stroke="none"/>'+
    '<path d="'+s+'" fill="'+X+'" mask="url(#hideQuarter)" stroke="none"/>'+
    path(q,'none')+path(s,'none')+
    text(115,188,'蓝','figure-label')+text(216,73,'橙','figure-label')+
    text(111,27,'上边是半圆直径','figure-note')+
    text(13,241,'边长12 cm','figure-note');
  break;
 }
 case 'diamondInverse':
  v=circ(180,135,104,B)+
    '<polygon points="180,31 284,135 180,239 76,135" fill="'+W+'" stroke="'+O+'" stroke-width="2.5"/>'+
    '<circle cx="180" cy="135" r="3.4" fill="'+O+'"/>'+
    text(188,131,'O')+text(181,22,'A')+text(291,139,'B')+text(180,256,'C')+text(63,139,'D')+
    text(125,165,'蓝色共 41.04 cm²','figure-note');
  break;
 case 'hippocrates':
  v=path('M120 60 A45 45 0 0 0 120 150 Z',B)+
    path('M120 150 A60 60 0 0 0 240 150 Z',B)+
    path('M120 60 A75 75 0 0 0 240 150 Z',W)+
    line(120,60,120,150)+line(120,150,240,150)+line(120,60,240,150)+
    '<path d="M120 137 H133 V150" fill="none" stroke="'+O+'" stroke-width="1.7"/>'+
    text(103,166,'A')+text(247,155,'B')+text(107,53,'C')+
    text(167,168,'8 cm','figure-note')+text(67,105,'6 cm','figure-note')+
    text(190,93,'10 cm','figure-note')+
    text(155,238,'两块蓝色月牙','figure-note');
  break;
 case 'lensInverse':
  v=rect(80,35,200,200,'none')+
    path('M80 35 A200 200 0 0 1 280 235 A200 200 0 0 1 80 35 Z',B)+
    text(63,244,'A')+text(288,36,'C')+
    text(139,141,'蓝色叶形','figure-note')+
    text(145,157,'114 cm²','figure-label')+
    text(115,256,'边长未知','figure-note');
  break;
 case 'twoSemisOffset':
  v=path('M80 80 A90 90 0 0 1 260 80 L260 200 A90 90 0 0 0 80 200 Z',B)+
    rect(80,80,180,120,'none','stroke-dasharray="6 4" stroke="#718999"')+
    text(145,67,'12 cm','figure-note')+text(26,147,'8 cm','figure-note')+
    text(118,250,'面积是多少？','figure-note');
  break;
 case 'equalRings':
  v=circ(180,136,105,X)+circ(180,136,75,B)+circ(180,136,15,W)+
    text(188,141,'O')+
    text(198,169,'环Ⅰ','figure-note')+
    text(254,181,'环Ⅱ','figure-note')+
    text(14,32,'小圆面积 3.14 cm²','figure-note')+
    text(16,257,'大圆总面积 153.86 cm²','figure-note')+
    text(240,47,'两环等面积','figure-note');
  break;
 case 'underdetermined':
  v=path('M80 205 A155 155 0 0 1 280 205 Z',B)+
    line(80,205,280,205)+
    text(68,223,'A')+text(284,223,'B')+
    text(151,224,'12 cm','figure-note')+
    text(119,137,'圆心与半径均未标出','figure-note')+
    text(132,250,'只给弦长','figure-note');
  break;
 default:v=rect(80,45,200,160,B);
 }
 return v;
}
