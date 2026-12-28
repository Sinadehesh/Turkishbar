
const data=JSON.parse(document.getElementById('tb-props').textContent)
const photos={"Caffè":0,"Decaffeinato":1,"Cappuccino":2,"Orzo":3,"Ginseng":4,"Marocchino":5,"Latte macchiato":6,"Caffè shakerato":7,"Caffè shakerato corretto":8,"Caffè freddo":9,"Caffè freddo con latte":10,"Tè caldo":11,"Cioccolata calda":12,"Spremuta":13,"Succo di frutta":14,"Bibita in lattina":15,"Aperitivo analcolico":16,"Birra":17,"Birra 66 cl":18,"Vino":19,"Amaro":20,"Whiskey":21,"Aperol Spritz":22,"Campari Spritz":23,"Hugo Spritz":24,"Negroni":25,"Negroni Sbagliato":26,"Gin Tonic":27,"Vodka Tonic":28,"Vodka Lemon":29,"Gin Lemon":30,"Sex on the Beach":31,"Mojito":32,"Margarita":33,"Cosmopolitan":34,"Piña Colada":35,"Blue Lagoon":36,"Brioche":37,"Panino":38,"Toast":39}
const {menu,lang}=data,en=lang==='en'
customElements.define('bar-drinks',class extends HTMLElement{
connectedCallback(){
 if(this.shadowRoot)return
 const root=this.attachShadow({mode:'open'})
 root.innerHTML="<style>\n*{box-sizing:border-box}body,h1,h2,p{margin:0}body{font:16px Arial,sans-serif;background:#142e23;color:#fff8df}button,a{color:inherit;text-decoration:none;font:inherit;cursor:pointer}button{background:none;border:0;padding:0}button:focus-visible,a:focus-visible{outline:3px solid #e2a330;outline-offset:3px}svg{vertical-align:middle;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}#home{height:100svh;min-height:570px;position:relative;isolation:isolate;display:flex;flex-direction:column;padding:0 6vw;background:#254739}#photo,#home:after{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2}#home:after{content:'';z-index:-1;background:linear-gradient(90deg,rgba(8,28,19,.78),transparent 82%),linear-gradient(#071c16aa,transparent 36%,transparent 55%,#071c16bd)}\nheader,.bottom,.row,.switch,.bar,footer,.brand,.pill,.info{display:flex;align-items:center}header,.bottom,.row,.bar,footer{justify-content:space-between}header{height:96px;border-bottom:1px solid #fff6}.brand{gap:10px;font: bold 26px Georgia;letter-spacing:-1.3px}.brand svg{width:44px;height:44px}.switch{padding:4px;border:1px solid #fff7;border-radius:60px;background:#10211755;gap:3px}.switch button,.pill{display:inline-flex;align-items:center;justify-content:center;gap:9px;border-radius:50px;font-weight:600;font-size:14px;padding:12px 19px}.switch [aria-pressed=true]{background:#fff8df;color:#193326}.info{gap:10px;font-size:14px}.info:hover{text-decoration:underline}.copy{margin:auto 0}.eyebrow{font:bold 13px Arial;letter-spacing:.18em;text-transform:uppercase;display:flex;align-items:center;gap:14px}.eyebrow:before{content:'';width:38px;height:1px;background:currentColor}h1{font:normal min(13.3vw,20svh)/.85 Georgia;letter-spacing:-.075em;margin:4vh 0 5vh -.045em}h1 i{color:#ffda80} .pill{background:#ffda80;color:#142e23;padding:17px 27px;font-size:16px}.pill:hover{background:#fff8df}.bottom{padding:23px 0 32px}.controls{display:flex;align-items:center;gap:10px}.circle{border:1px solid;border-radius:50%;height:46px;width:46px;display:grid;place-items:center}.circle:hover{background:#fff3}#caption{margin-right:12px;font-size:14px}.top{display:flex;gap:32px;align-items:center}\n#sequence{height:200svh;min-height:1120px;color:#332313}#panel{position:sticky;top:0;height:100svh;min-height:560px;background:#fff8e9;display:grid;grid-template-columns:52% 48%;overflow:hidden}.art{background:#f9d689;position:relative;isolation:isolate;overflow:hidden}.drink{position:absolute;left:50%;top:50%;width:92%;height:88%;overflow:visible;filter:drop-shadow(12px 28px 16px #62361147);transform:none;transition:none}.drink image{width:1152px;height:2048px}@media(prefers-reduced-motion:reduce){.drink{transition:none}}.art .switch{position:absolute;top:6%;left:50%;transform:translateX(-50%);background:#35201029;color:#332313;border-color:#33231355}.menu{display:flex;flex-direction:column;justify-content:center;padding:4vh 6vw}.bar{gap:15px}.bar h2,dialog h2{font:normal clamp(40px,5vw,99px)/1.1 Georgia;letter-spacing:-.065em;margin:16px 0 22px}.row{gap:10px;padding:clamp(10px,2vh,26px) 0;border-bottom:1px solid #412b1833;font-size:clamp(16px,1.35vw,22px)}.row span:last-child{white-space:nowrap;font-variant-numeric:tabular-nums}.actions{display:flex;align-items:center;gap:20px;margin-top:4vh;flex-wrap:wrap}.actions .pill{background:#173928;color:#fff8e9}.under{text-decoration:underline;text-underline-offset:5px;font-size:15px}.menu .eyebrow{color:#854121}footer{padding:38px 6vw;gap:24px;flex-wrap:wrap}dialog{border:none;background:#fff8e9;color:#332313;max-height:88svh;width:min(650px,95vw);padding:0 28px 32px;border-radius:20px}dialog::backdrop{background:#071d16b8}dialog .bar{position:sticky;top:0;background:#fff8e9}dialog h2{font-size:38px}dialog h3{font:italic 30px Georgia;margin-bottom:8px}dialog small{display:block;font:14px/1.5 Arial;color:#674d3b;margin-top:5px}dialog .row{padding:13px 0;font-size:17px}\n@media(max-width:850px){.top .info{display:none}.actions{gap:16px}.menu{padding:4vh 4vw}.switch button{padding:10px 12px}.brand{font-size:22px}#caption{display:none}}\n@media(max-width:700px){header{height:78px}.brand svg{width:33px}.brand{gap:6px}.switch button{font-size:13px;padding:9px}.switch{gap:0}.switch svg{width:16px}.copy{margin:auto 0 6vh}h1{font-size:min(28vw,17svh);margin:22px 0 32px}.eyebrow{font-size:12px}.bottom{border-top:1px solid #fff5;padding:20px 0}.bottom .info{font-size:13px;gap:5px}.circle{width:41px;height:41px}#home:after{background:linear-gradient(#0a241dc4,transparent 32%,#0a1f1755 45%,#091e17e6)}#panel{grid-template-columns:1fr;grid-template-rows:46% 54%}.drink{height:78%;top:57%}.art .switch{top:12px}.menu{padding:0 6vw}.bar h2{margin:8px 0 10px;font-size:clamp(34px,5svh,48px)}.row{padding:1.28svh 0}.row:nth-child(n+5){display:none}dialog .row:nth-child(n){display:flex}.actions{margin-top:2.6svh;gap:14px}.pill{font-size:15px;padding:15px 20px}.actions .pill{padding:14px 18px;font-size:14px}.under{font-size:14px}footer{flex-direction:column}#home .brand{font-size:20px}}\n@media(max-height:680px){#items .row:nth-child(n+5){display:none}.actions{margin-top:14px}.menu .bar h2{margin:6px 0}.row{padding:8px 0}}\n@media(prefers-reduced-motion:reduce){*{transition:none!important}}\nhtml:has(dialog[open]){overflow:hidden}dialog{overscroll-behavior:contain}.art .switch{white-space:nowrap} .art .switch button{flex-shrink:0} @media(max-width:370px){header .brand svg{display:none}.actions{gap:10px}.actions .pill{padding:12px}.switch button{padding:8px 7px}} \n:host{display:block;font:16px Arial,sans-serif;--available:calc(100svh - var(--head,72px))}\n#sequence{height:max(1120px,calc(2 * var(--available)))}\n#panel{top:var(--head,72px);height:var(--available)}\n.art .switch{z-index:2}\n.menu{padding-block:1rem}\n@media(max-height:760px){.menu .bar h2{margin:8px 0}.row{padding-block:9px}.actions{margin-top:15px}}\n\n:host-context(.rm) *{transition:none!important}\n:host-context(.hc) .menu{color:black;background:white}\n\n.float{position:absolute;inset:0;pointer-events:none;transform-origin:50% 56%;animation:drift 5s ease-in-out infinite alternate}\n@keyframes drift{from{transform:perspective(950px) translateY(7px) rotateY(-12deg) rotateZ(-6deg)}to{transform:perspective(950px) translateY(-8px) rotateY(13deg) rotateZ(6deg)}}\n#cup{width:63%;height:62%}\n#glass{width:96%;height:83%}\n\n\n\n\n@media(max-width:700px){\n #cup{width:56%;height:59%}#glass{height:79%}\n .menu{padding:10px 6vw 26px}.actions{margin-top:18px}\n .art .switch{top:14px}.art .switch button{min-height:40px;padding:8px 16px;font-size:14px}\n .row{padding-block:clamp(7px,1.15svh,12px)}\n}\n@media(max-width:700px) and (max-height:740px){.menu{padding-bottom:10px}.actions{margin-top:10px}.menu .bar h2{margin:4px 0;font-size:32px}.row{padding-block:6px}}\n@media(prefers-reduced-motion:reduce){.float{animation:none}}\n:host-context(.rm) .float{animation:none}\n\n:host(.big) .row{font-size:1rem;padding:7px 0}\n:host(.big) .eyebrow{font-size:.77rem;letter-spacing:.08em}\n:host(.big) .menu h2{font-size:1.75rem;margin:.35rem 0}\n:host(.big) .actions{gap:12px;margin-top:16px}\n:host(.big) .actions button,:host(.big) .switch button{font-size:.85rem;min-height:44px}\n:host(.big) .menu{padding:16px 5%}\n:host(.big) #panel{height:var(--expanded,var(--available));top:calc(var(--head) + var(--available) - var(--expanded,var(--available)))}\n:host(.big) #sequence{height:calc(var(--expanded,var(--available)) * 2)}\n@media(max-width:850px){\n:host(.big) #panel{grid-template-columns:100%;grid-template-rows:clamp(240px,34svh,352px) 1fr}\n:host(.big) .art .switch{top:8px}\n:host(.big) .drink{top:60%}\n:host(.big) #glass{height:73%}\n:host(.big) .menu{padding:12px 5% 22px}\n:host(.big) .actions{flex-direction:column;align-items:stretch;gap:4px}\n:host(.big) .actions .pill{padding:10px}\n:host(.big) .row:nth-child(n+5){display:none}\n}\n\n\n.layer{position:absolute;inset:0;pointer-events:none;overflow:hidden}\n.evening{background:#ed6937;clip-path:inset(100% 0 0)}\n.day{background:#f9d689}\n.drink{transform-origin:50% 50%;will-change:transform}\n#glass{transform:rotate(34deg)}\n.art .switch button{transition:background .16s,color .16s}\n.art .switch{background:#fff2ce66}\n.mini{display:block;flex:none;aspect-ratio:1;background-color:black;background-repeat:no-repeat;background-size:400% auto}\n.pic0{background-image:url(/coffees.webp);background-position:0.0000% 0.0000%}\n.pic1{background-image:url(/coffees.webp);background-position:33.3333% 0.0000%}\n.pic2{background-image:url(/coffees.webp);background-position:66.6667% 0.0000%}\n.pic3{background-image:url(/coffees.webp);background-position:100.0000% 0.0000%}\n.pic4{background-image:url(/coffees.webp);background-position:0.0000% 33.3333%}\n.pic5{background-image:url(/coffees.webp);background-position:33.3333% 33.3333%}\n.pic6{background-image:url(/coffees.webp);background-position:66.6667% 33.3333%}\n.pic7{background-image:url(/coffees.webp);background-position:100.0000% 33.3333%}\n.pic8{background-image:url(/coffees.webp);background-position:0.0000% 66.6667%}\n.pic9{background-image:url(/coffees.webp);background-position:33.3333% 66.6667%}\n.pic10{background-image:url(/coffees.webp);background-position:66.6667% 66.6667%}\n.pic11{background-image:url(/coffees.webp);background-position:100.0000% 66.6667%}\n.pic12{background-image:url(/coffees.webp);background-position:0.0000% 100.0000%}\n.pic13{background-image:url(/coffees.webp);background-position:33.3333% 100.0000%}\n.pic14{background-image:url(/coffees.webp);background-position:66.6667% 100.0000%}\n.pic15{background-image:url(/coffees.webp);background-position:100.0000% 100.0000%}\n.pic16{background-image:url(/aperitivo.webp);background-position:0.0000% 0.0000%}\n.pic17{background-image:url(/aperitivo.webp);background-position:33.3333% 0.0000%}\n.pic18{background-image:url(/aperitivo.webp);background-position:66.6667% 0.0000%}\n.pic19{background-image:url(/aperitivo.webp);background-position:100.0000% 0.0000%}\n.pic20{background-image:url(/aperitivo.webp);background-position:0.0000% 33.3333%}\n.pic21{background-image:url(/aperitivo.webp);background-position:33.3333% 33.3333%}\n.pic22{background-image:url(/aperitivo.webp);background-position:66.6667% 33.3333%}\n.pic23{background-image:url(/aperitivo.webp);background-position:100.0000% 33.3333%}\n.pic24{background-image:url(/aperitivo.webp);background-position:0.0000% 66.6667%}\n.pic25{background-image:url(/aperitivo.webp);background-position:33.3333% 66.6667%}\n.pic26{background-image:url(/aperitivo.webp);background-position:66.6667% 66.6667%}\n.pic27{background-image:url(/aperitivo.webp);background-position:100.0000% 66.6667%}\n.pic28{background-image:url(/aperitivo.webp);background-position:0.0000% 100.0000%}\n.pic29{background-image:url(/aperitivo.webp);background-position:33.3333% 100.0000%}\n.pic30{background-image:url(/aperitivo.webp);background-position:66.6667% 100.0000%}\n.pic31{background-image:url(/aperitivo.webp);background-position:100.0000% 100.0000%}\n.pic32{background-image:url(/extras.webp);background-position:0.0000% 0.0000%}\n.pic33{background-image:url(/extras.webp);background-position:33.3333% 0.0000%}\n.pic34{background-image:url(/extras.webp);background-position:66.6667% 0.0000%}\n.pic35{background-image:url(/extras.webp);background-position:100.0000% 0.0000%}\n.pic36{background-image:url(/extras.webp);background-position:0.0000% 100.0000%}\n.pic37{background-image:url(/extras.webp);background-position:33.3333% 100.0000%}\n.pic38{background-image:url(/extras.webp);background-position:66.6667% 100.0000%}\n.pic39{background-image:url(/extras.webp);background-position:100.0000% 100.0000%}\n.row{justify-content:flex-start;gap:12px;padding:clamp(4px,1vh,12px) 0}\n.row .mini{width:clamp(36px,5.6svh,56px);border-radius:11px}\n.row span:last-child{margin-left:auto}\n@media(max-width:700px){.row{padding:5px 0;gap:9px}.row .mini{width:clamp(34px,5.2svh,46px)}}\n:host(.big) .row{padding:5px 0}\n:host(.big) .mini{width:34px}\n@media(max-width:370px){:host(.big) .row{flex-wrap:wrap;gap:4px 8px}}\n@media(max-height:740px){.row{padding:3px 0}.row .mini{width:32px}}\n\n:host{display:block;--panel-height:max(560px,var(--available))}\n:host(.big){--panel-height:var(--expanded,var(--available))}\n#sequence,:host(.big) #sequence{height:calc(2 * var(--panel-height));overflow-anchor:none}\n#panel,:host(.big) #panel{height:var(--panel-height);position:sticky;top:calc(var(--head,72px) + var(--available) - var(--panel-height))}\n.layer,.float{pointer-events:none}\n.float{display:grid;place-items:center;transform-origin:50% 50%}\n.drink,:host(.big) .drink{grid-area:1/1;position:relative;left:auto;top:auto;transform-origin:center}\n.drink>svg{display:block;width:100%;height:100%;overflow:visible}\n@keyframes drift{from{transform:translateY(5px) rotate(-4deg)}to{transform:translateY(-5px) rotate(4deg)}}\n@media(max-width:700px){.float{top:14%}#cup{height:69%}#glass{height:90%}}\n@media(max-width:850px){:host(.big) .float{top:17%}:host(.big) #glass{height:83%}}\n.float{grid-template:100% / 100%}\n</style>\n<svg style=\"position:absolute;width:0;height:0\"><defs>\n<symbol id=\"sun\" viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2\"/></symbol>\n<symbol id=\"moon\" viewBox=\"0 0 24 24\"><path d=\"M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z\"/></symbol>\n<symbol id=\"kiosk\" viewBox=\"0 0 44 44\"><path d=\"M3 16 22 5l19 11zM5 16v3q4 7 8 0 5 7 9 0 4 7 9 0 4 7 8 0v-3M8 23v15h28V23M6 31h32M22 5V2m0 3L13 16m9-11 9 11M15 27h6v4\"/></symbol>\n<symbol id=\"pin\" viewBox=\"0 0 24 24\"><path d=\"M12 22S4 14 4 10a8 8 0 1 1 16 0c0 4-8 12-8 12Z\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/></symbol>\n</defs></svg>\n<div id=\"sequence\"><div id=\"panel\"><div class=\"art\">\n<div class=\"layer day\"><div class=\"float\"><div class=\"drink\" id=\"cup\"><svg viewBox=\"100 600 1000 850\" aria-hidden=\"true\"><defs><clipPath id=\"ceramic\" clip-rule=\"evenodd\"><path fill-rule=\"evenodd\" d=\"M143 950C116 835 350 685 599 671Q807 662 850 802C1008 693 1101 846 1018 976Q960 1084 834 1154C775 1396 519 1458 358 1270Q214 1124 143 950Z M866 907Q874 896 884 887C964 781 1025 838 971 939Q936 1005 855 1077Q878 997 866 907Z\"/></clipPath></defs><image href=\"/coffee.jpg\" width=\"1152\" height=\"2048\" clip-path=\"url(#ceramic)\"/></svg></div></div></div><div class=\"layer evening\"><div class=\"float\"><div class=\"drink\" id=\"glass\"><svg viewBox=\"95 290 970 1500\" aria-hidden=\"true\"><defs><clipPath id=\"crystal\"><path d=\"M221 528C203 449 615 339 638 407Q772 628 815 787C843 932 755 1064 674 1122Q650 1134 660 1186L743 1464Q748 1482 777 1478C982 1454 1028 1596 813 1664C557 1761 405 1643 637 1526Q703 1495 694 1461L604 1187Q595 1148 547 1134C356 1097 223 974 229 763Z\"/></clipPath></defs><image href=\"/spritz.jpg\" width=\"1152\" height=\"2048\" clip-path=\"url(#crystal)\"/></svg></div></div></div>\n<div class=\"switch\"></div></div>\n<section class=\"menu\" aria-live=\"polite\"><div class=\"eyebrow\" id=\"label\"></div><div class=\"bar\"><h2 id=\"heading\"></h2></div><div id=\"items\"></div><div class=\"actions\"><button class=\"pill\" id=\"full\">Men\u00f9 completo</button><button class=\"under\" id=\"other\"></button></div></section></div></div>"
 const nav=document.querySelector('header')
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.querySelector('#root .rm')
const $=s=>root.querySelector(s), hour=Number(new Intl.DateTimeFormat('it-IT',{timeZone:'Europe/Rome',hour:'2-digit',hourCycle:'h23'}).format(new Date()))
let first=hour>=17||hour<6, current, photoIndex=+first, second=false
const sequence=$('#sequence'),panel=$('#panel')
const toggle=(en?['Day','Evening']:['Giorno','Sera']).map((name,i)=>'<button data-mode="'+i+'"><svg width="18" height="18"><use href="#'+(i?'moon':'sun')+'"/></svg>'+name+'</button>').join('')
root.querySelectorAll('.switch').forEach(el=>el.innerHTML=toggle)
function row(item,detail=false){
 let price=[].concat(item.price).map(p=>(p/100).toFixed(2).replace('.',',')).join(' / ')
 let note=''
 return '<div class="row"><span class="mini pic'+photos[item.it]+'" aria-hidden="true"></span><span>'+item[lang]+note+'</span><span>€ '+price+'</span></div>'
}
function selectButtons(container,mode){
 root.querySelectorAll(container+' [data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.mode===+mode)))
}
const cup=$('#cup'), glass=$('#glass'), evening=$('.evening')
const copy=[$('#label'),$('.bar'),$('#items'),$('#other')]
let position=+first, frameId, shown
function draw(t){
 position=t
 const u=t*t*(3-2*t)

 // The moving edge reveals the stem, bowl and rim in that order.
 const edge=100*(1-u)
 evening.style.clipPath='inset('+edge+'% 0 0)'
 const turn=34*u
 // Rotate HTML boxes around the same fixed grid center on all browsers.
 cup.style.transform=glass.style.transform='rotate('+turn+'deg)'
 const incoming=t>=.5
 if(shown!==incoming){shown=incoming;updateText(incoming)}
 const fade=Math.min(1,Math.abs(t-.5)*5)
 for(const el of copy){
   el.style.opacity=fade
   el.style.transform='translateY('+((incoming?1:-1)*10*(1-fade))+'px)'
 }
}
function render(night){
 if(night===current)return
 const initial=current===undefined
 current=night
 selectButtons('.art',night)
 cancelAnimationFrame(frameId)
 const destination=+night
 if(initial||reduced()){draw(destination);return}
 let last=performance.now()
 function animate(now){
  const step=Math.max(0,now-last)/510
  last=now
  draw(night?Math.min(1,position+step):Math.max(0,position-step))
  if(position!==destination)frameId=requestAnimationFrame(animate)
 }
 frameId=requestAnimationFrame(animate)
}
function updateText(night){
 $('#label').textContent=en?(night?'Evening menu':'Day menu'):(night?'Menù della sera':'Menù del giorno')
 $('#heading').textContent=night?'Aperitivo':(en?'Coffee':'Caffetteria')
 $('#items').innerHTML=(night?[0,1,2,3,5,10].map(i=>menu[3].items[i]):[menu[0].items[0],menu[0].items[2],menu[0].items[5],menu[4].items[0],menu[0].items[11],menu[1].items[0]]).map(i=>row(i)).join('')
 $('#other').textContent=en?(night?'Day menu':'Evening menu'):(night?'Menù del giorno':'Menù della sera')
}
function track(){
 const start=nav.offsetHeight-sequence.getBoundingClientRect().top
 const range=sequence.offsetHeight-panel.offsetHeight
 const excess=Math.max(0,panel.offsetHeight-(window.innerHeight-nav.offsetHeight))
 const trigger=Math.min(range*.6,excess+Math.min(190,range*.24))
 second=start>(second?trigger*.55:trigger)
 render(second?!first:first)
}
function go(later){
 if(later===second)return
 // Reposition only the sticky track. Both offsets show the same panel.
 const y=nav.offsetHeight-sequence.getBoundingClientRect().top
 const offset=Math.max(0,nav.offsetHeight-panel.getBoundingClientRect().top)
 const range=sequence.offsetHeight-panel.offsetHeight
 const dest=later?range:Math.min(offset,range*.25)
 second=later
 render(later?!first:first)
 window.scrollTo({top:window.scrollY-y+dest,behavior:'instant'})
}
 function resize(){
  thisHost.parentElement.style.setProperty('--drink-nav',nav.offsetHeight+'px')
  thisHost.style.setProperty('--head',nav.offsetHeight+'px')
  const big=document.documentElement.matches('.lt1,.lt2')
  thisHost.classList.toggle('big',big)
  if(big){
    const stack=matchMedia('(max-width:850px)').matches
    const menuHeight=Array.from($('.menu').children).reduce((sum,el)=>sum+el.offsetHeight,0)+68
    const min=(stack?$('.art').offsetHeight:0)+menuHeight
    thisHost.style.setProperty('--expanded','max(var(--available),'+min+'px)')
  }else thisHost.style.removeProperty('--expanded')
  track()
 }
 const thisHost=this
 new ResizeObserver(resize).observe(nav)
 new MutationObserver(resize).observe(document.documentElement,{attributes:true,attributeFilter:['class']})
 new ResizeObserver(resize).observe($('#items'))
 root.querySelectorAll('.art button').forEach(b=>b.onclick=()=>go(!!+b.dataset.mode!==first))
 $('#other').onclick=()=>go(!second)
 $('#full').textContent=en?'Full menu':'Menù completo'
 $('#full').onclick=()=>document.querySelector('#menu').scrollIntoView({behavior:reduced()?'instant':'smooth'})
 const hero=document.querySelector('section[aria-labelledby="hero-title"]')
 hero.querySelectorAll('[role=group] button').forEach((b,i)=>b.addEventListener('click',()=>{first=!!i;second=false;render(first)}))
 window.addEventListener('scroll',track,{passive:true})
 window.addEventListener('resize',resize)
 resize()
}
})
