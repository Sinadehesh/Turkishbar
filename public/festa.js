const section=document.getElementById('festa')
if(section){
const stage=section.querySelector('.festa-stage'), nav=document.querySelector('header')
const prints=[...stage.querySelectorAll('.festa-print')], tabs=[...stage.querySelectorAll('button')]
let selected=-1
function show(i){
 if(selected===i)return
 selected=i
 prints.forEach((card,k)=>{
 const side=[0,1,2,-1][(k-i+4)%4]
 card.dataset.side=side
 card.setAttribute('aria-hidden',String(!!side))
 tabs[k].setAttribute('aria-pressed',String(!side))
 })
 stage.querySelector('.festa-caption').textContent=tabs[i].ariaLabel
}
function step(){return (section.offsetHeight-stage.offsetHeight)/3}
function update(){
 const distance=nav.offsetHeight-section.getBoundingClientRect().top
 show(Math.min(3,Math.max(0,Math.round(distance/Math.max(1,step())))))
}
function size(){section.style.setProperty('--top',nav.offsetHeight+'px');update()}
tabs.forEach((button,i)=>button.onclick=()=>{
 const y=scrollY+section.getBoundingClientRect().top-nav.offsetHeight+i*step()
 window.scrollTo({top:y,behavior:'instant'})
 show(i)
})
new ResizeObserver(size).observe(nav)
window.addEventListener('resize',size)
window.addEventListener('scroll',update,{passive:true})
size()
}
