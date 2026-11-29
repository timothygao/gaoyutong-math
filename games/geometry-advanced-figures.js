/* 《面积侦探》全部为自行构建的八种新图形，非课堂照片重绘 */
function advancedGeometryFigure(type){
 const fill='#b9e6f0',stroke='#405c71',line='#6b8598';
 const txt=(x,y,t,cl='figure-label')=>'<text x="'+x+'" y="'+y+'" class="'+cl+'">'+t+'</text>';
 const path=(d,color=fill)=>'<path d="'+d+'" fill="'+color+'" stroke="'+stroke+'" stroke-width="2.5" stroke-linejoin="round"/>';
 const rect=(x,y,w,h,c=fill)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="2.5"/>';
 let picture='';
 switch(type){
 case 'lBoard':
  picture=path('M60 55 H207 V122 H300 V215 H60 Z')+
   '<path d="M207 55 H300 V122" stroke="'+line+'" stroke-dasharray="5 4" fill="none"/>'+
   txt(112,43,'11 cm','figure-note')+txt(236,69,'切掉','figure-note')+
   txt(227,88,'7×5','figure-note')+txt(12,141,'12 cm','figure-note');
  break;
 case 'stadium':
  picture=path('M75 80 L275 80 A50 50 0 0 1 275 180 L75 180 A50 50 0 0 1 75 80 Z')+
   '<path d="M75 80 V180 M275 80 V180" stroke="'+line+'" stroke-width="1.6" stroke-dasharray="5 4"/>'+
   txt(155,66,'16 m','figure-note')+txt(134,136,'宽 8 m','figure-note')+txt(12,210,'两端半圆直径均为 8 m','figure-note');
  break;
 case 'corners':
  picture=rect(90,42,184,184)+
   '<circle cx="182" cy="134" r="92" fill="white" stroke="'+stroke+'" stroke-width="2.4"/>'+
   txt(155,31,'12 dm','figure-note')+txt(28,139,'12 dm','figure-note')+
   txt(119,258,'蓝色为四个小角的总和','figure-note');
  break;
 case 'cross':
  picture=rect(27,108,306,50)+rect(152,26,64,218)+
   '<path d="M152 108 H216 V158 H152 Z" fill="'+fill+'" stroke="none"/>'+
   '<path d="M152 108 H216 V158 H152 Z" fill="none" stroke="'+line+'" stroke-dasharray="5 4" stroke-width="1.8"/>'+
   txt(25,96,'横路：24 m × 4 m','figure-note')+
   txt(226,60,'竖路','figure-note')+txt(226,77,'18 m × 5 m','figure-note')+
   txt(143,263,'中心相交','figure-note');
  break;
 case 'roof':
  picture=path('M108 151 A72 72 0 0 1 252 151 L277 235 L83 235 Z')+
   '<line x1="108" y1="151" x2="252" y2="151" stroke="'+line+'" stroke-width="1.8" stroke-dasharray="5 4"/>'+
   txt(145,168,'上底 10 m','figure-note')+txt(143,253,'下底 14 m','figure-note')+
   txt(32,206,'高 6 m','figure-note')+txt(129,59,'半圆屋顶','figure-note');
  break;
 case 'frame':
  picture=rect(73,29,214,214)+rect(121,77,118,118,'white')+
   txt(152,20,'外边 18 cm','figure-note')+txt(141,139,'中间挖空','figure-note')+
   txt(138,154,'正方形','figure-note')+txt(97,59,'?','figure-note')+
   txt(113,261,'四边框宽相同','figure-note');
  break;
 case 'sector':
  picture=path('M170 225 L36.6 148 A154 154 0 0 1 324 225 Z')+
   '<path d="M170 225 L36.6 148 A154 154 0 0 1 170 71 Z" fill="white" stroke="'+line+'" stroke-width="2"/>'+
   '<line x1="170" y1="225" x2="170" y2="71" stroke="'+line+'" stroke-width="1.7" stroke-dasharray="5 4"/>'+
   txt(68,111,'剪掉 60°','figure-note')+txt(207,83,'原扇形 150°','figure-note')+
   txt(204,215,'半径 12 cm','figure-note');
  break;
 case 'notch':
  picture=rect(57,55,246,162)+
   '<path d="M57 85 A40 40 0 0 1 57 165 Z" fill="white" stroke="'+stroke+'" stroke-width="2.2"/>'+
   '<path d="M237 55 L303 55 L303 99 Z" fill="white" stroke="'+stroke+'" stroke-width="2.2"/>'+
   txt(150,43,'22 cm','figure-note')+txt(7,147,'12 cm','figure-note')+
   txt(77,131,'直径 8 cm','figure-note')+txt(232,76,'直角','figure-note')+
   txt(242,92,'6×4','figure-note')+txt(90,253,'蓝色：原板挖去两块','figure-note');
  break;
 default:picture=rect(60,55,240,160);
 }
 return picture;
}
