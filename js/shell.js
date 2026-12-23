// UI v3 shell: phone bottom sheet + the "strength mix" bar in the summary. Reads app state, never changes it.
(function(){
  const side=$("side"),phone=()=>innerWidth<=860&&!document.documentElement.classList.contains("embed");
  /* ---- bottom sheet ---- */
  const grip=document.createElement("button");
  grip.type="button";grip.className="sheet-grip";side.prepend(grip);
  const ORDER=["peek","half","full"];
  function setSheet(s){side.dataset.sheet=s;side.style.height="";if(s==="peek")side.scrollTop=0;
    grip.setAttribute("aria-expanded",s!=="peek");grip.setAttribute("aria-label",s==="full"?"Kecilkan panel":"Buka panel lebih besar")}
  setSheet("peek");
  let y0=null,h0=0,moved=false;
  grip.addEventListener("pointerdown",e=>{y0=e.clientY;h0=side.offsetHeight;moved=false;grip.setPointerCapture(e.pointerId);side.classList.add("drag")});
  grip.addEventListener("pointermove",e=>{if(y0==null)return;const d=y0-e.clientY;if(Math.abs(d)>5)moved=true;if(moved)side.style.height=Math.max(120,Math.min(innerHeight-150,h0+d))+"px"});
  const end=()=>{if(y0==null)return;y0=null;side.classList.remove("drag");if(!moved)return;
    const f=side.offsetHeight/innerHeight;setSheet(f<.3?"peek":f<.62?"half":"full")};
  grip.addEventListener("pointerup",end);grip.addEventListener("pointercancel",end);
  grip.addEventListener("click",()=>{if(moved){moved=false;return}const i=ORDER.indexOf(side.dataset.sheet);setSheet(ORDER[(i+1)%3])});
  // The app scrolls between map and panel on phones; here that means moving the sheet.
  const nativeScroll=Element.prototype.scrollIntoView;
  side.scrollIntoView=function(o){if(phone()){side.scrollTop=0;setSheet("half")}else nativeScroll.call(side,o)};
  $("map").scrollIntoView=function(o){if(phone())setSheet("peek");else nativeScroll.call($("map"),o)};
  document.querySelector(".tabs").addEventListener("click",e=>{const b=e.target.closest("[role=tab]");if(!b||!phone())return;side.scrollTop=0;if(side.dataset.sheet==="peek")setSheet("half")});
  document.addEventListener("click",e=>{if(phone()&&e.target.closest("[data-go]"))side.scrollTop=0});
  let w=innerWidth;addEventListener("resize",()=>{if(innerWidth!==w){w=innerWidth;map.invalidateSize()}});
  if(phone())map.setMinZoom(2.75);
  setTimeout(()=>{map.invalidateSize();if(!state.sel&&!state.cview&&!state.prov)map.fitBounds(IDN_BOUNDS,{padding:[10,10],animate:false})},60);
  /* ---- strength mix ---- */
  const mix=document.createElement("div");mix.className="mix";$("summaryLead").after(mix);
  function drawMix(list){
    const n=[0,0,0,0,0];list.forEach(d=>n[frpLv(d.frp)]++);const t=list.length;mix.hidden=!t;if(!t)return;
    const names=[1,2,3,4].map(i=>FRP_LBL[i]);
    mix.innerHTML='<div class="bar" aria-hidden="true">'+[1,2,3,4].map(i=>n[i]?'<i style="flex:'+n[i]+' 1 0;background:var(--frp'+i+')"></i>':"").join("")+'</div><dl class="key">'+[1,2,3,4].map((i,k)=>'<div style="--c:var(--frp'+i+')"><dt>'+names[k]+'</dt><dd>'+fmtNum(n[i])+'</dd></div>').join("")+'</dl>';
  }
  onHook("update",drawMix);
  if(DATA.length)update();
})();
