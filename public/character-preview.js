const ctx = document.querySelector("#preview").getContext("2d");
const me = null;
const settings = { showNames: true };
const toScreen = p => p;
function drawSpriteShadow(x,y,w,h){ctx.fillStyle="#0005";ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill();}
function drawName(x,y,text,color){ctx.fillStyle=color;ctx.textAlign="center";ctx.font="12px system-ui";ctx.fillText(text,x,y);}
let walking = true;
document.querySelector("#motion").onclick = () => {
  walking = !walking;
  document.querySelector("#motion").textContent = walking ? "Pausar caminhada" : "Retomar caminhada";
};
let lastTime = performance.now(), travel = 0;
function preview(now){
  const dt = Math.min(50,now-lastTime);lastTime=now;
  if(walking)travel+=dt*0.19;
  ctx.clearRect(0,0,960,650);
  const system=window.ASTERIA_SPRITES;
  if(system?.guardianFrames){
    document.querySelector("#status").textContent="16 quadros carregados · escala de jogo 80 px · sem conta ou banco de dados";
    ["south","west","east","north"].forEach((direction,row)=>{
      const y=125+row*155;
      drawName(60,y-60,["Sul","Oeste","Leste","Norte"][row],"#cbbb8f");
      for(let frame=0;frame<4;frame++){
        const x=175+frame*145;
        ctx.fillStyle="#ffffff05";ctx.fillRect(x-58,y-100,116,128);
        ctx.fillStyle="#b5a369";ctx.fillRect(x-45,y+10,90,1);
        system.draw({className:"Guardião",direction,moving:false},x,y,80,frame);
        drawName(x,y+29,["Parado","Passo A","Transição","Passo B"][frame],"#a9bdb3");
      }
      const actor={id:direction,x:820+Math.sin(travel/120)*24,y,name:"Caminhada",level:1,className:"Guardião",direction,moving:walking,floor:1};
      system.visualPositions.set(direction,{x:actor.x,y,seenAt:now,walking,travel});
      drawSpriteShadow(actor.x,y+10,19,5);
      system.draw(actor,actor.x,y,80);
    });
  }
  requestAnimationFrame(preview);
}
requestAnimationFrame(preview);
