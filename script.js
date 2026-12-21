const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
let mode = "linear", current = null, correctTotal = 0, attempted = 0, lastKey = "";
const COLORS = {linear:"#6959dc", quadratic:"#159b83"};
const linearFields = [
  ["slope","Slope (m)"],["yint","Y-intercept"],["xint","X-intercept"],["trend","Line behavior"]
];
const quadraticFields = [
  ["vertex","Vertex (h, k)"],["axis","Axis of symmetry (x = )"],["opening","Opening direction"],["extreme","Minimum / maximum"],["yint","Y-intercept"],["roots","X-intercepts"],["domain","Domain"],["range","Range"]
];
const rand = (a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const clean = n => Math.abs(n)<1e-9 ? 0 : Number(n.toFixed(4));
const fmt = n => {n=clean(n); return Number.isInteger(n)?String(n):String(n)};
const eqNum = (a,b) => Math.abs(Number(a)-b)<0.011;
const key = q => q.kind+"|"+q.a+"|"+q.b+"|"+q.c+"|"+q.type;

function makeLinear(){
  const d=$("#difficulty").value;
  let q;
  do {
    if(d==="Beginner"){
      const type=rand(1,5);
      if(type===1) q={kind:"linear",type:"standard",a:rand(1,3),b:rand(-4,4),c:0};
      else if(type===2) q={kind:"linear",type:"standard",a:rand(-3,-1),b:rand(-4,4),c:0};
      else if(type===3) q={kind:"horizontal",a:0,b:0,c:rand(-5,5)};
      else if(type===4) q={kind:"vertical",a:0,b:rand(-5,5),c:0};
      else q={kind:"linear",type:"standard",a:rand(1,3),b:0,c:0};
    } else if(d==="Intermediate"){
      const type=rand(1,7);
      if(type===1)q={kind:"linear",type:"standard",a:rand(1,5),b:rand(-8,8),c:0};
      else if(type===2)q={kind:"linear",type:"standard",a:rand(-5,-1),b:rand(-8,8),c:0};
      else if(type===3)q={kind:"horizontal",a:0,b:0,c:rand(-8,8)};
      else if(type===4)q={kind:"vertical",a:0,b:rand(-8,8),c:0};
      else q={kind:"linear",type:"standard",a:rand(-5,5)||2,b:rand(-9,9),c:0};
    } else {
      const type=rand(1,8);
      if(type===1)q={kind:"horizontal",a:0,b:0,c:rand(-12,12)};
      else if(type===2)q={kind:"vertical",a:0,b:rand(-12,12),c:0};
      else q={kind:"linear",type:"standard",a:rand(-8,8)||3,b:rand(-12,12),c:0};
    }
  } while(key(q)===lastKey);
  lastKey=key(q); return q;
}
function makeQuadratic(){
  const d=$("#difficulty").value; let a,h,k,b,c;
  if(d==="Beginner"){
    a=rand(1,2); h=0; k=rand(-4,4); b=0; c=k;
  } else if(d==="Intermediate"){
    a=rand(1,3)*(Math.random()<.25?-1:1); h=rand(-2,2); k=rand(-5,5);
    b=-2*a*h; c=a*h*h+k;
  } else {
    a=rand(1,4)*(Math.random()<.5?-1:1); b=rand(-6,6); c=rand(-7,7);
    h=-b/(2*a); k=a*h*h+b*h+c;
  }
  let q; do {q={kind:"quadratic",a,b,c,h,k};}while(key(q)===lastKey);
  lastKey=key(q); return q;
}
function equation(q){
  if(q.kind==="horizontal")return `y = ${fmt(q.c)}`;
  if(q.kind==="vertical")return `x = ${fmt(q.b)}`;
  if(q.kind==="linear")return `y = ${term(q.a,"x")} ${signed(q.b)}`;
  return `y = ${poly(q.a,q.b,q.c)}`;
}
function signed(n){return n<0?`− ${fmt(Math.abs(n))}`:`+ ${fmt(n)}`}
function term(a,v){if(a===1)return v;if(a===-1)return "−"+v;return fmt(a)+v}
function poly(a,b,c){let s=term(a,"x²");if(b!==0)s+=` ${b<0?"−":"+"} ${fmt(Math.abs(b))}x`;if(c!==0)s+=` ${c<0?"−":"+"} ${fmt(Math.abs(c))}`;return s}
function value(q,x){return q.kind==="linear"?q.a*x+q.b:q.a*x*x+q.b*x+q.c}
function roots(q){
  const D=q.b*q.b-4*q.a*q.c;
  if(D< -1e-8)return [];
  if(Math.abs(D)<1e-8)return [clean(-q.b/(2*q.a))];
  return [clean((-q.b-Math.sqrt(D))/(2*q.a)),clean((-q.b+Math.sqrt(D))/(2*q.a))].sort((a,b)=>a-b);
}
function newQuestion(){
  current=mode==="linear"?makeLinear():makeQuadratic();
  $("#equation").textContent=equation(current);
  $("#questionType").textContent=mode.toUpperCase();
  $("#topicEyebrow").textContent=mode==="linear"?"LINEAR FUNCTIONS":"QUADRATIC FUNCTIONS";
  $("#topicTitle").textContent=mode==="linear"?"Find the missing values":"Explore the parabola";
  $("#questionPrompt").textContent=mode==="linear"?"Complete the table for the function:":"Complete the table and identify the key features:";
  $("#questionHint").textContent=mode==="linear"?"Substitute each x-value into the equation. For a vertical line, use the listed y-values to form points.":"Substitute each x-value into the equation. Use the vertex form or complete the square to identify its features.";
  $("#featuresTitle").textContent=mode==="linear"?"Identify the line features":"Identify the quadratic features";
  $("#legendText").textContent=mode==="linear"?"Linear graph":"Quadratic graph";
  $("#legendDot").style.background=COLORS[mode];
  const xs=mode==="linear"?[-2,-1,0,1,2]:[-3,-2,-1,0,1,2,3];
  const tbody=$("#valueTable tbody");tbody.innerHTML="";
  xs.forEach((x,i)=>{
    let rowX=x, y;
    if(current.kind==="vertical"){rowX=current.b;y=x;}
    else y=value(current,x);
    const tr=document.createElement("tr");
    tr.innerHTML=`<td>${fmt(rowX)}</td><td><input type="number" step="any" data-index="${i}" aria-label="y value ${i+1}" placeholder="?"></td><td class="status" id="rowStatus${i}">—</td>`;
    tbody.appendChild(tr);
  });
  const fields=mode==="linear"?linearFields:quadraticFields;
  $("#featureInputs").innerHTML=fields.map(([id,label])=>`<div class="feature-field"><label for="f_${id}">${label}</label><input id="f_${id}" autocomplete="off" placeholder="Your answer"></div>`).join("");
  $("#explanation").classList.add("hidden");$("#feedback").textContent="Complete the table and feature questions, then check your work.";
  drawGraph(false);
}
function expectedFeatures(q){
  if(q.kind==="horizontal")return {slope:"0",yint:fmt(q.c),xint:q.c===0?"all x-values":"none",trend:"neither increasing nor decreasing"};
  if(q.kind==="vertical")return {slope:"undefined",yint:"none",xint:fmt(q.b),trend:"neither increasing nor decreasing"};
  const xint=Math.abs(q.a)<1e-9?"none":fmt(-q.b/q.a);
  return {slope:fmt(q.a),yint:fmt(q.b),xint:Math.abs(q.a)<1e-9?"none":xint,trend:q.a>0?"increasing":q.a<0?"decreasing":"neither increasing nor decreasing"};
}
function expectedQuadratic(q){
  const rs=roots(q); const range=q.a>0?`y ≥ ${fmt(q.k)}`:`y ≤ ${fmt(q.k)}`;
  return {vertex:`(${fmt(q.h)}, ${fmt(q.k)})`,axis:fmt(q.h),opening:q.a>0?"upward":"downward",extreme:q.a>0?`minimum ${fmt(q.k)}`:`maximum ${fmt(q.k)}`,yint:fmt(q.c),roots:rs.length?rs.map(fmt).join(", "):"no real roots",domain:"all real numbers",range};
}
function norm(s){return String(s??"").trim().toLowerCase().replace(/[−]/g,"-").replace(/\s+/g,"").replace(/,/g,",")}
function featureCorrect(id,actual,expected){
  const a=norm(actual),e=norm(expected);
  if(id==="vertex")return a===e || a.replace(/[()]/g,"")===e.replace(/[()]/g,"");
  if(id==="roots"){
    if(e==="norealroots"||e==="none")return ["none","no real roots","no real x-intercepts"].includes(a);
    const nums=(String(actual).match(/-?\d*\.?\d+/g)||[]).map(Number).sort((x,y)=>x-y);
    const ex=expected.split(",").map(Number).sort((x,y)=>x-y);
    return nums.length===ex.length&&nums.every((v,i)=>eqNum(v,ex[i]));
  }
  if(id==="axis"){
    const v=a.startsWith("x=")?a.slice(2):a;return eqNum(v,Number(expected));
  }
  if(id==="slope"&&expected==="undefined")return ["undefined","no slope","not defined"].includes(a);
  if(["xint","yint","extreme"].includes(id)&&expected==="none")return ["none","does not exist","no y-intercept"].includes(a);
  if(id==="range")return a===e || (a.includes("y")&&a.includes(fmt(current.k))&&(current.a>0?a.includes(">")||a.includes("≥"):a.includes("<")||a.includes("≤")));
  if(id==="domain")return ["allrealnumbers","allreal","(-infinity,infinity)","(-∞,∞)","r","allx"].includes(a);
  if(id==="trend")return a.includes(expected.split(" ")[0]) || (expected.startsWith("neither")&&a.includes("neither"));
  if(id==="opening")return a.includes(expected);
  if(id==="extreme")return a.includes(expected.split(" ")[0])&&a.includes(expected.split(" ")[1]);
  if(expected==="all x-values")return ["allx","allx-values","infinitelymany"].includes(a);
  if(expected==="no real roots"||expected==="none")return ["none","no real roots","doesnotexist"].includes(a);
  return a===e || (Number.isFinite(Number(a))&&Number.isFinite(Number(e))&&eqNum(a,e));
}
function check(){
  const q=current;let score=0,total=0;const lines=[];
  const xs=mode==="linear"?[-2,-1,0,1,2]:[-3,-2,-1,0,1,2,3];
  xs.forEach((x,i)=>{
    const input=$(`#valueTable input[data-index="${i}"]`);
    const expected=q.kind==="vertical"?x:value(q,x);
    const ok=input.value!==""&&eqNum(input.value,expected);total++;
    const status=$(`#rowStatus${i}`);status.textContent=ok?"Correct":"Expected: "+fmt(expected);status.className="status "+(ok?"correct":"incorrect");
    input.style.borderColor=ok?"#20a994":"#dc5e67";if(ok)score++;
    lines.push(`<div class="solution-line"><strong>Table row ${i+1}:</strong> ${q.kind==="vertical"?`x = ${fmt(q.b)}, y = ${fmt(x)}`:`y = ${fmt(expected)}`} ${ok?"✓":"— Correct value: "+fmt(expected)}</div>`);
  });
  const expected=mode==="linear"?expectedFeatures(q):expectedQuadratic(q);
  Object.entries(expected).forEach(([id,val])=>{
    const input=$("#f_"+id);if(!input)return;const ok=featureCorrect(id,input.value,val);total++;
    input.style.borderColor=ok?"#20a994":"#dc5e67";if(ok)score++;
    lines.push(`<div class="solution-line"><strong>${(mode==="linear"?linearFields:quadraticFields).find(f=>f[0]===id)[1]}:</strong> ${ok?"Correct ✓":`Correct answer: ${val}`}</div>`);
  });
  attempted++;correctTotal+=score;
  $("#totalCorrect").textContent=correctTotal;$("#totalAttempted").textContent=attempted;$("#sideScore").innerHTML=`${correctTotal} <small>correct</small>`;
  $("#sideProgress").style.width=(total?score/total*100:0)+"%";$("#sideAccuracy").textContent=`${score} of ${total} correct in this question`;
  $("#feedback").textContent=`You got ${score} out of ${total} answers correct (${Math.round(score/total*100)}%).`;
  $("#scoreChip").textContent=`Score: ${score}/${total}`;
  let method="";
  if(mode==="linear"){
    method=q.kind==="vertical"?`A vertical line has equation x = ${fmt(q.b)}. Its slope is undefined.`:q.kind==="horizontal"?`A horizontal line has equation y = ${fmt(q.c)} and slope 0.`:`For y = mx + c, the slope is m = ${fmt(q.a)} and the y-intercept is c = ${fmt(q.b)}. Set y = 0 to find the x-intercept.`;
  }else{
    method=`The axis of symmetry is x = −b/(2a) = ${fmt(q.h)}. Substitute this x-value to get the vertex (${fmt(q.h)}, ${fmt(q.k)}). Since a = ${fmt(q.a)} ${q.a>0?"is positive, the parabola opens upward and has a minimum.":"is negative, the parabola opens downward and has a maximum."} The discriminant is b² − 4ac = ${fmt(q.b*q.b-4*q.a*q.c)}.`;
  }
  $("#solutionText").innerHTML=`<p><strong>How to solve it:</strong> ${method}</p>${lines.join("")}`;
  $("#explanation").classList.remove("hidden");drawGraph(true);
}
function drawGraph(showCorrect){
  const canvas=$("#graphCanvas"),ctx=canvas.getContext("2d"),w=canvas.width,h=canvas.height;
  ctx.clearRect(0,0,w,h);const range=mode==="linear"?10:12,scale=Math.min(w,h)/(range*2+2),cx=w/2,cy=h/2;
  const X=x=>cx+x*scale,Y=y=>cy-y*scale;
  ctx.fillStyle=getComputedStyle(document.body).getPropertyValue("--surface2").trim()||"#f8f8fd";ctx.fillRect(0,0,w,h);
  ctx.strokeStyle=document.body.classList.contains("dark")?"#3a3d56":"#e6e7f0";ctx.lineWidth=1;
  for(let i=-range;i<=range;i++){ctx.beginPath();ctx.moveTo(X(i),0);ctx.lineTo(X(i),h);ctx.stroke();ctx.beginPath();ctx.moveTo(0,Y(i));ctx.lineTo(w,Y(i));ctx.stroke();}
  ctx.strokeStyle=document.body.classList.contains("dark")?"#c3c5d8":"#555873";ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(0,Y(0));ctx.lineTo(w,Y(0));ctx.stroke();ctx.beginPath();ctx.moveTo(X(0),0);ctx.lineTo(X(0),h);ctx.stroke();
  ctx.fillStyle=getComputedStyle(document.body).getPropertyValue("--muted");ctx.font="12px DM Sans";
  for(let i=-range;i<=range;i+=2){ctx.fillText(i,X(i)+4,Y(0)+16);if(i!==0)ctx.fillText(i,X(0)+7,Y(i)-4);}
  ctx.fillText("x",w-17,Y(0)-9);ctx.fillText("y",X(0)+9,14);
  if(!current)return;
  const color=COLORS[mode];ctx.strokeStyle=color;ctx.lineWidth=3;ctx.beginPath();let started=false;
  if(current.kind==="vertical"){ctx.moveTo(X(current.b),0);ctx.lineTo(X(current.b),h);started=true;}
  else if(current.kind==="horizontal"){ctx.moveTo(0,Y(current.c));ctx.lineTo(w,Y(current.c));started=true;}
  else{
    for(let px=-range*scale;px<=range*scale;px+=2){const x=px/scale,y=value(current,x);if(y>range+1||y< -range-1){started=false;continue;}if(!started){ctx.moveTo(X(x),Y(y));started=true;}else ctx.lineTo(X(x),Y(y));}
  }
  if(started)ctx.stroke();
  const xs=mode==="linear"?[-2,-1,0,1,2]:[-3,-2,-1,0,1,2,3];
  xs.forEach(x=>{const px=current.kind==="vertical"?current.b:x,py=current.kind==="vertical"?x:value(current,x);if(Math.abs(px)<=range&&Math.abs(py)<=range){ctx.beginPath();ctx.arc(X(px),Y(py),5,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();}});
  if(mode==="quadratic"){ctx.fillStyle=color;ctx.font="bold 12px DM Sans";ctx.fillText("Vertex",X(current.h)+9,Y(current.k)-10);}
}
function setMode(m){
  mode=m;$("#dashboardView").classList.add("hidden");$("#practiceView").classList.remove("hidden");
  $("#pageTitle").textContent=m==="linear"?"Linear Functions":"Quadratic Functions";
  $$(".nav-item[data-section]").forEach(b=>b.classList.toggle("active",b.dataset.section===m));
  newQuestion();$("#sidebar").classList.remove("open");
}
$$("[data-go]").forEach(b=>b.addEventListener("click",()=>setMode(b.dataset.go)));
$$(".nav-item[data-section]").forEach(b=>b.addEventListener("click",()=>{
  const s=b.dataset.section;if(s==="dashboard"){$("#dashboardView").classList.remove("hidden");$("#practiceView").classList.add("hidden");$("#pageTitle").textContent="Welcome to MathSpace";$$(".nav-item").forEach(x=>x.classList.remove("active"));b.classList.add("active");}
  else setMode(s);
}));
$("#moreQuestion").addEventListener("click",newQuestion);$("#checkAnswers").addEventListener("click",check);
$("#difficulty").addEventListener("change",newQuestion);
$("#themeToggle").addEventListener("click",()=>{document.body.classList.toggle("dark");if(current)drawGraph(false);});
$("#menuToggle").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
window.addEventListener("resize",()=>{if(current)drawGraph(false)});
drawGraph(false);
