'use strict'
const $=s=>document.querySelector(s)
const all=s=>[...document.querySelectorAll(s)]
const pad=n=>String(n).padStart(2,'0')
const day=d=>d.slice(5).replace('-','.')
const date=d=>d.slice(0,10).replaceAll('-','.')
const icons={
 play:'M6 4 20 12 6 20Z',
 menu:'M3 6h18M3 12h18M3 18h18',
 list:'M3 5h1M8 5h13M3 12h1M8 12h13M3 19h1M8 19h13',
 close:'M5 5 19 19M19 5 5 19',plus:'M4 12h16M12 4v16',
 right:'M4 12h16m-7-7 7 7-7 7',left:'M20 12H4m7-7-7 7 7 7',
 down:'M12 3v18M5 14l7 7 7-7',up:'M12 21V3M5 10l7-7 7 7',
 link:'M6 18 18 6M6 6h12v12',
 calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18',
 news:'M5 20a2 2 0 0 1-2-2V4h15v14a2 2 0 0 0 4 0V8h-4M5 20h15M7 8h7M7 12h7M7 16h4',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 trend:'M2 18l7-7 4 4 9-10M15 5h7v7',
 book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5Q17 3 12 6v15',
 time:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
}
function icon(key){
 return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="${key==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[key]}"/></svg>`
}
all('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon))
const chapters=[
 ['cover','封面','Cover'],['summary','核心摘要','Executive Summary'],['landscape','行业全景','AI Landscape'],
 ['stories','重点新闻','Top Stories'],['timeline','事件时间线','Timeline'],['models','模型与技术','Model & Technology'],
 ['business','商业与资本','Business & Capital'],['open','开源与智能体','Open Source & Agents'],['policy','监管与安全','Regulation & Safety'],
 ['trends','行业趋势','Emerging Trends'],['watch','未来 30 天','What to Watch Next'],['sources','来源与方法','Sources & Methodology']
]
const topLinks=[[0,'报告概览'],[3,'重点新闻'],[4,'时间线'],[5,'专题分析'],[9,'趋势展望'],[11,'来源与方法']]
let data,events,refs,slides=[],current=0,active=0,filter='全部'
const contents=$('#contents'),deck=$('#deck'),report=$('#report')
function external(k,full=false){
 const s=data.sources[k]
 return `<a class="source" href="${s.url}" target="_blank" rel="noopener noreferrer"><span>${s.publisher}${full?' · '+s.title:''}<small>${s.type}　${s.published?date(s.published):'按模型卡核验'}</small></span>${icon('link')}</a>`
}
function related(ids){
 return `<div class="related">${ids.map(id=>`<a href="#event-${id}">${events[refs[id]].title}${icon('link')}</a>`).join('')}</div>`
}
const label=n=>`<div class="eyebrow"><b>${pad(n)}</b><span></span>${chapters[n][2]}</div>`
function chapter(n,body,extra=''){
 return `<section class="wrap chapter" id="${chapters[n][0]}" aria-labelledby="ch${n}">${label(n)}<div class="heading"><h2 id="ch${n}">${chapters[n][1]}</h2>${extra}</div>${body}</section>`
}
function cover(presenting=false){
 const [year,month]=data.edition.split('.')
 return `<div class="hero"><div class="wrap heroInner">
 <div class="kicker"><i></i>${year} 年 ${Number(month)} 月刊<span>/</span> GLOBAL AI RESEARCH</div>
 <h1>AI 行业情报月报</h1><p lang="en">AI Monthly Intelligence Briefing</p>
 <div class="period">${icon('calendar')}<time>${date(data.start)}</time> <span>—</span> <time>${date(data.end)}</time><i></i>UTC+8</div>
 ${presenting?`<p class="topic">${data.theme}</p>`:`<div class="actions"><a class="primary" href="#summary">开始阅读${icon('down')}</a><button id="toc">${icon('list')}章节目录</button></div>`}
 </div></div>`
}
function stats(){
 return `<div class="stats"><div class="wrap">${[['news',events.length,'重点事件','stories'],['layers',data.categories.length,'研究领域','landscape'],['trend',data.trends.length,'核心趋势','trends'],['book',Object.keys(data.sources).length,'引用来源','sources']].map(([i,v,t,k])=>`<a href="#${k}">${icon(i)}<strong>${pad(v)}</strong><span>${t}</span></a>`).join('')}</div></div>`
}
function summary(presenting=false){
 return `<div class="summaries">${data.summary.map(([t,b,ids],i)=>`<article><div class="index">0${i+1}</div><h3>${t}</h3><p>${b}</p>${presenting?'':`<a href="#event-${ids[0]}">查看相关事件 ${icon('right')}</a>`}</article>`).join('')}</div>`
}
function chart({title,unit,max,values,caption,source}){
 return `<figure><h3>${title}</h3>${values.map(([label,v])=>`<div class="barRow"><span>${label}</span><div class="track"><i style="width:${v/max*100}%"></i></div><b>${v}${unit}</b></div>`).join('')}<figcaption>${caption}${source?` <a class="textLink" href="${data.sources[source].url}" target="_blank" rel="noopener noreferrer">原文 ${icon('link')}</a>`:''}</figcaption></figure>`
}
function landscape(){
 const values=data.categories.map(c=>[c,events.filter(e=>e.category===c).length]).sort((a,b)=>b[1]-a[1])
 return `<div class="split"><div><h3 class="statement">${data.theme}</h3><p>本期从 ${data.categories.length} 个领域选取 ${events.length} 条事件。每条只计入一个主类别，跨领域联系在专题中展开。</p><p>${values[0][0]}收录 ${values[0][1]} 条。${values.filter(x=>x[1]===values[1][1]).map(x=>x[0]).join("、")}各有 ${values[1][1]} 条。</p></div>${chart({title:'入选事件分布',unit:'',max:values[0][1],values,caption:'来源为本期新闻清单，单位为条。按主类别计数，反映编辑选样，不代表市场份额。'})}</div>`
}
const field=(t,b)=>`<div><h4>${t}</h4><p>${b}</p></div>`
function story(e,i){
 return `<details class="story" id="event-${e.id}" data-category="${e.category}">
 <summary><span class="num">${pad(i+1)}</span><time datetime="${e.date}">${day(e.date)}</time><span class="tag">${e.category}</span><span class="newsTitle">${e.title}</span><span class="score" aria-label="重要性 ${e.score} 分">${e.score}<small> / 100</small></span>${icon('plus')}</summary>
 <div class="storyBody"><div class="byline">${e.org}　 /　${e.status}</div><p class="lead">${e.summary}</p>
 <div class="fields">${field('核心变化',e.change)}${field('潜在影响 · 分析',e.impact)}${field('后续观察',e.watch)}${field('评分依据',e.reason)}</div>
 <p class="points">${Object.keys(data.weights).map((w,j)=>`<span>${w} ${e.points[j]}/10</span>`).join('')}</p>
 <div class="references">${e.refs.map(k=>external(k)).join('')}</div></div></details>`
}
function stories(){
 return `<div class="filters" role="group" aria-label="筛选类别">${['全部',...data.categories].map(c=>`<button aria-pressed="${filter===c}" data-filter="${c}">${c}</button>`).join('')}</div><div id="items">${events.map(story).join('')}</div>`
}
function timeline(presenting=false){
 const dates=[...new Set(events.map(e=>e.date))].sort()
 return `<ol class="timeline">${dates.map(d=>`<li><time datetime="${d}">${day(d)}</time><div>${events.filter(e=>e.date===d).map(e=>presenting?`<p>${e.title}</p>`:`<a href="#event-${e.id}">${e.title}${icon('link')}</a>`).join('')}</div></li>`).join('')}</ol>`
}
function feature(f,presenting=false){
 return `<div class="split"><div><h3 class="statement">${f.title}</h3><p>${f.body}</p>${f.chart?f.notes.map(n=>field(...n)).join(''):''}</div><div>${f.chart?chart(f.chart):f.notes.map(n=>field(...n)).join('')}</div></div>${presenting?'':related(f.refs)}`
}
function trend([t,cause,effect,next,ids],i,presenting=false){
 return `<article class="trend"><h3><span class="index">${pad(i+1)}</span>${t}</h3><div class="trendText">${field('形成原因',cause)}${field('潜在影响',effect)}${field('下一步验证',next)}</div>${presenting?'':related(ids)}</article>`
}
function watch(presenting=false){
 return `<div class="watch">${data.watch.map(([title,desc,ids],i)=>`<article><h3><span class="index">${pad(i+1)}</span>${title}</h3><p>${desc}</p>${presenting?'':`<a href="#event-${ids[0]}" aria-label="查看${title}相关事件">${icon('link')}</a>`}</article>`).join('')}</div>`
}
function methods(presenting=false){
 return `<div class="split"><div><h3>研究范围与局限</h3><p>${date(data.start)} 至 ${date(data.end)}，北京时间（UTC+8），含首尾两天。按来源所在地的事件日归档，研究按首次提交或披露日归档。来源旁另列发布日。</p><p>${data.limits}</p></div>
 <div><h3>重要性评分</h3><p>各项按 0–10 分评估，加权后换算成百分制并四舍五入。优先收录 70 分及以上事件，同一进展合并报道。</p>
 <div class="weights">${Object.entries(data.weights).map(([w,p])=>`<div>${w}<b>${p}%</b></div>`).join('')}</div></div></div>
 ${presenting?'':`<p class="methodNote">公告核对发布范围，论文核对提交记录，媒体用于交叉验证。来自同一机构的多份文件只算一方证据。采用公开资料，未访问登录来源。本站为手动更新的月度快照。</p>
 <details id="directory"><summary>全部来源（${Object.keys(data.sources).length}）${icon('plus')}</summary><div class="sourceGrid">${Object.keys(data.sources).map(k=>external(k,true)).join('')}</div></details>
 <footer><a href="data/news.json" download>下载本期 JSON ${icon('down')}</a><a href="#cover">回到顶部 ${icon('up')}</a></footer>`}`
}
function buildSlides(){
 const pages=[]
 function add(n,body,title=chapters[n][1]){
   pages.push({n,html:n?`${label(n)}<h2>${title}</h2>${body}`:body})
 }
 add(0,cover(true))
 add(1,summary(true))
 add(2,landscape())
 events.forEach(e=>add(3,`<div class="byline">${date(e.date)}　/　${e.category}　/　${e.org}　/　${e.score} 分</div><p class="lead">${e.summary}</p><div class="split">${field('潜在影响',e.impact)}${field('后续观察',e.watch)}</div><p>${e.status}</p><div class="references">${e.refs.map(k=>external(k)).join('')}</div>`,e.title))
 add(4,timeline(true))
 data.features.forEach((f,i)=>add(i+5,feature(f,true)))
 data.trends.forEach((t,i)=>add(9,trend(t,i,true)))
 add(10,watch(true))
 add(11,methods(true))
 return pages
}
function showPage(i){
 current=Math.max(0,Math.min(slides.length-1,i))
 const slide=$('#slide')
 slide.innerHTML=slides[current].html
 slide.classList.toggle('front',!current)
 $('.stage').scrollTop=0
 $('#counter').textContent=`${pad(current+1)} / ${slides.length} · ${chapters[slides[current].n][1]}`
 $('.slideMeter i').style.width=(current+1)/slides.length*100+'%'
 $('#prev').disabled=!current
 $('#next').disabled=current===slides.length-1
}
function setFilter(c){
 filter=c
 all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===c)))
 let count=0
 all('.story').forEach(s=>{
   s.hidden=c!=='全部'&&s.dataset.category!==c
   if(!s.hidden)count++
 })
 $('#total').textContent=`${count} 条 · 按重要性排序`
 update()
}
function jump(hash){
 const el=document.getElementById(hash.slice(1))
 if(!el)return
 if(el.matches('.story')){
  if(el.hidden)setFilter('全部')
  el.open=true
 }
 el.scrollIntoView({block:'start'})
 const target=el.matches('.story')?el.querySelector('summary'):el
 if(target===el)target.tabIndex=-1
 target.focus({preventScroll:true})
}
function update(){
 const height=document.documentElement.scrollHeight-innerHeight
 const v=Math.max(0,Math.min(100,Math.round(scrollY/Math.max(1,height)*100)))
 $('.progress').style.width=v+'%'
 $('.progress').setAttribute('aria-valuenow',v)
 active=chapters.reduce((index,[id],n)=>$('#'+id).getBoundingClientRect().top<=Math.min(innerHeight*.35,160)?n:index,0)
 if(v===100)active=chapters.length-1
 const group=topLinks.filter(([n])=>n<=active).at(-1)[0]
 for(const link of all('nav a')){
  if(link.hash==='#'+chapters[link.closest('header')?group:active][0])link.setAttribute('aria-current','location')
  else link.removeAttribute('aria-current')
 }
}
function init(){
 refs=Object.fromEntries(events.map((e,i)=>[e.id,i]))
 $('header nav').innerHTML=topLinks.map(([i,t])=>`<a href="#${chapters[i][0]}">${t}</a>`).join('')
 $('#contents nav').innerHTML=chapters.map(([id,t],i)=>`<a href="#${id}"><span>${pad(i)}</span>${t}${icon('right')}</a>`).join('')
 report.innerHTML=`<section id="cover">${cover()}${stats()}</section>`+
 chapter(1,summary(),`<span class="meta">${icon('time')}更新于 ${date(data.updated)} ${data.updated.slice(11,16)} UTC+8</span>`)+
 chapter(2,landscape())+chapter(3,stories(),`<span class="meta" role="status" id="total"></span>`)+
 chapter(4,timeline())+data.features.map((f,i)=>chapter(i+5,feature(f))).join('')+
 chapter(9,data.trends.map((t,i)=>trend(t,i)).join(''))+
 chapter(10,watch(),'<span class="meta">编辑观察清单 · 非确定日程</span>')+chapter(11,methods())
 slides=buildSlides()
 $('#present').disabled=$('#menu').disabled=false
 $('#toc').onclick=$('#menu').onclick=()=>contents.showModal()
 $('#present').onclick=()=>{
   let index=slides.findIndex(s=>s.n===active)
   if(active===3){
    const item=all('.story:not([hidden])').find(s=>s.getBoundingClientRect().bottom>90)
    if(item)index+=refs[item.id.slice(6)]
   }
   deck.showModal()
   showPage(index)
   $('.stage').focus()
 }
 $('#prev').onclick=()=>showPage(current-1)
 $('#next').onclick=()=>showPage(current+1)
 deck.onkeydown=e=>{
   if(e.metaKey||e.ctrlKey||e.altKey)return
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault()
    showPage(current+(e.key==='ArrowRight'?1:-1))
    if(!deck.contains(document.activeElement))$('.stage').focus()
   }
 }
 all('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close())
 contents.onclick=e=>{if(e.target===contents)contents.close()}
 all('[data-filter]').forEach(b=>b.onclick=()=>setFilter(b.dataset.filter))
 document.addEventListener('click',e=>{
   const link=e.target.closest('a[href^="#"]')
   if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
   e.preventDefault()
   if(contents.open)contents.close()
   if(location.hash!==link.hash)history.pushState(null,'',link.hash)
   jump(link.hash)
 })
 addEventListener('hashchange',()=>jump(location.hash))
 addEventListener('scroll',update,{passive:true})
 new ResizeObserver(update).observe(report)
 setFilter('全部')
 if(location.hash)jump(location.hash)
}
// The JSON is edited locally. Escape all strings used by templates and allow only HTTPS sources.
fetch('data/news.json').then(async r=>{
 if(!r.ok)throw Error('News unavailable')
 data=JSON.parse(await r.text(),(_,value)=>typeof value==='string'?value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'):value)
 if(!Object.values(data.sources).every(s=>s.url.startsWith('https://')))throw Error('Invalid source')
 events=data.events.slice().sort((a,b)=>b.score-a.score)
 init()
}).catch(()=>{
 report.innerHTML='<div class="wrap loading" role="alert"><p>月报数据暂时无法加载，请检查网络后重试。</p><button id="retry">重新加载</button></div>'
 $('#retry').onclick=()=>location.reload()
})
