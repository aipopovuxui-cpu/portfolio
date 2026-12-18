// Place the display, UI, metal edges and stand in one coordinate system.
// The perspective rotates about the physical centre of the screen. The camera
// frames a different point in the native 1920 px UI on each approach.
// yaw, tilt, left, top, reading width (coordinates within each 1920px screen)
const poses=[
  [27,-7,336,84,446],
  [-21,5,338,111,645],
  [24,6,518,123,497],
  [-28,-4,350,137,510],
  [21,-7,1186,428,486],
  [-23,5,98,88,456]
]
export function desktop(item,i){
  return `<div class="shot scene computer" data-pose="${i}">
    <div class="camera"><div class="swivel">
      <div class="support"></div><div class="foot"></div>
      <div class="edge left-edge"></div><div class="edge right-edge"></div>
      <div class="lip top-lip"></div><div class="lip bottom-lip"></div>
      <div class="monitor-face"><img class="screen-content" src="${item.src}" width="1920" height="960" loading="lazy" decoding="async" alt="${item.alt}"></div>
    </div></div>
  </div>`
}
export function moveDesktops(){
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  for(const scene of document.querySelectorAll('.computer')){
    const [pan,tilt,left,top,area]=poses[+scene.dataset.pose]
    const img=scene.querySelector('img')
    let active=false, ready=false, moves=[]
    const sync=()=>{
      for(const move of moves){
        if(reduce.matches){move.pause();move.currentTime=0}
        else if(ready&&active&&!document.hidden)move.play()
        else move.pause()
      }
    }
    function size(){
      const w=scene.clientWidth,h=scene.clientHeight
      if(!w||!h)return
      const time=moves[0]?.currentTime||0
      moves.forEach(m=>m.cancel())
      const far=Math.min(w/2100,h/1720)
      // Use a 1:1, pixel-aligned close-up wherever the selected fields fit.
      const narrow=scene.dataset.pose==='1'&&w<456
      const frameWidth=narrow?390:area
      const near=scene.dataset.pose==='0'?w/area:Math.min(w>660?1.18:1,w/frameWidth)
      const bounds=scene.getBoundingClientRect()
      const align=(origin,offset)=>Math.round(origin+offset)-origin
      const x=Math.min(left+w/(2*near),1920-w/(2*near))
      const y=Math.min(top+h/(2*near),956-h/(2*near))
      const elevation=h*.345-772*far
      const approach=(scale,dx,dy)=>'translate('+dx+'px,'+dy+'px) scale('+scale+')'
      const pose=(yaw,pitch)=>'perspective(3750px) rotateY('+yaw+'deg) rotateX('+(-6+pitch*.35)+'deg)'
      const close=approach(near,align(bounds.left+bounds.width/2,(960-x)*near),align(bounds.top+bounds.height/2,(480-y)*near))
      const distant=approach(far,pan*far*2,elevation)
      const turn=(from,mid,to)=>[
        {offset:0,transform:from},{offset:.12,transform:from,easing:'cubic-bezier(.5,0,.25,1)'},
        {offset:.37,transform:mid},{offset:.74,transform:mid,easing:'cubic-bezier(.5,0,.35,1)'},
        {offset:1,transform:to}
      ]
      const opts={duration:9500,iterations:Infinity,direction:'alternate',fill:'both'}
      moves=[
        scene.querySelector('.camera').animate(turn(distant,close,approach(far,-pan*far*2,elevation)),opts),
        scene.querySelector('.swivel').animate(turn(pose(pan,tilt),'perspective(3750px) rotateY(0deg) rotateX(0deg)',pose(-pan,-tilt)),opts),
        // Pre-filter fine lines while the 1920px screen is at a distant angle.
        img.animate([
          {offset:0,filter:"blur(1.25px)"},{offset:.12,filter:"blur(1.25px)"},
          {offset:.24,filter:"none"},{offset:.86,filter:"none"},
          {offset:1,filter:"blur(1.25px)"}
        ],opts)
      ]
      for(const m of moves)m.currentTime=time
      sync()
    }
    new ResizeObserver(size).observe(scene)
    new IntersectionObserver(([entry])=>{
      active=entry.isIntersecting&&entry.intersectionRatio>=.18
      sync()
    },{threshold:[0,.18]}).observe(scene)
    img.decode().then(()=>{ready=true;sync()}).catch(()=>img.addEventListener('load',()=>{ready=true;sync()},{once:true}))
    document.addEventListener('visibilitychange',sync)
    reduce.addEventListener('change',sync)
  }
}
