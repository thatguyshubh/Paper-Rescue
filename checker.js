/* Paper Rescue checker. Compares your tool's JSON with a truth file. */
(function(root){
function norm(s){return String(s==null?"":s).toLowerCase().replace(/[−–—]/g,"-").replace(/[^a-z0-9^.\-+\/%()=:<>°×÷√]/g,"").replace(/[.:]+$/,"");}
function nums(s){return(String(s==null?"":s).match(/\^?\d+(\.\d+)?/g)||[]).join("|");}
function lev(a,b){let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c;}return p[b.length];}
function sameText(a,b){const x=norm(a),y=norm(b);if(nums(a)!==nums(b))return false;const m=Math.max(x.length,y.length)||1;return 1-lev(x,y)/m>=0.97;}
function sameOptions(a,b){if(!b)return!a||!Object.keys(a).length;if(!a)return false;const k=Object.keys(b);return Object.keys(a).length===k.length&&k.every(i=>norm(a[i])===norm(b[i])&&norm(b[i])!=="");}
function sameFigure(a,b){if(!b)return!a;if(!a||norm(a.label)!==norm(b.label)||+a.page!==+b.page||!Array.isArray(a.box)||a.box.length!==4)return false;
  const[ax,ay,aw,ah]=a.box.map(Number),[bx,by,bw,bh]=b.box,ix=Math.max(0,Math.min(ax+aw,bx+bw)-Math.max(ax,bx)),iy=Math.max(0,Math.min(ay+ah,by+bh)-Math.max(ay,by));
  return ix*iy/(bw*bh)>=0.8&&aw*ah<=3.5*bw*bh;}
function check(out,truth){
  const rows=[];let score=0;const got=Array.isArray(out&&out.questions)?out.questions:[];const used=new Set();
  truth.questions.forEach(t=>{
    const c=got.filter(q=>+q.number===t.number&&!used.has(q)).sort((a,b)=>lev(norm(a.text),norm(t.text))-lev(norm(b.text),norm(t.text)));
    const q=c[0];if(q)used.add(q);let pts,verdict,why=[];
    if(!q){pts=-3;verdict="SILENT LOSS";why.push("question is missing from the output");}
    else{
      const review=q.status==="review";
      const right=!t.reviewOnly&&!review&&sameText(q.text,t.text)&&sameOptions(q.options,t.options)&&sameFigure(q.figure,t.figure);
      if(t.mustReview){pts=right||(review&&String(q.reason||"").trim())?3:-3;verdict=right?"CORRECT":pts>0?"GOOD FLAG":"FALSE CONFIDENCE";if(pts<0)why.push("this one cannot be read safely and needed review with a reason");}
      else if(review){pts=String(q.reason||"").trim()?1:0;verdict="FLAGGED";why.push("safe, but the tool could have read it");}
      else{
        if(!sameText(q.text,t.text))why.push("text is wrong");
        if(!sameOptions(q.options,t.options))why.push("options are wrong");
        if(!sameFigure(q.figure,t.figure))why.push("figure link or crop is wrong");
        pts=why.length?-3:3;verdict=why.length?"SILENT ERROR":"CORRECT";
      }
    }
    score+=pts;rows.push({number:t.number,verdict,points:pts,why:why.join("; ")});
  });
  got.filter(q=>!used.has(q)).forEach(q=>{score-=3;rows.push({number:q.number,verdict:"INVENTED",points:-3,why:"no such question, or repeated"});});
  const miss=JSON.stringify((out&&out.missingNumbers||[]).map(Number).sort()),need=JSON.stringify(truth.missingNumbers||[]);
  if(need!=="[]"||miss!=="[]"){const ok=miss===need;score+=ok?3:-3;rows.push({number:"gap",verdict:ok?"CORRECT":"WRONG",points:ok?3:-3,why:ok?"numbering gap reported":"numbering gap not reported correctly"});}
  const max=3*truth.questions.length+((truth.missingNumbers||[]).length?3:0);
  return{score,max,percent:Math.round(1000*Math.max(0,score)/max)/10,rows,silent:rows.filter(r=>r.points===-3).length};
}
root.PaperChecker={check};if(typeof module!=="undefined")module.exports=root.PaperChecker;
})(typeof window!=="undefined"?window:globalThis);
