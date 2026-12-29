// 고화질 사진 (2026-12-25, 네이버웍스 드라이브 원본). images/hd/이름.webp, HDP = [가로 초점 %, 세로 초점 %, 가로세로 비율]
// HD["침대/마감 순서"]: lead = 맨 앞 사진, c = 묶음 사진의 칸 번호를 바꿀 고화질 사진, add = 더하는 사진, col = 색상별 사진, mc = 처음 고른 색
const HD={
"757/0":{lead:"757-top",c:{3:"757-head",4:"757-top",5:"757-switch"},col:{화이트크림:"757-top"}},
"757/1":{lead:"757l-front",c:{1:"757l-front",2:"757l-side",3:"757l-top",4:"757l-lamp"},col:{스노우실버:"757l-front"}},
"716/0":{lead:"716v-front",c:{3:"716v-front",5:"716v-side"},mc:1},
"716/1":{lead:"716f-front",c:{1:"716f-front"}},
"728/0":{lead:"728f-green",add:["728f-green","728f-mat"],c:{3:"728f-pillow",5:"728f-head"},col:{올리브그린:"728f-green"},mc:3},
"728/1":{lead:"728l-black",c:{1:"728l-black",2:"728l-snow",3:"728l-orange",4:"728l-charcoal",5:"728l-green"}},
"767/0":{lead:"767f-side",add:["767f-side"],col:{화이트크림:"767f-side"}},
"767/1":{lead:"767l-snow",add:["767l-snow"],col:{스노우실버:"767l-snow"}},
"720/0":{lead:"720v-side",c:{1:"720v-side",5:"720v-edge"}},
"720/1":{lead:"720f-front",c:{1:"720f-front"}},
"590/0":{lead:"590-side",add:["590-side"],col:{아이보리:"590-side"},mc:0},
"715/1":{lead:"715f-green",c:{1:"715f-ivory",2:"715f-gray",3:"715f-green"}},
"708/0":{lead:"708l-charcoal",add:["708l-charcoal"],col:{엘리펀트차콜:"708l-charcoal"},mc:1},
"708/1":{lead:"708f-gray",add:["708f-gray"],col:{애쉬그레이:"708f-gray"}},
"770/0":{lead:"770-blue",add:["770-blue"],col:{"딥블루+애쉬그레이":"770-blue"},mc:0},
"594/0":{lead:"594-front",add:["594-front","594-side"],c:{3:"594-shelf",4:"594-pillow",5:"594-head"},col:{그레이:"594-front"}},
"595/0":{lead:"595-bed",c:{2:"595-head",3:"595-lamp",4:"595-bed",5:"595-leg"},col:{아이보리:"595-bed"}},
"703/0":{lead:"703-front",c:{4:"703-front"}},
"204/0":{lead:"204-drawer",c:{1:"204-front",2:"204-drawer"}},
"204/1":{lead:"204-basic",c:{1:"204-basic"}},
"250/0":{lead:"250-front",add:["250-front"]},
"260/0":{lead:"260-side",c:{1:"260-top",2:"260-side",3:"260-plain",4:"260-head",5:"260-lamp"}},
"223/0":{lead:"223-side",add:["223-side"],c:{1:"223-front"}},
"230/0":{lead:"230-front",c:{1:"230-front"}},
"2755/0":{lead:"2755-side",c:{1:"2755-side"}},
"103/0":{lead:"103-side",add:["103-side","103-close"]},"103R/0":{lead:"103r-front",add:["103r-front","103r-close"]},
"106/0":{lead:"106-side",add:["106-side","106-front","106-top"]},
"105/0":{lead:"105-side",add:["105-side","105-close"]},"804/0":{lead:"804-side",add:["804-side","804-close"]},
"608/0":{lead:"608-gray",add:["608-gray","608-close"],col:{그레이:"608-gray"}},
"307/0":{lead:"307-gray",add:["307-gray","307-close"],col:{엘리펀트차콜:"307-gray"}},
"6006/0":{lead:"6006-side",add:["6006-side","6006-close"]},"6083/0":{lead:"6083-side",add:["6083-side","6083-close"]},"6081/0":{lead:"6081-side",add:["6081-side","6081-close"]},
"6650/0":{lead:"6650-side",add:["6650-side","6650-close"]},"6111/0":{lead:"6111-side",add:["6111-side","6111-room"]},
"7637/0":{lead:"7637-side",add:["7637-side"]},"7631/0":{lead:"7631-side",add:["7631-side","7631-close"]},"7770/0":{lead:"7770-side",add:["7770-side","7770-close"]},
"8204/0":{lead:"8204-side",add:["8204-side","8204-close"]},"9505/0":{lead:"9505-side",add:["9505-side","9505-close"]},
"B715/1":{lead:"b715f-ivory",add:["b715f-ivory","b715f-blue"],col:{화이트크림:"b715f-ivory",딥블루:"b715f-blue"},mc:2},
"B223/0":{lead:"b223-side",add:["b223-side","b223-front"]},
"보료/0":{lead:"boryo-cream",add:["boryo-cream"],col:{화이트크림:"boryo-cream"},mc:2}
};
const HDP={"757-top":[50,60,1.181],"757-head":[60,60,1.259],"757-switch":[45,50,1.5],"757l-front":[50,65,1.3],"757l-side":[45,65,1.417],"757l-top":[45,60,1.232],"757l-lamp":[50,60,0.687],"716v-front":[48,75,1.361],"716v-side":[45,80,1.261],"716f-front":[50,60,1.5],"728f-green":[46,80,1.273],"728f-pillow":[50,75,0.666],"728f-mat":[50,50,1.045],"728f-head":[55,50,1.5],"728l-orange":[48,60,1.498],"728l-charcoal":[48,60,1.498],"728l-green":[48,60,1.498],"728l-snow":[48,60,1.498],"728l-black":[48,60,1.498],"767f-side":[48,60,1.499],"767l-snow":[50,60,1.498],"720v-side":[55,75,1.391],"720v-edge":[50,60,0.692],"720f-front":[50,60,1.502],"590-side":[52,60,1.5],"715f-ivory":[52,60,1.5],"715f-gray":[52,60,1.499],"715f-green":[50,60,1.499],"708l-charcoal":[48,60,1.498],"708f-gray":[52,70,1.383],"770-blue":[50,60,1.533],"594-front":[50,60,1.5],"594-side":[55,75,1.356],"594-head":[50,55,1.5],"594-pillow":[40,50,1.5],"594-shelf":[50,50,1.499],"595-head":[40,50,1.5],"595-lamp":[55,50,1.144],"595-bed":[35,50,1.5],"595-leg":[50,50,1.5],"703-front":[50,60,1.5],"204-drawer":[47,60,1.499],"204-front":[50,60,1.499],"204-basic":[50,60,1.499],"250-front":[47,60,1.504],"260-side":[55,70,1.373],"260-top":[45,60,1.184],"260-plain":[35,70,1.157],"260-head":[50,60,1.235],"260-lamp":[40,60,1.433],"223-front":[45,60,1.5],"223-side":[47,60,1.5],"b223-front":[45,60,1.5],"b223-side":[50,60,1.5],"230-front":[45,60,1.5],"2755-side":[40,60,1.333],"103-side":[40,60,1.457],"103r-front":[50,70,1.333],"106-front":[50,70,1.498],"106-side":[47,60,1.498],"106-top":[50,60,1.498],"105-side":[50,75,1.382],"804-side":[50,60,1.505],"608-gray":[50,60,1.333],"307-gray":[45,60,1.333],"6006-side":[50,70,1.25],"6083-side":[50,60,1.333],"6081-side":[50,70,1.302],"6650-side":[45,65,1.329],"6111-side":[60,60,1.268],"6111-room":[60,75,0.742],"7637-side":[50,65,1.333],"7631-side":[50,70,1.265],"7770-side":[50,70,1.443],"8204-side":[50,70,1.335],"9505-side":[45,75,1.345],"b715f-ivory":[50,60,1.5],"b715f-blue":[50,60,1.5],"boryo-cream":[50,60,1.5]};
// 쇼파 (열쇠 앞에 "쇼파"를 붙임). more = 뒤쪽에 더하는 사진
Object.assign(HD,{
"쇼파 772/0":{lead:"s772f-front",add:["s772f-front","s772f-side","s772f-top"],c:{1:"s772f-front",5:"s772f-press"},more:["s772f-seat","s772f-pillow","s772f-leg"]},
"쇼파 772/1":{lead:"s772l-front",add:["s772l-front","s772l-side","s772l-top","s772l-seat"],c:{0:"s772l-front",1:"s772l-side",5:"s772l-back"},more:["s772l-read","s772l-leg"]},
"쇼파 770/1":{lead:"s770l-wide",add:["s770l-wide","s770l-side","s770l-top"],c:{0:"s770l-wide",5:"s770l-top"},more:["s770l-seat","s770l-hand","s770l-pillow","s770l-leg"]},
"쇼파 S711/0":{lead:"s711-front",c:{0:"s711-front",1:"s711-side"}},
"쇼파 6650/0":{lead:"s6650-side",add:["s6650-side","s6650-close"]},
"쇼파 355/0":{lead:"s355-front",add:["s355-front","s355-side","s355-room"],c:{0:"s355-front",2:"s355-side",3:"s355-room",4:"s355-back",5:"s355-read"},more:["s355-blanket","s355-lie"]},
"쇼파 353/0":{lead:"s353-cozy",c:{0:"s353-cozy",3:"s353-top"}},
"쇼파 925/0":{lead:"s925-front",add:["s925-front","s925-side","s925-top"],c:{0:"s925-front",4:"s925-back",5:"s925-seat"},more:["s925-stool","s925-leg"]},
"쇼파 928/0":{lead:"s928-front",add:["s928-front","s928-side","s928-top"],c:{0:"s928-front"},more:["s928-back","s928-read","s928-plate","s928-leg"]},
"쇼파 921/0":{lead:"s921-front",add:["s921-front","s921-side","s921-top"],c:{1:"s921-front",5:"s921-table"},more:["s921-back","s921-seat","s921-bare"]},
"쇼파 922/0":{lead:"s922-front",add:["s922-front","s922-side"],c:{1:"s922-gray",4:"s922-front"},more:["s922-arm","s922-shelf"]},
"쇼파 606/0":{lead:"s606f-front",c:{0:"s606f-front"},more:["s606f-close"]},
"쇼파 606/1":{lead:"s606l-front",add:["s606l-front","s606l-close"],col:{엘리펀트차콜:"s606l-front"}},
"쇼파 609/0":{lead:"s609-side",c:{0:"s609-side"},more:["s609-front"]},
"쇼파 604/0":{lead:"s604-front",add:["s604-front","s604-close","s604-navy"],col:{화이트크림:"s604-front",딥블루:"s604-navy"},mc:2},
"쇼파 154/0":{lead:"s154-front",add:["s154-front","s154-side"],c:{0:"s154-front",2:"s154-side",3:"s154-read",5:"s154-back"},more:["s154-leg"]},
"쇼파 204/1":{lead:"s204-front",c:{1:"s204-front",2:"s204-side"}},
"쇼파 205/0":{lead:"s205-side",add:["s205-side","s205-close"]},
"쇼파 103R/0":{lead:"s103r-front",c:{1:"s103r-front"},more:["s103r-close"]},
"쇼파 804/0":{lead:"s804-front",add:["s804-front","s804-close"]},
"쇼파 2755/0":{lead:"s2755-side",add:["s2755-side","s2755-throw"]},
"쇼파 5221/0":{lead:"s5221-front",add:["s5221-front","s5221-close"]},
"쇼파 S712/0":{lead:"s712-front",c:{2:"s712-front"},more:["s712-cushion","s712-black"],mc:0},
"쇼파 S355/0":{lead:"s355-room",add:["s355-room"],c:{1:"s355-read",3:"s355-back"},col:{"딥블루+애쉬그레이":"s355-room"},more:["s355-blanket"],mc:0},
"쇼파 S154/0":{lead:"ss154-front",add:["ss154-front","ss154-top"],c:{0:"ss154-front",1:"ss154-front",3:"ss154-back",4:"ss154-corner",5:"ss154-sit"}},
"쇼파 S104/0":{lead:"ss104-front",add:["ss104-front","ss104-side"]}
});
Object.assign(HDP,{"s925-front":[50,60,1.634],"s925-side":[45,60,1.475],"s925-top":[55,65,1.248],"s925-seat":[50,60,1.5],"s925-back":[50,50,1.5],"s925-leg":[40,60,1.153],"s925-stool":[40,50,1.5],"s921-front":[50,60,1.946],"s921-side":[48,60,1.764],"s921-top":[50,65,1.357],"s921-table":[50,60,0.666],"s921-back":[55,50,1.5],"s921-seat":[45,60,1.5],"s921-bare":[50,55,1.82],"s922-front":[50,60,1.845],"s922-gray":[50,60,1.845],"s922-side":[45,60,1.786],"s922-arm":[50,60,1.318],"s922-shelf":[50,60,0.731],"s772l-front":[42,60,1.669],"s772l-side":[50,60,1.418],"s772l-top":[45,50,1.45],"s772l-back":[50,50,1.459],"s772l-seat":[50,60,1.48],"s772l-read":[50,50,1.389],"s772l-leg":[45,60,1.229],"s928-front":[50,55,1.73],"s928-top":[50,55,1.241],"s928-side":[48,60,1.708],"s928-back":[50,70,1.46],"s928-plate":[50,50,1.5],"s928-leg":[50,50,1.038],"s928-read":[45,55,1.786],"s154-front":[42,60,1.736],"s154-side":[40,60,1.878],"s154-back":[50,50,1.475],"s154-read":[45,50,1.5],"s154-leg":[50,60,1.5],"ss154-front":[46,65,1.813],"ss154-top":[45,50,1.548],"ss154-sit":[60,55,0.774],"ss154-back":[45,70,1.514],"ss154-corner":[50,60,1.5],"s770l-wide":[50,55,1.661],"s770l-side":[50,60,1.629],"s770l-top":[50,55,1.366],"s770l-seat":[50,50,1.338],"s770l-pillow":[50,60,1.263],"s770l-leg":[55,60,1.083],"s770l-hand":[50,40,1.234],"s772f-front":[50,60,1.899],"s772f-side":[50,55,1.857],"s772f-top":[50,50,1.468],"s772f-seat":[50,50,1.19],"s772f-press":[50,40,0.666],"s772f-leg":[50,60,1.159],"s772f-pillow":[50,50,0.743],"s711-front":[50,55,1.741],"s711-side":[50,55,1.499],"s712-front":[50,55,1.638],"s712-cushion":[50,60,0.7],"s712-black":[50,60,0.632],"s6650-side":[55,65,1.333],"s6650-close":[50,50,1.6],"s355-front":[48,55,1.745],"s355-side":[50,60,1.671],"s355-room":[50,65,1.745],"s355-blanket":[50,65,1.429],"s355-read":[50,65,1.497],"s355-lie":[55,60,1.333],"s355-back":[45,50,1.333],"s353-cozy":[50,55,1.723],"s353-top":[40,50,1.429],"s606f-front":[48,60,1.784],"s606f-close":[50,50,1.417],"s606l-front":[50,55,1.727],"s606l-close":[50,50,1.635],"s609-side":[50,65,1.333],"s609-front":[50,70,1.333],"s604-front":[45,60,1.832],"s604-close":[50,50,1.597],"s604-navy":[50,60,1.5],"s204-front":[48,55,1.817],"s204-side":[50,55,1.826],"s205-side":[45,65,1.333],"s205-close":[40,50,1.217],"s103r-front":[52,60,1.692],"s103r-close":[50,50,1.389],"s804-front":[45,60,1.643],"s804-close":[50,50,1.316],"s2755-side":[40,60,1.333],"s2755-throw":[45,50,1.445],"s5221-front":[40,55,1.66],"s5221-close":[50,50,1.794],"ss104-front":[50,60,1.5],"ss104-side":[60,60,1.333]});
Object.assign(HDP,{"103-close":[50,50,1.005],"103r-close":[50,50,1.011],"105-close":[50,50,1.025],"804-close":[50,50,1.129],"608-close":[50,50,1.011],"307-close":[50,50,1.174],"6006-close":[50,50,1.172],"6083-close":[50,50,1.037],"6081-close":[50,50,1.35],"6650-close":[50,50,1.181],"7631-close":[50,50,1.154],"7770-close":[50,50,1.34],"8204-close":[50,50,1.261],"9505-close":[50,50,1.129]});
// 2026-12-29 추가 (회사 저장소 원본): 770 패브릭 딥블루, 6652, B223 쇼파
Object.assign(HD,{"쇼파 770/0":{lead:"s770f-blue",add:["s770f-blue"],col:{딥블루:"s770f-blue"}},"쇼파 6652/0":{lead:"s6652-room",add:["s6652-room"]},"쇼파 B223/0":{lead:"sb223-front",add:["sb223-front"]}});
Object.assign(HDP,{"s770f-blue":[45,60,1.661],"s6652-room":[50,55,1.0],"sb223-front":[55,60,1.667]});
