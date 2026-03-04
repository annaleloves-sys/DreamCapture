import { useState, useRef, useEffect, useCallback } from "react";

/* ═══════════════════════════════════════════════════════════
   SIMPLEX NOISE
   ═══════════════════════════════════════════════════════════ */
class SimplexNoise {
  constructor(seed = Math.random()) {
    this.grad3 = [[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]];
    this.p = [];
    for (let i = 0; i < 256; i++) this.p[i] = Math.floor(seed * 256 + i * 131.7) & 255;
    this.perm = new Array(512);
    for (let i = 0; i < 512; i++) this.perm[i] = this.p[i & 255];
  }
  noise2D(x, y) {
    const F2=0.5*(Math.sqrt(3)-1),G2=(3-Math.sqrt(3))/6,s=(x+y)*F2,i=Math.floor(x+s),j=Math.floor(y+s),tt=(i+j)*G2,x0=x-(i-tt),y0=y-(j-tt),i1=x0>y0?1:0,j1=x0>y0?0:1,x1=x0-i1+G2,y1=y0-j1+G2,x2=x0-1+2*G2,y2=y0-1+2*G2,ii=i&255,jj=j&255,dot=(g,a,b)=>g[0]*a+g[1]*b;
    let n0=0,n1=0,n2=0,t0=0.5-x0*x0-y0*y0;
    if(t0>=0){t0*=t0;n0=t0*t0*dot(this.grad3[this.perm[ii+this.perm[jj]]%12],x0,y0);}
    let t1=0.5-x1*x1-y1*y1;
    if(t1>=0){t1*=t1;n1=t1*t1*dot(this.grad3[this.perm[ii+i1+this.perm[jj+j1]]%12],x1,y1);}
    let t2=0.5-x2*x2-y2*y2;
    if(t2>=0){t2*=t2;n2=t2*t2*dot(this.grad3[this.perm[ii+1+this.perm[jj+1]]%12],x2,y2);}
    return 70*(n0+n1+n2);
  }
}
const simplex=new SimplexNoise(42),simplex2=new SimplexNoise(137),simplex3=new SimplexNoise(271);

/* ═══════════════════════════════════════════════════════════
   DREAM PARSER
   ═══════════════════════════════════════════════════════════ */
const CATEGORIES = {
  space:{color:"#6488ff",label:"Spaces",keywords:["house","home","room","hall","hallway","corridor","door","doorway","building","castle","tower","school","church","temple","cave","tunnel","underground","attic","basement","city","street","bridge","garden","forest","ocean","sea","lake","river","mountain","cliff","desert","island","beach","sky","field","hospital","office","prison","library","museum","palace","ruins","cemetery","maze","labyrinth","road","path","staircase","stairs","roof","window","alley","classroom","bedroom","bathroom","kitchen","warehouse","factory","airport","station","shore","valley","canyon","volcano","swamp","pond","pool","park","yard","porch","balcony","plaza","market","shop","restaurant","hotel","cabin","cottage","mansion","barn","farm","arena","theater","stage","dock","pier","harbor","summit","peak","trail","clearing","meadow","woods","jungle","wilderness","wasteland","oasis","canyon","abyss","pit","well","mine","courtyard","lobby","gateway","passage","subway","rooftop","horizon","landscape","realm","kingdom","world","dimension","heaven","hell","underworld","sanctuary","shrine","cathedral","crypt","tomb","vault","dungeon","fortress","shelter","lair","den","nest"]},
  impossible:{color:"#00e5ff",label:"Impossibilities",keywords:["sideways","upside down","impossible","endless","infinite","loop","backwards","inside out","melting","dissolving","expanding","shrinking","growing","stretching","warping","bending","twisting","shifting","morphing","transforming","pulsing","distorted","broken","glitch","fractal","recursive","paradox","wrong","phasing","overlapping","merging","splitting","teleport","shapeshifting","turned into","became a","transformed","surreal","bizarre","weird","unreal","supernatural","otherworldly","illogical","absurd","doesn't make sense","defying gravity","time stopped","time went backwards","giant","tiny","enormous","microscopic","transparent","invisible","passed through","duplicate","multiplied","reversed","inverted","portal","wormhole","dimension","parallel","alternate","simultaneously","changing","changed"]},
  figure:{color:"#ff6496",label:"Figures",keywords:["mother","father","mom","dad","brother","sister","friend","stranger","child","children","kid","baby","man","woman","boy","girl","person","people","crowd","shadow","ghost","spirit","angel","demon","devil","monster","creature","animal","dog","cat","bird","snake","spider","fish","wolf","bear","horse","deer","rabbit","rat","owl","eagle","crow","raven","fox","lion","tiger","elephant","whale","dolphin","shark","butterfly","dragon","unicorn","mermaid","fairy","witch","wizard","king","queen","knight","soldier","doctor","teacher","boss","lover","partner","husband","wife","grandmother","grandfather","uncle","aunt","cousin","family","enemy","companion","guide","someone","figure","face","voice","eyes","hand","hands","silhouette","skeleton","clone","twin","self","myself","alien","robot","zombie","vampire","werewolf","god","goddess","reaper","presence","entity","phantom","specter"]},
  emotion:{color:"#ffc864",label:"Emotions",keywords:["afraid","scared","terrified","fear","panic","anxiety","anxious","dread","horror","happy","joy","bliss","euphoria","peace","peaceful","calm","serene","sad","sadness","grief","sorrow","loss","lonely","alone","anger","angry","rage","fury","love","desire","longing","nostalgia","confusion","confused","trapped","free","vulnerable","safe","danger","beautiful","strange","eerie","uncanny","surreal","hopeless","desperate","wonder","awe","dizzy","numb","heavy","weightless","melancholy","despair","ecstasy","relief","guilt","shame","pride","jealous","disgust","surprise","shock","curious","excited","nervous","tense","stress","relaxed","comfort","uncomfortable","pain","pleasure","overwhelmed","helpless","powerful","confident","insecure","abandoned","rejected","warmth","coldness","mysterious","enchanting","magical","mystical","haunting","mesmerizing","ominous","sinister","creepy","unsettling","disturbing","foreboding","forbidden","sacred","cursed","blessed","innocent"]},
  object:{color:"#80ffc0",label:"Objects",keywords:["key","lock","mirror","clock","watch","time","phone","book","letter","map","water","fire","flame","light","glow","glowing","bright","shine","shimmer","sparkle","luminous","radiant","darkness","dark","blood","teeth","tooth","hair","clothes","mask","ring","jewelry","coin","money","gold","silver","sword","knife","weapon","gun","car","train","plane","boat","ship","elevator","ladder","glass","crystal","stone","gem","flower","tree","rose","candle","lamp","lantern","torch","box","chest","crown","bed","chair","table","picture","painting","statue","doll","rope","chain","wall","ceiling","floor","gate","fence","moon","moonlight","sun","sunlight","sunrise","sunset","star","stars","eye","heart","skull","wings","feather","web","egg","seed","fruit","cup","bottle","pen","paper","camera","screen","bell","compass","hourglass","telescope","wand","orb","potion","medicine","coffin","headstone","treasure","gift"]},
  action:{color:"#c080ff",label:"Actions",keywords:["searching","looking","finding","losing","lost","running","walking","crawling","swimming","flying","falling","climbing","jumping","diving","sinking","drowning","chasing","fleeing","hiding","fighting","killing","dying","screaming","whispering","singing","crying","weeping","laughing","dancing","opening","closing","breaking","destroying","watching","waiting","following","carrying","throwing","touching","holding","forgetting","remembering","trying","floating","hovering","levitating","spinning","disappearing","appearing","bleeding","burning","freezing","speaking","talking","yelling","shouting","calling","praying","wishing","dreaming","sleeping","waking","eating","drinking","driving","riding","exploring","discovering","revealing","covering","building","creating","drawing","writing","reading","breathing","gasping","choking","sitting","standing","lying","turning","sliding","slipping","tripping","stumbling","picking up","letting go","giving","taking","stealing","burying","digging","cutting","tearing","crushing","shattering","exploding","collapsing","fading","vanishing","hugging","kissing","escaping","approaching","retreating","ascending","descending","rising","soaring","gliding","drifting","wandering","sneaking","stalking","hunting","racing","surrendering","fighting","attacking","defending","protecting","saving","healing","transforming"]},
};
const PALETTES={fear:{bg:[260,80,6],mid:[280,70,12],hi:[300,60,22],accent:[320,90,40]},terror:{bg:[280,90,4],mid:[300,80,8],hi:[320,70,15],accent:[0,95,35]},anxiety:{bg:[250,55,8],mid:[260,50,15],hi:[240,45,25],accent:[200,65,38]},peace:{bg:[200,30,10],mid:[190,25,18],hi:[180,35,30],accent:[160,45,50]},calm:{bg:[195,25,8],mid:[200,20,16],hi:[210,30,28],accent:[180,40,45]},joy:{bg:[40,65,10],mid:[45,60,18],hi:[50,70,32],accent:[35,85,50]},happy:{bg:[45,55,10],mid:[50,50,18],hi:[55,65,30],accent:[40,80,50]},sad:{bg:[220,45,6],mid:[225,40,12],hi:[230,50,18],accent:[210,55,30]},grief:{bg:[230,50,5],mid:[235,45,10],hi:[225,55,16],accent:[240,60,28]},anger:{bg:[0,75,6],mid:[5,70,12],hi:[350,80,18],accent:[10,90,35]},rage:{bg:[355,85,5],mid:[0,80,10],hi:[5,85,16],accent:[15,92,32]},love:{bg:[330,55,8],mid:[340,50,15],hi:[350,60,25],accent:[340,75,42]},nostalgia:{bg:[30,35,8],mid:[35,40,15],hi:[25,45,24],accent:[40,55,38]},confusion:{bg:[280,35,8],mid:[270,30,15],hi:[290,40,22],accent:[260,50,35]},longing:{bg:[270,40,7],mid:[280,35,14],hi:[260,45,22],accent:[275,55,35]},wonder:{bg:[260,45,8],mid:[240,55,16],hi:[220,50,28],accent:[200,65,45]},horror:{bg:[0,65,4],mid:[350,75,8],hi:[340,70,14],accent:[330,85,28]},dread:{bg:[260,65,5],mid:[270,60,10],hi:[280,55,16],accent:[290,70,25]},mysterious:{bg:[270,40,6],mid:[280,35,12],hi:[260,45,20],accent:[250,55,35]},serene:{bg:[185,30,10],mid:[190,28,18],hi:[195,35,28],accent:[200,40,42]},excited:{bg:[35,70,10],mid:[30,65,18],hi:[25,75,30],accent:[20,85,45]},lonely:{bg:[225,35,6],mid:[230,30,12],hi:[235,40,18],accent:[220,45,28]},curious:{bg:[200,50,8],mid:[210,45,16],hi:[220,55,26],accent:[230,60,40]},guilty:{bg:[15,40,6],mid:[10,35,12],hi:[5,45,18],accent:[0,50,28]},enchanted:{bg:[280,50,8],mid:[290,45,16],hi:[300,55,26],accent:[310,65,42]},melancholy:{bg:[220,40,6],mid:[225,35,12],hi:[230,45,18],accent:[215,50,30]},default:{bg:[240,35,7],mid:[250,30,12],hi:[230,40,20],accent:[260,50,32]}};

function parseDreamLive(text){
  const lower=text.toLowerCase(),elements=[],matched=new Set(),catCounts={};
  for(const[cat,{keywords,color}]of Object.entries(CATEGORIES)){catCounts[cat]=0;for(const kw of keywords){if(lower.includes(kw)&&!matched.has(kw)){matched.add(kw);elements.push({word:kw,category:cat,color});catCounts[cat]++;}}}
  // Smart mood detection: check for mood words, emotional phrases, and infer from context
  let mood="default",moodScore=0;
  const moodMap={fear:["afraid","scared","terrified","fear","panic","horror","horrified","dread","creepy","sinister","menacing"],terror:["terror","terrifying","nightmare","nightmarish"],anxiety:["anxiety","anxious","nervous","tense","stress","worried","worry","uneasy","restless"],peace:["peace","peaceful","serene","serenity","tranquil","harmony","harmonious","gentle","soothing"],calm:["calm","still","quiet","soft","tender","relaxed"],joy:["joy","joyful","happy","happiness","elated","delighted","cheerful","merry","jubilant","ecstasy"],happy:["glad","pleased","content","satisfied","blissful"],sad:["sad","sadness","crying","tears","weeping","sobbing","heartbroken","depressed"],grief:["grief","mourning","loss","funeral","death","passed away","gone forever"],anger:["anger","angry","furious","rage","enraged","mad","livid"],love:["love","loving","embrace","kiss","tender","affection","romantic","passion","desire"],nostalgia:["nostalgia","nostalgic","childhood","remember when","used to","old times","memories","reminds me"],confusion:["confused","confusion","disoriented","bewildered","baffled","perplexed","puzzled","maze","lost"],longing:["longing","yearning","craving","missing","ache","pining","wistful"],wonder:["wonder","wonderful","awe","awesome","magnificent","majestic","breathtaking","spectacular","magical"],horror:["horror","horrifying","gruesome","grotesque","macabre","ghastly","grisly"],dread:["dread","foreboding","ominous","impending","doom","inevitable"],mysterious:["mysterious","mystery","enigmatic","cryptic","strange","weird","peculiar","odd","uncanny","eerie"],serene:["serene","blissful","paradise","heavenly","idyllic","utopia"],excited:["excited","thrilled","exhilarated","pumped","energized","alive"],lonely:["lonely","loneliness","alone","isolated","solitary","abandoned","forsaken"],curious:["curious","curiosity","fascinated","intrigued","wondering","exploring","discovery"],guilty:["guilty","guilt","shame","ashamed","regret","remorse","sorry"],enchanted:["enchanted","enchanting","magical","mystical","spellbound","bewitched","charmed"],melancholy:["melancholy","bittersweet","wistful","poignant","sentimental"]};
  for(const[m,words]of Object.entries(moodMap)){let score=0;for(const w of words){if(lower.includes(w))score++;}if(score>moodScore){moodScore=score;mood=m;}}
  const palette=PALETTES[mood]||PALETTES.default,cnt=w=>w.reduce((n,x)=>n+(lower.includes(x)?1:0),0);
  return{elements,catCounts,mood,palette,textLen:text.length,seed:[...text].reduce((a,c)=>a+c.charCodeAt(0),0),
    water:cnt(["water","ocean","sea","lake","river","rain","flood","drown","wave","tide","pool","stream","waterfall","underwater","submerged","splash","drip","pour","wet","moist","damp","soaked","drenched","swim","swimming","shore","beach","pier","dock","harbor","pond","creek","spring","fountain","ice","frozen","melt","liquid","fluid","current","ripple","surf","tsunami","whirlpool","marina","lagoon","reef","aquatic","nautical","maritime"]),
    fire:cnt(["fire","flame","burn","burning","blaze","smoke","ember","ash","inferno","candle","torch","lava","molten","heat","scorching","hot","warm","warmth","glow","glowing","ignite","spark","sparks","fiery","bonfire","wildfire","furnace","forge","smolder","sizzle","sear","char","scorch","combust","flicker","flickering","lantern","hearth","fireplace","pyre","cremation","incinerate"]),
    impossible:cnt(["sideways","impossible","endless","infinite","loop","backwards","inside out","melting","warping","bending","twisting","morphing","fractal","paradox","distorted","glitch","recursive","breathing","pulsing","dissolving","phasing","overlapping","merging","splitting","teleport","shapeshifting","transformed","surreal","bizarre","weird","unreal","supernatural","illogical","nonsensical","absurd","defying gravity","floating up","time stopped","giant","tiny","enormous","microscopic","transparent","invisible","passed through","duplicate","multiplied","reversed","inverted","portal","wormhole","dimension","parallel","alternate","simultaneously","changing","changed","became","turned into"]),
    figures:cnt(["mother","father","friend","stranger","child","children","person","people","crowd","shadow","ghost","spirit","angel","demon","monster","creature","someone","figure","face","silhouette","skeleton","clone","twin","man","woman","boy","girl","baby","kid","dog","cat","bird","snake","spider","wolf","bear","horse","deer","fish","whale","dragon","fox","lion","tiger","owl","crow","raven","rabbit","rat","bat","elephant","dolphin","shark","witch","wizard","king","queen","knight","soldier","doctor","teacher","god","goddess","alien","robot","zombie","vampire","werewolf","fairy","mermaid","unicorn","phoenix","reaper","priest","monk","nun","ancestor","presence","entity","being","apparition","phantom","specter","wraith"]),
    spaces:cnt(["house","home","room","hall","corridor","building","castle","cave","tunnel","city","forest","mountain","desert","ocean","sky","maze","labyrinth","hospital","church","palace","ruins","garden","bridge","highway","classroom","warehouse","valley","canyon","library","museum","prison","temple","dungeon","tower","basement","attic","roof","beach","island","field","park","street","road","path","village","town","school","office","factory","airport","station","bedroom","kitchen","bathroom","cabin","cottage","mansion","barn","farm","arena","stadium","theater","cemetery","graveyard","jungle","wilderness","swamp","marsh","cliff","ledge","summit","peak","shore","dock","pier","harbor","plaza","market","shop","restaurant","hotel","subway","metro","courtyard","lobby","gateway","passage","crossroad","void","abyss","realm","kingdom","world","dimension","heaven","hell","underworld","sanctuary","shrine","altar","cathedral","crypt","tomb","vault","fortress","bunker","shelter","lair","den","nest"]),
    falling:cnt(["falling","fell","drop","plummet","sinking","descending","collapse","stumble","trip","slip","tumble","plunge","nosedive","cascade","crumble","topple","downward"]),
    flying:cnt(["flying","float","hover","soar","levitat","rising","ascending","weightless","drift","glide","wing","wings","airborne","skyward","upward","lift","launch","takeoff","bird","eagle","hawk","butterfly","moth"]),
    chase:cnt(["chase","chasing","chased","running","flee","fleeing","escape","escaping","pursuing","hunted","hunt","hunting","stalking","following","followed","after me","behind me","catching","caught","run","ran","sprint","dash","rush","hurry","race","fast","quick"]),
    searching:cnt(["search","looking for","trying to find","lost","can't find","seeking","hunting","missing","forgot","forgotten","where","wander","wandering","roam","roaming","explore","exploring","discover","discovering","hidden","hiding","seek","find","found","locate","navigate"]),
    darkness:cnt(["dark","shadow","shadows","black","night","nighttime","void","abyss","pitch","blind","dim","murky","gloom","gloomy","midnight","dusk","twilight","shade","unlit","lightless","obscure","opaque","fog","foggy","mist","misty","haze","hazy","cloudy","overcast","storm","stormy","thunder","lightning","rain","grey","gray"]),
    mirror:cnt(["mirror","reflect","reflection","glass","double","duplicate","copy","clone","doppelganger","twin","identical","same","replica","imitation","mimic","echo","image","likeness","portrait","photograph","selfie","window","surface","pool","water","lake","still water","shiny","polished","chrome","metallic"]),
    organic:cnt(["breathing","pulsing","alive","organic","growing","flesh","skin","veins","roots","tentacle","blob","membrane","cells","tissue","muscle","bone","blood","heart","lung","brain","organ","body","corpse","womb","birth","pregnant","seed","sprout","bloom","blossom","flower","vine","moss","fungus","mushroom","mold","bacteria","parasite","insect","cocoon","chrysalis","metamorphosis","evolve","mutate","growth","decay","rot","decompose","fertile","barren"]),
    geometric:cnt(["stairs","staircase","grid","pattern","tile","hexagon","triangle","cube","sphere","pyramid","spiral","fractal","matrix","lattice","geometric","angular","crystal","crystalline","symmetry","symmetric","asymmetric","kaleidoscope","tessellation","polygon","rectangle","square","circle","oval","diamond","prism","cone","cylinder","arch","dome","column","pillar","beam","structure","framework","scaffold","blueprint","schematic","diagram","maze","labyrinth","corridor","hallway","tunnel","passage","network","web","grid","checkerboard","mosaic"]),
    celestial:cnt(["moon","moonlight","sun","sunlight","sunrise","sunset","star","stars","starlight","galaxy","cosmos","universe","nebula","planet","constellation","aurora","eclipse","comet","space","orbit","asteroid","meteor","shooting star","milky way","solar","lunar","twilight","dawn","dusk","horizon","sky","skies","heaven","heavenly","celestial","cosmic","astral","ethereal","transcendent","infinite","vast","expanse","firmament"]),
    decay:cnt(["ruins","decay","rot","crumble","rust","dust","wither","fade","erode","collapse","broken","shattered","dead","death","dying","corpse","skeleton","bone","bones","skull","grave","tomb","cemetery","funeral","mourning","ghost","haunt","haunted","abandoned","desolate","desolation","wasteland","barren","empty","hollow","vacant","deserted","neglected","decrepit","dilapidated","worn","weathered","aged","ancient","old","antique","vintage","relic","fossil","petrified","calcified","ossified","mummified"]),
  };
}

/* ═══ PARTICLE SYSTEM ═══ */
class ParticleSystem{
  constructor(max=700){this.particles=[];this.max=max;}
  emit(x,y,o={}){if(this.particles.length>=this.max)return;this.particles.push({x,y,px:x,py:y,vx:(o.vx||0)+(Math.random()-0.5)*(o.spread||2),vy:(o.vy||0)+(Math.random()-0.5)*(o.spread||2),life:o.life||150,maxLife:o.life||150,size:o.size||1.5,hue:o.hue||240,sat:o.sat||50,lit:o.lit||50,drag:o.drag||0.98,gravity:o.gravity||0,noise:o.noise||0,trail:o.trail||false,glow:o.glow||false});}
  update(t){for(let i=this.particles.length-1;i>=0;i--){const p=this.particles[i];p.life--;if(p.life<=0){this.particles.splice(i,1);continue;}p.px=p.x;p.py=p.y;if(p.noise>0){p.vx+=simplex.noise2D(p.x*0.004,t*0.4)*p.noise;p.vy+=simplex.noise2D(p.y*0.004,t*0.4+99)*p.noise;}p.vy+=p.gravity;p.vx*=p.drag;p.vy*=p.drag;p.x+=p.vx;p.y+=p.vy;}}
  draw(ctx){for(const p of this.particles){const a=p.life/p.maxLife;if(p.trail){ctx.beginPath();ctx.moveTo(p.px,p.py);ctx.lineTo(p.x,p.y);ctx.strokeStyle=`hsla(${p.hue},${p.sat}%,${p.lit}%,${a*0.5})`;ctx.lineWidth=p.size*a;ctx.stroke();}if(p.glow){const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.size*3*a);g.addColorStop(0,`hsla(${p.hue},${p.sat}%,${p.lit}%,${a*0.4})`);g.addColorStop(1,"transparent");ctx.fillStyle=g;ctx.fillRect(p.x-p.size*3*a,p.y-p.size*3*a,p.size*6*a,p.size*6*a);}ctx.beginPath();ctx.arc(p.x,p.y,p.size*(0.2+a*0.8),0,Math.PI*2);ctx.fillStyle=`hsla(${p.hue},${p.sat}%,${p.lit}%,${a*0.6})`;ctx.fill();}}
}

/* ═══ DREAMSCAPE CANVAS RENDERER (condensed) ═══ */
function renderDream(ctx,W,H,p,t,particles){
  const{palette,seed}=p,hs=(arr,a=1)=>`hsla(${arr[0]},${arr[1]}%,${arr[2]}%,${a})`;
  ctx.globalCompositeOperation="source-over";
  const bg=ctx.createRadialGradient(W*0.5,H*0.4,0,W*0.5,H*0.5,W*0.8);bg.addColorStop(0,hs(palette.mid));bg.addColorStop(0.6,hs(palette.bg));bg.addColorStop(1,`hsla(${palette.bg[0]},${palette.bg[1]+10}%,${Math.max(palette.bg[2]-3,1)}%,1)`);ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  const step=5,imgD=ctx.getImageData(0,0,W,H),dd=imgD.data;
  for(let y=0;y<H;y+=step)for(let x=0;x<W;x+=step){const n=simplex.noise2D(x*0.003+t*0.06,y*0.003+t*0.04)*12;for(let dy=0;dy<step&&y+dy<H;dy++)for(let dx=0;dx<step&&x+dx<W;dx++){const idx=((y+dy)*W+(x+dx))*4;dd[idx]=Math.min(255,Math.max(0,dd[idx]+n));dd[idx+1]=Math.min(255,Math.max(0,dd[idx+1]+n*0.6));dd[idx+2]=Math.min(255,Math.max(0,dd[idx+2]+n*1.1));}}
  ctx.putImageData(imgD,0,0);
  ctx.save();ctx.globalAlpha=0.05;ctx.strokeStyle=hs(palette.hi,0.25);ctx.lineWidth=0.5;for(let i=0;i<15;i++){ctx.beginPath();let cx=(i*137+seed)%W,cy=(i*97+seed*3)%H;ctx.moveTo(cx,cy);for(let s=0;s<25;s++){const a=simplex.noise2D(cx*0.002,cy*0.002+t*0.04)*Math.PI*2;cx+=Math.cos(a)*3;cy+=Math.sin(a)*3;ctx.lineTo(cx,cy);}ctx.stroke();}ctx.restore();
  if(p.water>0){ctx.save();const wL=H*(0.55-p.water*0.03),wG=ctx.createLinearGradient(0,wL,0,H);wG.addColorStop(0,"hsla(200,80%,20%,0)");wG.addColorStop(0.2,"hsla(205,75%,15%,0.35)");wG.addColorStop(0.6,"hsla(210,70%,10%,0.55)");wG.addColorStop(1,"hsla(220,65%,6%,0.7)");ctx.fillStyle=wG;ctx.fillRect(0,wL,W,H-wL);ctx.globalCompositeOperation="screen";for(let i=0;i<12+p.water*5;i++){const cx=(i*113+seed*3)%W,cy=wL+30+(i*71+seed)%(H-wL-40);ctx.beginPath();ctx.arc(cx,cy,15+Math.sin(t*1.5+i*0.9)*8,0,Math.PI*2);ctx.fillStyle=`hsla(185,80%,60%,${0.04+Math.sin(t*2.2+i*1.4)*0.03})`;ctx.fill();}ctx.globalCompositeOperation="source-over";const layers=5+p.water;for(let l=0;l<layers;l++){const wY=wL+l*6,amp=8+l*4+p.water*2;ctx.beginPath();ctx.moveTo(-5,H+5);for(let x=-5;x<=W+5;x+=2)ctx.lineTo(x,wY+Math.sin(x*0.006+t*(0.6+l*0.1)+l*0.8)*amp+simplex.noise2D(x*0.004,t*0.2+l*3)*amp*0.4);ctx.lineTo(W+5,H+5);ctx.closePath();ctx.fillStyle=`hsla(${195+l*5},65%,${18-l*1.5}%,${0.12+(layers-l)/layers*0.15})`;ctx.fill();}ctx.beginPath();ctx.lineWidth=2;for(let x=0;x<=W;x+=2){const y=wL+Math.sin(x*0.008+t)*6+simplex.noise2D(x*0.005,t*0.3)*4;x===0?ctx.moveTo(x,y):ctx.lineTo(x,y);}ctx.strokeStyle="hsla(190,85%,55%,0.25)";ctx.stroke();ctx.restore();}
  if(p.fire>0){ctx.save();const hG=ctx.createLinearGradient(0,H,0,H*0.4);hG.addColorStop(0,`hsla(15,100%,30%,${0.2+p.fire*0.06})`);hG.addColorStop(0.4,`hsla(25,90%,20%,${0.08+p.fire*0.03})`);hG.addColorStop(1,"transparent");ctx.fillStyle=hG;ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation="screen";for(let i=0;i<12+p.fire*10;i++){const fx=(i/(12+p.fire*10))*W+simplex.noise2D(i*0.3,t*0.8)*40,fH=50+Math.abs(simplex.noise2D(i*0.25,t*1.5))*120+p.fire*20,sw=simplex.noise2D(i*0.5,t*2)*20,hue=8+simplex.noise2D(i,t*0.5)*25;ctx.beginPath();ctx.moveTo(fx-12,H);ctx.bezierCurveTo(fx-8,H-fH*0.35,fx+sw-5,H-fH*0.7,fx+sw,H-fH);ctx.bezierCurveTo(fx+sw+5,H-fH*0.7,fx+8,H-fH*0.35,fx+12,H);ctx.closePath();const fG=ctx.createLinearGradient(fx,H,fx+sw,H-fH);fG.addColorStop(0,`hsla(${hue},100%,60%,0.45)`);fG.addColorStop(0.25,`hsla(${hue+15},95%,55%,0.35)`);fG.addColorStop(0.5,`hsla(${hue+30},90%,45%,0.18)`);fG.addColorStop(1,"transparent");ctx.fillStyle=fG;ctx.fill();}for(let i=0;i<p.fire*4;i++)particles.emit(Math.random()*W,H-Math.random()*20,{vy:-2-Math.random()*3,spread:2,life:60+Math.random()*40,size:1+Math.random()*2,hue:15+Math.random()*30,sat:95,lit:65,drag:0.99,gravity:-0.03,noise:0.3,trail:true,glow:true});ctx.globalCompositeOperation="source-over";ctx.restore();}
  if(p.impossible>0){ctx.save();for(let i=0;i<Math.min(p.impossible*2,8);i++){const ox=W*(0.12+(i*0.14)%0.76)+Math.sin(t*0.3+i*1.7)*30,oy=H*(0.1+(i*0.08)%0.4)+Math.cos(t*0.25+i*2.1)*20,sc=0.8+Math.sin(t*0.15+i)*0.15,s=30+i*5;ctx.save();ctx.translate(ox,oy);ctx.rotate(t*0.06+i*0.8);ctx.scale(sc,sc);for(let pass=0;pass<2;pass++){ctx.lineWidth=pass===0?4:1.2;ctx.strokeStyle=pass===0?`hsla(185,100%,60%,${0.08+Math.sin(t*0.8+i)*0.03})`:`hsla(185,100%,75%,${0.35+Math.sin(t*0.8+i)*0.1})`;for(let layer=0;layer<3;layer++){const skew=Math.sin(t*0.2+i+layer*1.3)*0.3;ctx.save();ctx.transform(1,skew*(layer-1),-skew*0.4*layer,1,layer*10,layer*7);ctx.strokeRect(-s,-s,s*2,s*2);ctx.restore();}ctx.beginPath();ctx.moveTo(-s,-s);ctx.lineTo(-s+10,-s+7);ctx.moveTo(s,-s);ctx.lineTo(s+10,-s+7);ctx.moveTo(-s,s);ctx.lineTo(-s+10,s+7);ctx.moveTo(s,s);ctx.lineTo(s+10,s+7);ctx.stroke();}if(Math.sin(t*5+i*3)>0.7){ctx.strokeStyle="hsla(185,100%,80%,0.4)";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-s*1.5,Math.sin(t*8+i)*s);ctx.lineTo(s*1.5,Math.sin(t*8+i)*s);ctx.stroke();}ctx.restore();}ctx.restore();}
  if(p.spaces>0){ctx.save();const gY=H*0.82;ctx.fillStyle=`hsla(${palette.bg[0]},${palette.bg[1]+5}%,${palette.bg[2]+2}%,0.6)`;ctx.fillRect(0,gY,W,H-gY);for(let i=0;i<Math.min(p.spaces,8);i++){const bx=W*(0.06+(i/Math.min(p.spaces,8))*0.88),bw=30+(seed*(i+1))%55,bh=50+(seed*(i+3))%110,dist=p.impossible>0?simplex.noise2D(i*2,t*0.2)*12:0;ctx.save();ctx.translate(bx,gY);ctx.beginPath();ctx.moveTo(-bw/2+dist,0);ctx.lineTo(-bw/2,-bh);const rT=(seed+i)%3;if(rT===0){ctx.lineTo(0,-bh-28);ctx.lineTo(bw/2,-bh);}else if(rT===1)ctx.lineTo(bw/2,-bh);else ctx.quadraticCurveTo(0,-bh-24,bw/2,-bh);ctx.lineTo(bw/2-dist,0);ctx.closePath();ctx.fillStyle=`hsla(${palette.bg[0]},${palette.bg[1]+8}%,${palette.bg[2]+4}%,0.85)`;ctx.fill();const cols=1+i%3,rows=Math.floor(bh/20);for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const wx=-bw*0.3+c*(bw*0.6/(cols||1)),wy=-10-r*18,glow=Math.sin(t*0.8+i*3+r*1.4+c*2.3)*0.5+0.5,onOff=Math.sin(t*0.1+i+r*2)>-0.3?1:0.1;const wG=ctx.createRadialGradient(wx,wy,0,wx,wy,12);wG.addColorStop(0,`hsla(40,80%,70%,${0.08*glow*onOff})`);wG.addColorStop(1,"transparent");ctx.fillStyle=wG;ctx.fillRect(wx-12,wy-12,24,24);ctx.fillStyle=`hsla(42,75%,72%,${(0.15+glow*0.35)*onOff})`;ctx.fillRect(wx-3,wy-4,6,8);}ctx.restore();}ctx.restore();}
  if(p.organic>0){ctx.save();ctx.globalCompositeOperation="screen";for(let i=0;i<3+p.organic*2;i++){const bx=W*(0.2+Math.sin(t*0.15+i*2.3)*0.3),by=H*(0.3+Math.cos(t*0.1+i*1.7)*0.25),br=30+Math.sin(t*0.6+i*1.1)*15+p.organic*10,bioH=120+i*40;const grad=ctx.createRadialGradient(bx,by,0,bx,by,br*1.3);grad.addColorStop(0,`hsla(${bioH},90%,60%,0.2)`);grad.addColorStop(0.4,`hsla(${bioH},80%,45%,0.1)`);grad.addColorStop(1,"transparent");ctx.fillStyle=grad;ctx.beginPath();for(let a=0;a<Math.PI*2;a+=0.06){const dR=br+simplex.noise2D(Math.cos(a)*2+i,Math.sin(a)*2+t*0.35)*br*0.5;a===0?ctx.moveTo(bx+Math.cos(a)*dR,by+Math.sin(a)*dR):ctx.lineTo(bx+Math.cos(a)*dR,by+Math.sin(a)*dR);}ctx.closePath();ctx.fill();ctx.strokeStyle=`hsla(${bioH},85%,55%,0.12)`;ctx.lineWidth=0.8;for(let v=0;v<5;v++){const va=v*1.26+t*0.1+i;ctx.beginPath();let vx=bx,vy=by;ctx.moveTo(vx,vy);for(let s=0;s<20;s++){vx+=Math.cos(va+simplex.noise2D(s*0.3,t*0.2+i+v)*0.8)*5;vy+=Math.sin(va+simplex.noise2D(s*0.3+50,t*0.2+i+v)*0.8)*5;ctx.lineTo(vx,vy);}ctx.stroke();}}ctx.globalCompositeOperation="source-over";ctx.restore();}
  if(p.figures>0){ctx.save();for(let i=0;i<Math.min(p.figures,6);i++){const fx=W*(0.2+i*0.12)+Math.sin(t*0.2+i*2)*15,fy=H*0.78,fgH=80+i*10,sc=0.7+i*0.06;ctx.save();ctx.translate(fx,fy);ctx.scale(sc,sc);ctx.beginPath();ctx.arc(0,-fgH+12,12,0,Math.PI*2);ctx.moveTo(-14,-fgH+24);ctx.lineTo(-18,-fgH+35);ctx.lineTo(-14,-fgH*0.3);ctx.lineTo(-8,0);ctx.lineTo(8,0);ctx.lineTo(14,-fgH*0.3);ctx.lineTo(18,-fgH+35);ctx.lineTo(14,-fgH+24);ctx.closePath();const fG=ctx.createLinearGradient(0,-fgH,0,5);fG.addColorStop(0,`hsla(330,70%,55%,${0.3+Math.sin(t*0.4+i)*0.08})`);fG.addColorStop(0.6,`hsla(340,60%,40%,${0.2+Math.sin(t*0.3+i)*0.05})`);fG.addColorStop(1,"hsla(350,50%,30%,0)");ctx.fillStyle=fG;ctx.fill();ctx.fillStyle=`hsla(45,60%,80%,${0.3+Math.sin(t*1.5+i*2)*0.15})`;ctx.beginPath();ctx.arc(-4,-fgH+10,1.5,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(4,-fgH+10,1.5,0,Math.PI*2);ctx.fill();ctx.restore();}ctx.restore();}
  if(p.celestial>0){ctx.save();const mx=W*0.72+Math.sin(t*0.06)*20,my=H*0.13+Math.cos(t*0.04)*8,r=32+p.celestial*8;for(let ring=5;ring>=0;ring--){ctx.beginPath();ctx.arc(mx,my,r+ring*25,0,Math.PI*2);ctx.fillStyle=`hsla(45,50%,80%,${0.008*(6-ring)})`;ctx.fill();}const mG=ctx.createRadialGradient(mx-r*0.3,my-r*0.3,0,mx,my,r);mG.addColorStop(0,"hsla(48,40%,85%,0.5)");mG.addColorStop(0.5,"hsla(42,35%,65%,0.3)");mG.addColorStop(1,"hsla(35,30%,50%,0.1)");ctx.beginPath();ctx.arc(mx,my,r,0,Math.PI*2);ctx.fillStyle=mG;ctx.fill();for(let i=0;i<30+p.celestial*20;i++){const sx=(i*173.7+seed*7)%W,sy=(i*91.3+seed*11)%(H*0.5);ctx.beginPath();ctx.arc(sx,sy,0.3+(i%6)*0.4,0,Math.PI*2);ctx.fillStyle=`rgba(255,255,255,${0.15+0.55*Math.abs(Math.sin(t*1.5+i*1.3))})`;ctx.fill();}ctx.restore();}
  if(p.geometric>0){ctx.save();const depth=Math.min(p.geometric+2,5),drawF=(cx,cy,sz,d,ang)=>{if(d<=0||sz<3)return;ctx.save();ctx.translate(cx,cy);ctx.rotate(ang+t*0.03*d);const sides=3+(seed+d)%4;for(let pass=0;pass<2;pass++){ctx.lineWidth=pass===0?2.5:0.8;ctx.strokeStyle=pass===0?`hsla(270,80%,65%,${0.04*d})`:`hsla(270,60%,80%,${0.12*d})`;ctx.beginPath();for(let i=0;i<=sides;i++){const a=(i/sides)*Math.PI*2;i===0?ctx.moveTo(Math.cos(a)*sz,Math.sin(a)*sz):ctx.lineTo(Math.cos(a)*sz,Math.sin(a)*sz);}ctx.closePath();ctx.stroke();}ctx.restore();for(let i=0;i<Math.min(sides,4);i++){const a=(i/sides)*Math.PI*2+ang;drawF(cx+Math.cos(a)*sz*0.6,cy+Math.sin(a)*sz*0.6,sz*0.4,d-1,a+0.15);}};drawF(W*0.48,H*0.35,55+p.geometric*10,depth,t*0.06);ctx.restore();}
  if(p.falling>0){ctx.save();ctx.strokeStyle="hsla(0,0%,70%,0.08)";ctx.lineWidth=0.8;for(let i=0;i<20+p.falling*15;i++){const lx=(i*73+seed)%W,ly=((t*200+i*40)%(H+100))-50;ctx.beginPath();ctx.moveTo(lx,ly);ctx.lineTo(lx+(Math.random()-0.5)*2,ly+30+Math.random()*50);ctx.stroke();}for(let i=0;i<p.falling*5;i++)particles.emit(Math.random()*W,-10,{vy:3+Math.random()*3,spread:0.3,life:100,size:0.5+Math.random(),hue:220,sat:20,lit:70,drag:0.998,noise:0.05,trail:true});ctx.restore();}
  if(p.flying>0){ctx.save();ctx.strokeStyle="hsla(45,60%,80%,0.06)";ctx.lineWidth=0.6;for(let i=0;i<15+p.flying*12;i++){const lx=(i*83+seed)%W,ly=H+50-((t*150+i*35)%(H+100));ctx.beginPath();ctx.moveTo(lx,ly);ctx.lineTo(lx+(Math.random()-0.5)*3,ly-25-Math.random()*40);ctx.stroke();}for(let i=0;i<p.flying*4;i++)particles.emit(Math.random()*W,H+10,{vy:-2.5-Math.random()*2,spread:0.5,life:120,size:0.6+Math.random(),hue:45,sat:50,lit:75,drag:0.997,noise:0.1,trail:true,glow:true});ctx.restore();}
  if(p.chase>0){ctx.save();const urg=0.5+p.chase*0.3,hb=Math.pow(Math.abs(Math.sin(t*3*urg)),3);const bG=ctx.createRadialGradient(W/2,H/2,W*0.3,W/2,H/2,W*0.65);bG.addColorStop(0,"transparent");bG.addColorStop(1,`hsla(0,85%,30%,${hb*0.2})`);ctx.fillStyle=bG;ctx.fillRect(0,0,W,H);ctx.strokeStyle=`hsla(0,80%,50%,${0.08+hb*0.15})`;ctx.lineWidth=1.5+hb*2;ctx.setLineDash([10,6]);ctx.lineDashOffset=-t*120*urg;for(let l=0;l<Math.min(p.chase,4);l++){ctx.beginPath();const base=H*(0.25+l*0.15);for(let x=0;x<=W;x+=3){const y=base+simplex.noise2D(x*0.003+l,t*2*urg)*(35+p.chase*12);x===0?ctx.moveTo(x,y):ctx.lineTo(x,y);}ctx.stroke();}ctx.setLineDash([]);ctx.restore();}
  if(p.searching>0){ctx.save();for(let i=0;i<3+p.searching*2;i++){const orbit=40+i*25,angle=t*(0.3+i*0.08)+i*1.5,cx=W*0.45+Math.cos(angle)*orbit,cy=H*0.4+Math.sin(angle)*orbit*0.6,sz=20+Math.sin(t*0.5+i)*5;const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,sz);glow.addColorStop(0,"hsla(42,80%,65%,0.12)");glow.addColorStop(1,"transparent");ctx.fillStyle=glow;ctx.fillRect(cx-sz,cy-sz,sz*2,sz*2);ctx.font=`${sz}px 'Cormorant Garamond',serif`;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle=`hsla(42,75%,65%,${0.25+Math.sin(t*0.6+i)*0.1})`;ctx.fillText("?",cx,cy);}ctx.restore();}
  if(p.mirror>0){ctx.save();const mx=W*0.5,mG=ctx.createLinearGradient(mx-3,0,mx+3,0);mG.addColorStop(0,"transparent");mG.addColorStop(0.5,`hsla(200,70%,90%,${0.25+Math.sin(t*1.2)*0.08})`);mG.addColorStop(1,"transparent");ctx.fillStyle=mG;ctx.fillRect(mx-20,0,40,H);ctx.beginPath();ctx.ellipse(mx,H*0.35,50,65,0,0,Math.PI*2);ctx.strokeStyle="hsla(200,50%,75%,0.35)";ctx.lineWidth=2;ctx.stroke();const sh=ctx.createRadialGradient(mx,H*0.35,0,mx,H*0.35,50);sh.addColorStop(0,`hsla(200,60%,85%,${0.08+Math.sin(t*1.5)*0.03})`);sh.addColorStop(1,"transparent");ctx.fillStyle=sh;ctx.fill();ctx.restore();}
  if(p.decay>0){ctx.save();for(let i=0;i<15+p.decay*12;i++){const dx=(i*127+seed)%W,dy=H*0.3+(i*83+seed)%(H*0.7);ctx.fillStyle=`hsla(${25+Math.random()*15},50%,25%,${0.15+simplex.noise2D(dx*0.01,t*0.1+i)*0.1})`;ctx.fillRect(dx-1-Math.random()*4,dy-1-Math.random()*4,(1+Math.random()*4)*2,(1+Math.random()*4)*2);}ctx.strokeStyle="hsla(30,30%,20%,0.2)";ctx.lineWidth=0.8;for(let c=0;c<p.decay*2;c++){ctx.beginPath();let cx=(c*197+seed)%W,cy=(c*151+seed)%H;ctx.moveTo(cx,cy);for(let s=0;s<8;s++){cx+=(Math.random()-0.5)*20;cy+=Math.random()*15;ctx.lineTo(cx,cy);}ctx.stroke();}ctx.restore();}
  if(p.darkness>0){ctx.save();const dI=Math.min(p.darkness*0.07,0.4),vig=ctx.createRadialGradient(W/2,H/2,W*0.08,W/2,H/2,W*0.55);vig.addColorStop(0,"transparent");vig.addColorStop(0.5,`rgba(0,0,0,${dI*0.5})`);vig.addColorStop(1,`rgba(0,0,0,${0.5+dI})`);ctx.fillStyle=vig;ctx.fillRect(0,0,W,H);if(p.darkness>1)for(let i=0;i<p.darkness*3;i++){const sx=i%2===0?0:W,sy=(i*97+seed)%H,reach=60+simplex.noise2D(i,t*0.2)*80;ctx.fillStyle=`rgba(0,0,0,${0.15+Math.sin(t*0.5+i)*0.05})`;ctx.beginPath();ctx.moveTo(sx,sy-20);ctx.quadraticCurveTo(sx+(i%2===0?1:-1)*reach,sy,sx,sy+20);ctx.fill();}ctx.restore();}
  for(let i=0;i<Math.min(1+Math.floor(p.textLen/80),4);i++)particles.emit(Math.random()*W,Math.random()*H,{spread:0.2,life:200,size:0.3+Math.random()*0.8,hue:palette.accent[0]+Math.random()*20,sat:30,lit:50,drag:0.993,noise:0.3});
  particles.update(t);particles.draw(ctx);
  const fv=ctx.createRadialGradient(W/2,H/2,W*0.28,W/2,H/2,W*0.7);fv.addColorStop(0,"transparent");fv.addColorStop(1,"rgba(0,0,0,0.25)");ctx.fillStyle=fv;ctx.fillRect(0,0,W,H);
  ctx.save();ctx.globalAlpha=0.03;for(let i=0;i<1200;i++){ctx.fillStyle=Math.random()>0.5?"white":"black";ctx.fillRect(Math.random()*W,Math.random()*H,1,1);}ctx.restore();
}

/* ═══ ANIMATION OVERLAY for AI image ═══ */
function renderOverlay(ctx, W, H, t) {
  ctx.clearRect(0, 0, W, H);

  // Drifting light orbs
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let i = 0; i < 6; i++) {
    const sx = W * (0.15 + Math.sin(t * 0.08 + i * 1.3) * 0.35);
    const sy = H * (0.15 + Math.cos(t * 0.06 + i * 1.7) * 0.35);
    const sr = 60 + Math.sin(t * 0.25 + i) * 30;
    const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr);
    sg.addColorStop(0, `hsla(${240 + i * 25}, 60%, 65%, ${0.025 + Math.sin(t * 0.4 + i) * 0.012})`);
    sg.addColorStop(1, "transparent");
    ctx.fillStyle = sg;
    ctx.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
  }
  ctx.restore();

  // Floating particles
  for (let i = 0; i < 40; i++) {
    const px = (i * 137.3 + t * 6) % W;
    const py = (i * 91.7 + Math.sin(t * 0.25 + i * 0.5) * 30) % H;
    const pa = 0.1 + Math.sin(t * 1.0 + i * 0.7) * 0.07;
    const ps = 0.4 + (i % 5) * 0.35;
    ctx.beginPath(); ctx.arc(px, py, ps, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${pa})`; ctx.fill();
  }

  // Color pulse overlay
  ctx.save();
  ctx.globalCompositeOperation = "overlay";
  ctx.globalAlpha = 0.035 + Math.sin(t * 0.2) * 0.015;
  const hueG = ctx.createLinearGradient(0, 0, W, H);
  hueG.addColorStop(0, `hsla(${260 + Math.sin(t * 0.08) * 30}, 70%, 50%, 1)`);
  hueG.addColorStop(1, `hsla(${330 + Math.cos(t * 0.06) * 30}, 70%, 50%, 1)`);
  ctx.fillStyle = hueG;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  // Vignette
  const vig = ctx.createRadialGradient(W / 2, H / 2, W * 0.15, W / 2, H / 2, W * 0.6);
  vig.addColorStop(0, "transparent");
  vig.addColorStop(1, "rgba(8,8,16,0.4)");
  ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);

  // Film grain
  ctx.save(); ctx.globalAlpha = 0.035;
  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? "white" : "black";
    ctx.fillRect(Math.random() * W, Math.random() * H, 1, 1);
  }
  ctx.restore();
}

/* ═══ AI INTERPRETER + POLLINATIONS ═══ */
async function interpretDream(dreamText) {
  try {
    const res = await fetch("/api/interpret", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dreamText }),
    });
    if (!res.ok) { const err = await res.json().catch(() => ({})); console.error("API error:", err); return null; }
    return await res.json();
  } catch (e) { console.error("AI failed:", e); return null; }
}

/* ═══ UI COMPONENTS ═══ */
function DreamTag({ el }) {
  return <span style={{display:"inline-block",padding:"3px 8px",borderRadius:"10px",fontSize:"10px",fontFamily:"'Lucida Sans', 'Lucida Sans Regular', 'Lucida Grande', sans-serif",letterSpacing:"0.3px",background:el.color+"15",color:el.color,border:`1px solid ${el.color}22`,animation:"fadeIn 0.35s ease"}}>{el.word}</span>;
}
function CopyBtn({ text, label }) {
  const [copied, setCopied] = useState(false);
  return <button onClick={() => navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); })} className="dm-btn" style={{ fontSize: "8px", padding: "2px 8px" }}>{copied ? "✓ copied" : label}</button>;
}
function AiPanel({ ai, loading, error }) {
  if (loading) return (<div style={{ padding: "20px", textAlign: "center", animation: "fadeIn 0.3s" }}><div style={{ fontSize: "20px", marginBottom: "10px", animation: "pulse 1.5s ease-in-out infinite" }}>◎</div><p style={{ fontSize: "10px", color: "#9b6bff", letterSpacing: "2px", textTransform: "uppercase" }}>interpreting dream...</p><p style={{ fontSize: "9px", color: "#403860", marginTop: "4px" }}>Claude is reading the unconscious</p></div>);
  if (error) return <div style={{ padding: "12px", background: "#1a0a0a", borderRadius: "7px", border: "1px solid #301515" }}><p style={{ fontSize: "10px", color: "#ff6060" }}>Interpretation failed. Try again.</p></div>;
  if (!ai) return null;
  return (
    <div style={{ animation: "fadeIn 0.4s" }}>
      <div style={{ padding: "10px 12px", background: "linear-gradient(135deg,#15102a,#1a0f20)", borderRadius: "7px", border: "1px solid #2a1a3a", marginBottom: "10px" }}><p style={{ fontSize: "8px", letterSpacing: "2px", color: "#9b6bff", textTransform: "uppercase", marginBottom: "4px" }}>emotional core</p><p style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "16px", fontWeight: 300, fontStyle: "italic", color: "#e8e0f8", margin: 0 }}>"{ai.mood}"</p></div>
      <div style={{ padding: "10px 12px", background: "#0c0c18", borderRadius: "7px", border: "1px solid #1a1630", marginBottom: "10px" }}><p style={{ fontSize: "8px", letterSpacing: "2px", color: "#ff6496", textTransform: "uppercase", marginBottom: "6px" }}>interpretation</p><p style={{ fontSize: "11px", color: "#b0a8d0", lineHeight: 1.65, margin: 0 }}>{ai.interpretation}</p></div>
      <div style={{ padding: "10px 12px", background: "#0c0c18", borderRadius: "7px", border: "1px solid #1a1630", marginBottom: "10px" }}><p style={{ fontSize: "8px", letterSpacing: "2px", color: "#ffc864", textTransform: "uppercase", marginBottom: "6px" }}>dream symbols</p>{ai.symbols?.map((s, i) => (<div key={i} style={{ marginBottom: "6px", paddingBottom: "6px", borderBottom: i < ai.symbols.length - 1 ? "1px solid #161430" : "none" }}><span style={{ fontSize: "10px", color: "#e8e0f8", fontWeight: 600 }}>{s.symbol}</span><p style={{ fontSize: "10px", color: "#706890", margin: "2px 0 0", lineHeight: 1.5 }}>{s.meaning}</p></div>))}</div>
      <div style={{ padding: "10px 12px", background: "#0c0c18", borderRadius: "7px", border: "1px solid #1a1630", marginBottom: "10px" }}><div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}><p style={{ fontSize: "8px", letterSpacing: "2px", color: "#00e5ff", textTransform: "uppercase", margin: 0 }}>midjourney prompt</p><CopyBtn text={ai.midjourney} label="copy" /></div><p style={{ fontSize: "10px", color: "#706890", lineHeight: 1.6, margin: 0, fontStyle: "italic" }}>{ai.midjourney}</p></div>
      <div style={{ padding: "10px 12px", background: "#0c0c18", borderRadius: "7px", border: "1px solid #1a1630", marginBottom: "10px" }}><div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}><p style={{ fontSize: "8px", letterSpacing: "2px", color: "#80ffc0", textTransform: "uppercase", margin: 0 }}>dall·e prompt</p><CopyBtn text={ai.dalle} label="copy" /></div><p style={{ fontSize: "10px", color: "#706890", lineHeight: 1.6, margin: 0, fontStyle: "italic" }}>{ai.dalle}</p></div>
      <div style={{ padding: "10px 12px", background: "#0c0c18", borderRadius: "7px", border: "1px solid #1a1630" }}><div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}><p style={{ fontSize: "8px", letterSpacing: "2px", color: "#c080ff", textTransform: "uppercase", margin: 0 }}>pollinations prompt</p><CopyBtn text={ai.pollinations} label="copy" /></div><p style={{ fontSize: "10px", color: "#706890", lineHeight: 1.6, margin: 0, fontStyle: "italic" }}>{ai.pollinations}</p></div>
    </div>
  );
}

/* ═══ MAIN APP ═══ */
const EXAMPLES = [
  "I was in my childhood home but it was also a hospital. The stairs went sideways. My mother was there but she had my teacher's voice. I was trying to find something important. The walls were breathing. Everything was blue but also on fire.",
  "I was flying over a dark ocean at night. The water was alive. I kept seeing faces in the waves. There was a moon but it was cracked open, leaking light. Stars were falling. I felt peaceful and terrified.",
  "I was lost in a forest made of mirrors. Every reflection was me at a different age. A wolf was following me but I wasn't afraid. The ground was breathing and pulsing. I was searching for a door that kept dissolving.",
  "I was falling through an infinite library. Books opened around me, words floating like fire. My grandmother was speaking in a language that was morphing. The ceiling kept expanding. Nostalgia for a place I've never been.",
  "Running through a dark maze. Something was chasing me. Every door led to the same room. A clock with no hands. Walls shrinking. I was alone and everyone was watching but nobody had faces. Dread filled every corridor.",
];

function DreamCaptureApp() {
  const [text, setText] = useState("");
  const [tab, setTab] = useState("elements");
  const [ai, setAi] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState(false);
  const [lastAiText, setLastAiText] = useState("");
  const [imgUrl, setImgUrl] = useState(null);
  const [imgLoading, setImgLoading] = useState(false);
  const [imgReady, setImgReady] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [imgRetried, setImgRetried] = useState(false);
  const [imgSeed, setImgSeed] = useState(1);
  const [viewMode, setViewMode] = useState("canvas");
  const canvasRef = useRef(null);
  const overlayRef = useRef(null);
  const containerRef = useRef(null);
  const animRef = useRef(null);
  const particlesRef = useRef(new ParticleSystem(700));
  const parsedRef = useRef(null);
  const startRef = useRef(performance.now());

  const parsed = text.trim().length > 2 ? parseDreamLive(text) : null;
  parsedRef.current = parsed;

  // Resize both canvases
  useEffect(() => {
    const resize = () => {
      const pr = containerRef.current; if (!pr) return;
      const d = window.devicePixelRatio || 1, w = pr.clientWidth, h = pr.clientHeight;
      [canvasRef, overlayRef].forEach(ref => {
        const c = ref.current; if (!c) return;
        c.width = w * d; c.height = h * d; c.style.width = w + "px"; c.style.height = h + "px";
      });
    };
    resize(); window.addEventListener("resize", resize); return () => window.removeEventListener("resize", resize);
  }, []);

  // Main animation loop
  const animate = useCallback(() => {
    const c = canvasRef.current;
    const t = (performance.now() - startRef.current) * 0.001;

    if (c) {
      const ctx = c.getContext("2d"), W = c.width, H = c.height;
      if (parsedRef.current) { renderDream(ctx, W, H, parsedRef.current, t, particlesRef.current); }
      else {
        ctx.fillStyle = "#08080f"; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = "rgba(155,107,255,0.04)"; ctx.lineWidth = 0.5;
        for (let i = 0; i < 18; i++) { ctx.beginPath(); let cx = (i * 137) % W, cy = (i * 97) % H; ctx.moveTo(cx, cy); for (let s = 0; s < 25; s++) { const a = simplex.noise2D(cx * 0.002, cy * 0.002 + t * 0.05) * Math.PI * 2; cx += Math.cos(a) * 3; cy += Math.sin(a) * 3; ctx.lineTo(cx, cy); } ctx.stroke(); }
        for (let i = 0; i < 20; i++) { ctx.beginPath(); ctx.arc((i * 173) % W, (i * 91) % H, 0.5, 0, Math.PI * 2); ctx.fillStyle = `rgba(255,255,255,${0.08 + Math.sin(t + i) * 0.06})`; ctx.fill(); }
        const d = window.devicePixelRatio || 1; ctx.font = `${11 * d}px 'Lucida Sans', 'Lucida Sans Regular', 'Lucida Grande', sans-serif`; ctx.fillStyle = "rgba(80,72,120,0.35)"; ctx.textAlign = "center"; ctx.fillText("begin typing to awaken DreamCapture", W / 2, H / 2);
      }
    }

    // Overlay animation effects (renders on top of AI image)
    const oc = overlayRef.current;
    if (oc) {
      renderOverlay(oc.getContext("2d"), oc.width, oc.height, t);
    }

    animRef.current = requestAnimationFrame(animate);
  }, []);

  useEffect(() => { animRef.current = requestAnimationFrame(animate); return () => { if (animRef.current) cancelAnimationFrame(animRef.current); }; }, [animate]);

  const handleExport = () => { const c = canvasRef.current; if (!c) return; const l = document.createElement("a"); l.download = "dreamcapture.png"; l.href = c.toDataURL("image/png"); l.click(); };

  const triggerImage = async (prompt, seed) => {
    setImgLoading(true); setImgReady(false); setImgError(false);
    console.log("Generating image...");
    try {
      const r = await fetch("/api/image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      if (!r.ok) {
        console.error("Image API error:", r.status);
        setImgLoading(false); setImgError(true);
        return;
      }
      const blob = await r.blob();
      const url = URL.createObjectURL(blob);
      console.log("Image generated:", Math.round(blob.size / 1024), "KB");
      setImgUrl(url);
      setImgReady(true);
      setImgLoading(false);
      setViewMode("ai");
    } catch (e) {
      console.error("Image failed:", e);
      setImgLoading(false); setImgError(true);
    }
  };
  const onImgLoad = () => {};
  const onImgError = () => {};

  const handleInterpret = async () => {
    if (!text.trim() || text.trim().length < 10) return;
    if (text === lastAiText && ai) { setTab("ai"); return; }
    setAiLoading(true); setAiError(false); setAi(null); setTab("ai"); setImgUrl(null); setImgReady(false); setImgError(false); setImgRetried(false); setViewMode("canvas");
    const result = await interpretDream(text);
    if (result) {
      setAi(result); setLastAiText(text);
      const seed = Math.floor(Math.random() * 99999);
      setImgSeed(seed);
      triggerImage(result.pollinations, seed);
    } else { setAiError(true); }
    setAiLoading(false);
  };

  const handleRegenImg = () => {
    if (!ai?.pollinations) return;
    const s = imgSeed + 1; setImgSeed(s);
    setImgRetried(false); setImgError(false);
    triggerImage(ai.pollinations, s);
  };

  const reset = () => { setText(""); setAi(null); setLastAiText(""); setImgUrl(null); setImgReady(false); setImgError(false); setImgRetried(false); setViewMode("canvas"); };

  return (
    <div style={{ fontFamily: "'Lucida Sans', 'Lucida Sans Regular', 'Lucida Grande', sans-serif", background: "#080812", color: "#e8e0f8", position: "fixed", inset: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}>
      <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&display=swap" rel="stylesheet" />
      <style>{`
        *,*::before,*::after{margin:0;padding:0;box-sizing:border-box}
        html,body,#root{width:100%;height:100%;margin:0;padding:0;overflow:hidden;background:#080812}
        @keyframes fadeIn{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:translateY(0)}}
        @keyframes pulse{0%,100%{opacity:0.3;transform:scale(1)}50%{opacity:1;transform:scale(1.15)}}
        @keyframes breathe{0%,100%{transform:scale(1) translate(0,0)}25%{transform:scale(1.01) translate(2px,-1px)}50%{transform:scale(1.005) translate(-1px,2px)}75%{transform:scale(1.012) translate(-2px,-1px)}}
        textarea::placeholder{color:#302850}textarea:focus{outline:none;border-color:#9b6bff!important}
        textarea{scrollbar-width:thin;scrollbar-color:#2a2545 transparent}
        ::-webkit-scrollbar{width:4px}::-webkit-scrollbar-thumb{background:#2a2545;border-radius:2px}
        .dm-btn{background:transparent;border:1px solid #201a35;color:#605880;padding:4px 11px;border-radius:4px;cursor:pointer;font-family:inherit;font-size:9px;letter-spacing:1px;transition:all 0.2s}
        .dm-btn:hover{border-color:#9b6bff;color:#c0b8e0}
        .dm-tab{background:transparent;border:none;color:#504870;padding:6px 10px;cursor:pointer;font-family:inherit;font-size:8px;letter-spacing:1.5px;text-transform:uppercase;transition:all 0.2s;border-bottom:2px solid transparent}
        .dm-tab:hover{color:#b0a8d0}.dm-tab-active{color:#e8e0f8!important;border-bottom-color:#9b6bff!important}
        .dm-go{background:linear-gradient(135deg,#9b6bff22,#ff6b9b22);border:1px solid #9b6bff44;color:#c0b8e0;padding:7px 14px;border-radius:6px;cursor:pointer;font-family:inherit;font-size:9px;letter-spacing:1px;transition:all 0.2s;width:100%;text-transform:uppercase}
        .dm-go:hover{background:linear-gradient(135deg,#9b6bff33,#ff6b9b33);border-color:#9b6bff88;color:#e8e0f8}
        .dm-go:disabled{opacity:0.35;cursor:not-allowed}
      `}</style>

      {/* HEADER */}
      <div style={{ background: "#0a0a16", borderBottom: "1px solid #161430", padding: "10px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "16px", fontWeight: 300, color: "#b0a8d0" }}>DreamCapture</span>
          <span style={{ fontSize: "7px", letterSpacing: "3px", color: "#403860", textTransform: "uppercase" }}>live translation + AI</span>
        </div>
        <div style={{ display: "flex", gap: "6px" }}>
          {parsed && <button onClick={handleExport} className="dm-btn">↓ export</button>}
          <button className="dm-btn" onClick={() => { reset(); setText(EXAMPLES[Math.floor(Math.random() * EXAMPLES.length)]); }}>✦ example</button>
          {text && <button className="dm-btn" onClick={reset}>✕ clear</button>}
        </div>
      </div>

      {/* MAIN */}
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        {/* LEFT PANEL */}
        <div style={{ width: "340px", flexShrink: 0, borderRight: "1px solid #161430", display: "flex", flexDirection: "column", background: "#090914" }}>
          <div style={{ padding: "12px 16px 6px" }}>
            <p style={{ fontSize: "8px", letterSpacing: "3px", color: "#9b6bff", textTransform: "uppercase", marginBottom: "6px" }}>describe your dream</p>
            <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="I was in my childhood home but it was also a hospital..." style={{ width: "100%", background: "#0c0c18", border: "1px solid #1a1630", borderRadius: "8px", padding: "10px 12px", color: "#e8e0f8", fontFamily: "'Lucida Sans', 'Lucida Sans Regular', 'Lucida Grande', sans-serif", fontSize: "11px", lineHeight: 1.7, resize: "none", height: "100px", transition: "border-color 0.3s" }} />
            <button className="dm-go" onClick={handleInterpret} disabled={!text.trim() || text.trim().length < 10 || aiLoading} style={{ marginTop: "6px" }}>
              {aiLoading ? "◎ interpreting..." : "✦ AI Interpret + Generate Image"}
            </button>
          </div>
          <div style={{ display: "flex", borderBottom: "1px solid #161430", padding: "0 14px", flexShrink: 0 }}>
            <button className={`dm-tab ${tab === "elements" ? "dm-tab-active" : ""}`} onClick={() => setTab("elements")}>Elements</button>
            <button className={`dm-tab ${tab === "ai" ? "dm-tab-active" : ""}`} onClick={() => setTab("ai")} style={{ position: "relative" }}>AI + Prompts{ai && <span style={{ width: "5px", height: "5px", borderRadius: "50%", background: "#9b6bff", position: "absolute", top: "3px", right: "0" }} />}</button>
          </div>
          <div style={{ flex: 1, overflowY: "auto", padding: "10px 16px 16px" }}>
            {tab === "elements" && (parsed && parsed.elements.length > 0 ? (<>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}><p style={{ fontSize: "8px", letterSpacing: "2px", color: "#6bffd8", textTransform: "uppercase", margin: 0 }}>detected · {parsed.elements.length}</p><p style={{ fontSize: "8px", color: "#403860", margin: 0 }}>mood: <span style={{ color: "#ffc864" }}>{parsed.mood}</span></p></div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", marginBottom: "12px" }}>{parsed.elements.map((el, i) => <DreamTag key={el.word + i} el={el} />)}</div>
              <div style={{ background: "#0c0c18", borderRadius: "7px", padding: "10px 12px", border: "1px solid #1a1630", marginBottom: "10px" }}><p style={{ fontSize: "8px", letterSpacing: "2px", color: "#403860", textTransform: "uppercase", marginBottom: "6px" }}>translation layers</p>{Object.entries(CATEGORIES).map(([cat, { color, label }]) => { const c = parsed.catCounts[cat] || 0; if (!c) return null; return (<div key={cat} style={{ display: "flex", alignItems: "center", gap: "7px", marginBottom: "4px" }}><div style={{ width: "5px", height: "5px", borderRadius: "1px", background: color, flexShrink: 0 }} /><span style={{ fontSize: "9px", color: "#605880", flex: 1 }}>{label}</span><div style={{ flex: 2, height: "2px", background: "#161430", borderRadius: "1px", overflow: "hidden" }}><div style={{ width: `${Math.min(c * 14, 100)}%`, height: "100%", background: color, opacity: 0.5, transition: "width 0.35s" }} /></div><span style={{ fontSize: "8px", color: "#403860", width: "12px", textAlign: "right" }}>{c}</span></div>); })}</div>
              <div style={{ background: "#0c0c18", borderRadius: "7px", padding: "10px 12px", border: "1px solid #1a1630" }}><p style={{ fontSize: "8px", letterSpacing: "2px", color: "#403860", textTransform: "uppercase", marginBottom: "6px" }}>active layers</p>{[parsed.water>0&&["#4090ff",`🌊 waves ×${parsed.water}`],parsed.fire>0&&["#ff6030",`🔥 flames ×${parsed.fire}`],parsed.impossible>0&&["#00e5ff",`🌀 distortion ×${parsed.impossible}`],parsed.figures>0&&["#ff6496",`👤 figures ×${parsed.figures}`],parsed.spaces>0&&["#6488ff",`🏛 architecture ×${parsed.spaces}`],parsed.organic>0&&["#80ffc0",`🫧 organic ×${parsed.organic}`],parsed.geometric>0&&["#c080ff",`💎 fractals ×${parsed.geometric}`],parsed.celestial>0&&["#ffd76b",`✨ celestial ×${parsed.celestial}`],parsed.falling>0&&["#a080ff",`⬇ falling ×${parsed.falling}`],parsed.flying>0&&["#80c0ff",`⬆ flying ×${parsed.flying}`],parsed.chase>0&&["#ff4040",`🏃 chase ×${parsed.chase}`],parsed.searching>0&&["#ffc864",`🔍 seeking ×${parsed.searching}`],parsed.darkness>0&&["#504870",`🌑 darkness ×${parsed.darkness}`],parsed.mirror>0&&["#a0c0ff",`🪞 reflection ×${parsed.mirror}`],parsed.decay>0&&["#907050",`💀 decay ×${parsed.decay}`]].filter(Boolean).map(([color,label],i)=>(<div key={i} style={{display:"flex",alignItems:"center",gap:"7px",marginBottom:"3px",animation:"fadeIn 0.3s"}}><div style={{width:"4px",height:"4px",borderRadius:"50%",background:color,boxShadow:`0 0 5px ${color}50`,flexShrink:0}}/><span style={{fontSize:"9px",color:"#605880"}}>{label}</span></div>))}</div>
            </>) : (<div style={{ textAlign: "center", padding: "20px 8px", color: "#302850" }}><p style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "15px", fontWeight: 300, marginBottom: "6px", color: "#403860" }}>Begin typing...</p><p style={{ fontSize: "10px", lineHeight: 1.6 }}>The machine detects dream elements and translates each into a visual layer. Hit the AI button to generate an image and interpretation.</p></div>))}
            {tab === "ai" && <AiPanel ai={ai} loading={aiLoading} error={aiError} />}
            {tab === "ai" && !ai && !aiLoading && !aiError && (<div style={{ textAlign: "center", padding: "20px 8px", color: "#302850" }}><p style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "15px", fontWeight: 300, marginBottom: "6px", color: "#403860" }}>No interpretation yet</p><p style={{ fontSize: "10px", lineHeight: 1.6 }}>Type a dream and press interpret. Claude will analyze symbols, generate an AI image via Pollinations.ai, and create copy-paste prompts for Midjourney & DALL·E.</p></div>)}
          </div>
        </div>

        {/* RIGHT VIEWPORT */}
        <div ref={containerRef} style={{ flex: 1, position: "relative", overflow: "hidden", background: "#080810" }}>
          {/* Layer 1: Procedural canvas */}
          <canvas ref={canvasRef} style={{ display: "block", opacity: viewMode === "canvas" ? 1 : 0, transition: "opacity 0.6s ease" }} />

          {/* Layer 2: AI image with CSS breathing animation */}
          {imgUrl && (
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "#080810", opacity: viewMode === "ai" && imgReady ? 1 : 0, transition: "opacity 0.8s ease", pointerEvents: viewMode === "ai" ? "auto" : "none" }}>
              <img
                src={imgUrl}
                alt="AI dreamscape"
                onLoad={onImgLoad}
                onError={onImgError}
                style={{
                  width: "100%", height: "100%", objectFit: "cover",
                  animation: "breathe 12s ease-in-out infinite",
                }}
              />
            </div>
          )}

          {/* Layer 3: Animated effects overlay canvas */}
          <canvas
            ref={overlayRef}
            style={{
              position: "absolute", inset: 0, display: "block", pointerEvents: "none",
              opacity: viewMode === "ai" && imgReady ? 1 : 0,
              transition: "opacity 0.8s ease",
            }}
          />

          {/* Loading indicator */}
          {imgLoading && !imgReady && (
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none", zIndex: 5 }}>
              <div style={{ background: "rgba(8,8,18,0.85)", borderRadius: "12px", padding: "24px 35px", textAlign: "center", backdropFilter: "blur(10px)", border: "1px solid #1a1630" }}>
                <div style={{ fontSize: "24px", marginBottom: "10px", animation: "pulse 2s ease-in-out infinite" }}>✦</div>
                <p style={{ fontSize: "10px", color: "#9b6bff", letterSpacing: "2px", textTransform: "uppercase", margin: "0 0 6px" }}>generating AI dreamscape...</p>
                <p style={{ fontSize: "9px", color: "#403860", margin: 0 }}>Pollinations.ai · Flux model</p>
                <p style={{ fontSize: "8px", color: "#302850", marginTop: "4px" }}>Generating with AI...</p>
              </div>
            </div>
          )}

          {/* Error state */}
          {imgError && (
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none", zIndex: 5 }}>
              <div style={{ background: "rgba(8,8,18,0.85)", borderRadius: "12px", padding: "20px 30px", textAlign: "center", backdropFilter: "blur(10px)", border: "1px solid #301520" }}>
                <p style={{ fontSize: "10px", color: "#ff6060", letterSpacing: "1px", margin: "0 0 6px" }}>Image generation failed</p>
                <p style={{ fontSize: "9px", color: "#504060", margin: 0 }}>Try clicking ↻ Regen below</p>
              </div>
            </div>
          )}

          {/* Toggle buttons — show if image ready OR error (so user can regen) */}
          {(imgReady || imgError) && (
            <div style={{ position: "absolute", bottom: "14px", right: "14px", display: "flex", gap: "4px", zIndex: 10 }}>
              <button onClick={() => setViewMode("canvas")} className="dm-btn" style={{ background: viewMode === "canvas" ? "rgba(155,107,255,0.15)" : "rgba(8,8,18,0.6)", borderColor: viewMode === "canvas" ? "#9b6bff" : "#201a35", color: viewMode === "canvas" ? "#e8e0f8" : "#504870", backdropFilter: "blur(6px)" }}>◇ Procedural</button>
              <button onClick={() => setViewMode("ai")} className="dm-btn" style={{ background: viewMode === "ai" ? "rgba(155,107,255,0.15)" : "rgba(8,8,18,0.6)", borderColor: viewMode === "ai" ? "#9b6bff" : "#201a35", color: viewMode === "ai" ? "#e8e0f8" : "#504870", backdropFilter: "blur(6px)" }}>✦ AI Animated</button>
              <button onClick={handleRegenImg} className="dm-btn" style={{ background: "rgba(8,8,18,0.6)", backdropFilter: "blur(6px)" }}>↻ Regen</button>
            </div>
          )}

          {/* Status */}
          {parsed && (
            <div style={{ position: "absolute", bottom: "14px", left: "14px", fontSize: "8px", letterSpacing: "2px", color: "rgba(255,255,255,0.18)", textTransform: "uppercase", zIndex: 10 }}>
              {viewMode === "ai" && imgReady ? "AI generated · animated · pollinations.ai" : viewMode === "ai" && imgLoading ? "generating..." : `${parsed.mood !== "default" ? parsed.mood + " · " : ""}dreamscape · ${parsed.elements.length} elements`}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   INTRO / PORTAL SCREEN
   Cinematic dreamstate entry
   ═══════════════════════════════════════════════════════════ */
function IntroScreen({ onEnter }) {
  const cRef = useRef(null);
  const aRef = useRef(null);
  const t0 = useRef(performance.now());
  const [entering, setEntering] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => { const t = setTimeout(() => setReady(true), 300); return () => clearTimeout(t); }, []);

  useEffect(() => {
    const c = cRef.current; if (!c) return;
    const resize = () => {
      const d = window.devicePixelRatio || 1;
      c.width = window.innerWidth * d; c.height = window.innerHeight * d;
      c.style.width = window.innerWidth + "px"; c.style.height = window.innerHeight + "px";
    };
    resize(); window.addEventListener("resize", resize);

    const loop = () => {
      const ctx = c.getContext("2d"), W = c.width, H = c.height;
      const t = (performance.now() - t0.current) * 0.001;
      ctx.fillStyle = "#04040c"; ctx.fillRect(0, 0, W, H);

      const cx = W / 2, cy = H * 0.44;

      // Portal rings
      for (let i = 14; i >= 0; i--) {
        const r = 35 + i * 24 + Math.sin(t * 0.25 + i * 0.35) * 6;
        const pulse = Math.sin(t * 0.4 + i * 0.25) * 0.5 + 0.5;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = `hsla(${258 + i * 5 + Math.sin(t * 0.12) * 12}, 70%, ${42 + pulse * 15}%, ${0.025 + pulse * 0.035})`;
        ctx.lineWidth = 0.8 + pulse * 0.5; ctx.stroke();
      }

      // Central glow
      const gp = Math.sin(t * 0.5) * 0.3 + 0.7;
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 140);
      glow.addColorStop(0, `hsla(278, 80%, 55%, ${0.055 * gp})`);
      glow.addColorStop(0.4, `hsla(300, 65%, 40%, ${0.025 * gp})`);
      glow.addColorStop(1, "transparent");
      ctx.fillStyle = glow; ctx.fillRect(cx - 140, cy - 140, 280, 280);

      // Orbiting particles
      for (let i = 0; i < 70; i++) {
        const orb = 40 + (i * 7.1) % 320;
        const ang = t * (0.06 + (i % 5) * 0.012) + i * 2.39;
        const px = cx + Math.cos(ang) * orb * (1 + Math.sin(t * 0.08 + i) * 0.08);
        const py = cy + Math.sin(ang) * orb * 0.55;
        const sz = 0.25 + (i % 4) * 0.35;
        ctx.beginPath(); ctx.arc(px, py, sz, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${248 + (i * 6) % 70}, 55%, 68%, ${0.1 + Math.sin(t * 1.2 + i * 0.7) * 0.07})`; ctx.fill();
      }

      // Neural drift lines
      ctx.save(); ctx.globalAlpha = 0.02;
      for (let i = 0; i < 10; i++) {
        ctx.beginPath(); ctx.strokeStyle = `hsla(${265 + i * 8}, 45%, 52%, 0.5)`; ctx.lineWidth = 0.4;
        let lx = (i * 173 + Math.sin(t * 0.15 + i) * 80) % W, ly = (i * 97) % H;
        ctx.moveTo(lx, ly);
        for (let s = 0; s < 35; s++) {
          const n1 = Math.sin(lx * 0.0018 + t * 0.04 + i) * Math.PI;
          const n2 = Math.cos(ly * 0.0018 + t * 0.03 + i * 0.5) * Math.PI;
          lx += Math.cos(n1 + n2) * 4; ly += Math.sin(n1 - n2 * 0.5) * 4;
          ctx.lineTo(lx, ly);
        }
        ctx.stroke();
      }
      ctx.restore();

      // Stars
      for (let i = 0; i < 55; i++) {
        const sx = (i * 211.7) % W, sy = (i * 127.3) % H;
        ctx.beginPath(); ctx.arc(sx, sy, 0.35 + (i % 3) * 0.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${0.05 + Math.sin(t * 1.1 + i * 1.4) * 0.04})`; ctx.fill();
      }

      // Vignette
      const vig = ctx.createRadialGradient(cx, cy, W * 0.12, cx, cy, W * 0.55);
      vig.addColorStop(0, "transparent"); vig.addColorStop(1, "rgba(4,4,12,0.65)");
      ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);

      aRef.current = requestAnimationFrame(loop);
    };
    aRef.current = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(aRef.current); window.removeEventListener("resize", resize); };
  }, []);

  const handleGo = () => {
    setEntering(true);
    setTimeout(() => setFadeOut(true), 500);
    setTimeout(() => onEnter(), 1400);
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "#04040c", overflow: "hidden", fontFamily: "'Lucida Sans', 'Lucida Sans Regular', 'Lucida Grande', sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&display=swap" rel="stylesheet" />
      <style>{`
        @keyframes iFadeUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
        @keyframes iFadeUpSlow{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:translateY(0)}}
        @keyframes iLetterIn{from{opacity:0;transform:translateY(6px) scale(0.96)}to{opacity:1;transform:translateY(0) scale(1)}}
        @keyframes portalGlow{0%,100%{box-shadow:0 0 25px rgba(155,107,255,0.12),0 0 55px rgba(155,107,255,0.04)}50%{box-shadow:0 0 45px rgba(155,107,255,0.25),0 0 90px rgba(155,107,255,0.08)}}
        @keyframes ringBurst{0%{transform:scale(1);opacity:0.35}100%{transform:scale(28);opacity:0}}
        @keyframes flashWhite{0%{opacity:0}35%{opacity:0.7}100%{opacity:0}}
        @keyframes fadeBlack{from{opacity:0}to{opacity:1}}
      `}</style>

      <canvas ref={cRef} style={{ position: "absolute", inset: 0 }} />

      <div style={{ position: "relative", zIndex: 2, height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "20px" }}>

        {/* "ENTER THE" */}
        <div style={{ marginBottom: "6px", opacity: ready ? 1 : 0, transition: "opacity 0.6s" }}>
          <p style={{ fontSize: "8px", letterSpacing: "6px", color: "#504870", textTransform: "uppercase", marginBottom: "14px" }}>
            {"ENTER THE".split("").map((ch, i) => (
              <span key={i} style={{ display: "inline-block", animation: ready ? `iLetterIn 0.35s ease ${0.4 + i * 0.035}s both` : "none" }}>{ch === " " ? "\u00A0" : ch}</span>
            ))}
          </p>

          {/* Title */}
          <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(34px, 7vw, 68px)", fontWeight: 300, letterSpacing: "0.04em", color: "#e8e0f8", margin: "0 0 4px", animation: ready ? "iFadeUp 1.3s ease 0.25s both" : "none" }}>
            DreamCapture
          </h1>

          {/* Divider */}
          <div style={{ width: "55px", height: "1px", margin: "14px auto", background: "linear-gradient(90deg, transparent, #9b6bff, transparent)", animation: ready ? "iFadeUp 0.9s ease 0.5s both" : "none" }} />

          {/* Tagline */}
          <p style={{ fontSize: "11px", color: "#504870", maxWidth: "360px", lineHeight: 1.85, letterSpacing: "0.4px", animation: ready ? "iFadeUpSlow 1.1s ease 0.7s both" : "none" }}>
            Describe your dream. Watch it come alive.<br />
            AI interprets your subconscious and generates<br />
            a living dreamscape from your words.
          </p>
        </div>

        {/* GO button */}
        <div style={{ marginTop: "32px", position: "relative", animation: ready ? "iFadeUpSlow 0.9s ease 1.1s both" : "none", opacity: ready ? 1 : 0 }}>
          <button
            onClick={handleGo} disabled={entering}
            style={{
              position: "relative", width: "105px", height: "105px", borderRadius: "50%",
              background: "radial-gradient(circle, rgba(155,107,255,0.1) 0%, rgba(155,107,255,0.025) 50%, transparent 70%)",
              border: "1px solid rgba(155,107,255,0.18)", cursor: entering ? "default" : "pointer",
              transition: "all 0.35s", animation: "portalGlow 3.5s ease-in-out infinite",
              display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column",
            }}
            onMouseEnter={e => { if (!entering) { e.currentTarget.style.borderColor = "rgba(155,107,255,0.45)"; e.currentTarget.style.transform = "scale(1.05)"; } }}
            onMouseLeave={e => { if (!entering) { e.currentTarget.style.borderColor = "rgba(155,107,255,0.18)"; e.currentTarget.style.transform = "scale(1)"; } }}
          >
            <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "21px", color: "#c0b0e8", letterSpacing: "3px", fontWeight: 300 }}>{entering ? "···" : "GO"}</span>
            <span style={{ fontSize: "7px", letterSpacing: "2px", color: "#504870", marginTop: "3px", textTransform: "uppercase" }}>{entering ? "entering" : "begin"}</span>
          </button>
          {entering && <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", width: "105px", height: "105px", borderRadius: "50%", border: "2px solid rgba(155,107,255,0.35)", animation: "ringBurst 1s ease-out forwards", pointerEvents: "none" }} />}
        </div>

        {/* Footer */}
        <div style={{ position: "absolute", bottom: "24px", left: 0, right: 0, textAlign: "center", animation: ready ? "iFadeUp 0.8s ease 1.5s both" : "none", opacity: ready ? 1 : 0 }}>
          <p style={{ fontSize: "7px", letterSpacing: "3px", color: "#282040", textTransform: "uppercase" }}>powered by Claude AI + Pollinations.ai</p>
          <div style={{ display: "flex", gap: "18px", justifyContent: "center", marginTop: "7px" }}>
            {["dream analysis", "symbol interpretation", "AI image generation"].map((t, i) => (
              <span key={i} style={{ fontSize: "7px", color: "#201838", letterSpacing: "1px" }}>{i > 0 && <span style={{ marginRight: "18px", color: "#201838" }}>·</span>}{t}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Transition effects */}
      {entering && <div style={{ position: "absolute", inset: 0, zIndex: 10, background: "white", pointerEvents: "none", animation: "flashWhite 0.7s ease-out forwards" }} />}
      {fadeOut && <div style={{ position: "absolute", inset: 0, zIndex: 11, background: "#080812", pointerEvents: "none", animation: "fadeBlack 0.7s ease forwards" }} />}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   APP WRAPPER — Intro → DreamCapture
   ═══════════════════════════════════════════════════════════ */
export default function DreamCapture() {
  const [entered, setEntered] = useState(false);
  const [showMachine, setShowMachine] = useState(false);

  const handleEnter = () => {
    setEntered(true);
    // Small delay for the machine to mount before fade-in
    setTimeout(() => setShowMachine(true), 50);
  };

  if (!entered) return <IntroScreen onEnter={handleEnter} />;

  return (
    <div style={{ position: "fixed", inset: 0, opacity: showMachine ? 1 : 0, transition: "opacity 0.6s ease 0.1s" }}>
      <DreamCaptureApp />
    </div>
  );
}
