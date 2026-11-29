/* 面积侦探·圆弧进阶卷 v2：八种原创 SVG 几何示意图
   所有弧线、填充区域与对应题目的几何关系匹配。 */
function advancedGeometryFigure(type){
 const B='#b9e6f0',O='#405c71',D='#738da0',N='#fff';
 const line=(x1,y1,x2,y2,extra='')=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+O+'" stroke-width="2" '+extra+'/>';
 const text=(x,y,txt,cls='figure-label')=>'<text x="'+x+'" y="'+y+'" class="'+cls+'">'+txt+'</text>';
 const rect=(x,y,w,h,fill,more='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" stroke="'+O+'" stroke-width="2" '+more+'/>';
 const path=(d,fill,more='')=>'<path d="'+d+'" fill="'+fill+'" stroke="'+O+'" stroke-width="2.3" stroke-linejoin="round" '+more+'/>';
 let v='';
 switch(type){
 case 'bowSegment':
  v=path('M82 70 A140 140 0 0 1 222 210 L82 70 Z',B)+
    line(82,70,82,210,'stroke-dasharray="5 4"')+
    line(82,210,222,210,'stroke-dasharray="5 4"')+
    '<path d="M82 197 H95 V210" fill="none" stroke="'+O+'" stroke-width="1.6"/>'+
    text(65,224,'O')+text(27,147,'8 cm','figure-note')+
    text(138,231,'8 cm','figure-note')+text(190,94,'蓝色弓形','figure-note');
  break;
 case 'threeSemis':
  v=path('M35 222 A145 145 0 0 1 325 222 L35 222 Z',B)+
    path('M35 222 A58 58 0 0 1 151 222 L35 222 Z',N)+
    path('M151 222 A87 87 0 0 1 325 222 L151 222 Z',N)+
    line(35,222,325,222)+text(153,253,'20 cm','figure-note')+
    text(66,231,'8 cm','figure-note')+text(230,231,'12 cm','figure-note')+
    text(151,55,'大半圆','figure-note');
  break;
 case 'circleSquare':
  v='<circle cx="180" cy="135" r="104" fill="'+B+'" stroke="'+O+'" stroke-width="2.4"/>'+
    '<polygon points="180,31 284,135 180,239 76,135" fill="white" stroke="'+O+'" stroke-width="2.5"/>'+
    '<circle cx="180" cy="135" r="3.4" fill="'+O+'"/>'+
    text(169,132,'O')+text(137,153,'正方形面积','figure-note')+
    text(158,170,'72 cm²','figure-label')+
    text(14,253,'蓝色：圆内、正方形外','figure-note');
  break;
 case 'cancelArcs':
  v=rect(65,145,240,120,B)+
    path('M65 145 A120 120 0 0 1 305 145 L65 145 Z',B)+
    path('M65 145 A120 120 0 0 1 185 265 L65 265 Z',N)+
    path('M185 265 A120 120 0 0 1 305 145 L305 265 Z',N)+
    line(65,145,305,145,'stroke-dasharray="5 4"')+
    text(160,20,'直径12 cm','figure-note')+
    text(9,207,'高6 cm','figure-note')+
    text(156,230,'蓝色保留','figure-note');
  break;
 case 'quarterRing':
  v=path('M86 60 A150 150 0 0 1 236 210 L176 210 A90 90 0 0 0 86 120 Z',B)+
    line(86,60,86,210,'stroke-dasharray="4 4"')+
    line(86,210,236,210,'stroke-dasharray="4 4"')+
    '<circle cx="86" cy="210" r="3.5" fill="'+O+'"/>'+
    text(67,225,'O')+text(106,73,'外半径 10 cm','figure-note')+
    text(117,196,'内半径 ?','figure-note')+
    text(255,126,'90°','figure-label');
  break;
 case 'annularArc':
  v=path('M279 225 A154 154 0 0 0 16.1 116.1 L59.66 159.66 A92.4 92.4 0 0 1 217.4 225 Z',B)+
    line(125,225,279,225,'stroke-dasharray="5 4"')+
    line(125,225,16.1,116.1,'stroke-dasharray="5 4"')+
    '<circle cx="125" cy="225" r="3.4" fill="'+O+'"/>'+
    text(105,243,'O')+text(170,208,'r=6','figure-note')+
    text(234,244,'R=10','figure-note')+
    text(72,100,'135° 扇形带','figure-label');
  break;
 case 'triangleInSemi':
  v=path('M66 220 A114 114 0 0 1 294 220 L66 220 Z',B)+
    path('M66 220 L180 106 L294 220 Z',N)+
    line(180,106,180,220,'stroke-dasharray="5 4"')+
    '<circle cx="180" cy="220" r="3.2" fill="'+O+'"/>'+
    text(69,241,'A')+text(287,241,'B')+text(187,105,'C')+
    text(142,181,'三角形','figure-note')+
    text(155,198,'36 cm²','figure-label')+
    text(194,235,'O','figure-note')+text(118,65,'半径未知','figure-note');
  break;
 case 'lensTriangle':
  v='<rect x="75" y="45" width="210" height="210" fill="none" stroke="'+D+'" stroke-width="1.8" stroke-dasharray="5 4"/>'+
    path('M75 45 A210 210 0 0 1 285 255 A210 210 0 0 1 75 45 Z',B)+
    path('M75 45 L285 255 L180 105 Z',N)+
    '<circle cx="75" cy="255" r="3.4" fill="'+O+'"/>'+
    '<circle cx="285" cy="45" r="3.4" fill="'+O+'"/>'+
    text(55,41,'A')+text(292,261,'B')+text(169,100,'P')+
    text(139,134,'白三角形','figure-note')+text(150,150,'21 cm²','figure-note')+
    text(82,267,'O₁','figure-note')+text(290,41,'O₂','figure-note')+
    text(126,24,'正方形边长 14 cm','figure-note');
  break;
 default: v=rect(70,45,220,180,B);
 }
 return v;
}
