/* V2.17: subtle depth on project/evidence cards; keyboard and touch retain normal links. */
(()=>{
 'use strict';
 const app=document.querySelector('#app');if(!app)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const fine=matchMedia('(hover: hover) and (pointer: fine)');
 const selector='.pf-hiring-card,.pf-resource-card,.dash-output,.play-tile,.pf-support-link';
 const observed=new WeakSet();
 let observer=null,active=null,frame=0,pending=null;
 function clear(card){if(!card)return;card.classList.remove('pf-motion-tilting');card.style.removeProperty('--pf-rx');card.style.removeProperty('--pf-ry')}
 function reset(){if(frame)cancelAnimationFrame(frame);frame=0;pending=null;clear(active);active=null}
 function getCard(e){return e.target instanceof Element?e.target.closest(selector):null}
 function apply(){frame=0;if(!pending||reduced.matches||!fine.matches)return;const {card,x,y}=pending;if(!card.isConnected||card!==active)return;const r=card.getBoundingClientRect();if(!r.width||!r.height)return;const clamp=n=>Math.max(-1,Math.min(1,n));const nx=clamp((x-r.left-r.width/2)/(r.width/2));const ny=clamp((y-r.top-r.height/2)/(r.height/2));const max=card.classList.contains('pf-hiring-feature')?2.75:4.25;card.style.setProperty('--pf-rx',(-ny*max).toFixed(2)+'deg');card.style.setProperty('--pf-ry',(nx*max).toFixed(2)+'deg');card.classList.remove('pf-motion-enter');card.classList.add('pf-motion-tilting')}
 function scan(){if(active&&!active.isConnected)reset();let cards=[...app.querySelectorAll(selector)];if(!reduced.matches&&'IntersectionObserver'in window&&!observer){observer=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;observer.unobserve(entry.target);if(!reduced.matches){entry.target.classList.add('pf-motion-enter');const finish=()=>entry.target.classList.remove('pf-motion-enter');entry.target.addEventListener('animationend',finish,{once:true});entry.target.addEventListener('animationcancel',finish,{once:true})}}},{threshold:.14})}
 cards.forEach((card,i)=>{card.classList.add('pf-motion-card');if(observed.has(card))return;observed.add(card);card.style.setProperty('--pf-enter-delay',Math.min(i%3,2)*55+'ms');if(observer&&!reduced.matches)observer.observe(card)})}
 app.addEventListener('pointermove',e=>{if(reduced.matches||!fine.matches||e.pointerType==='touch')return;const card=getCard(e);if(!card){reset();return}if(active!==card){clear(active);active=card}pending={card,x:e.clientX,y:e.clientY};if(!frame)frame=requestAnimationFrame(apply)},{passive:true});
 app.addEventListener('pointerout',e=>{if(active&&(!(e.relatedTarget instanceof Node)||!active.contains(e.relatedTarget)))reset()},{passive:true});
 app.addEventListener('pointerleave',reset,{passive:true});
 app.addEventListener('pointercancel',reset,{passive:true});
 window.addEventListener('blur',reset);window.addEventListener('hashchange',reset);
 reduced.addEventListener('change',()=>{reset();if(reduced.matches){observer?.disconnect();observer=null;app.querySelectorAll('.pf-motion-enter').forEach(el=>el.classList.remove('pf-motion-enter'))}else scan()});
 new MutationObserver(scan).observe(app,{childList:true,subtree:true});scan();
})();
