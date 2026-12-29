"use strict";
const VERSION=1, STORAGE="neurofrebel_quest_v1";
const STEPS=["Разминка","Правило","Задания","Применение","Самопроверка"];
const RUBRIC=["Все предложения относятся к теме.","Есть не менее трёх связанных предложений.","Границы предложений отмечены знаками и большими буквами.","Слова понятны; ошибки не мешают смыслу."];
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const byDay=day=>MISSIONS[day-1];
const blankState=()=>({version:VERSION,completed:{},review:{},sessions:{},lastDay:1,results:{}});
let storageOK=true;
function loadState(){try{let raw=localStorage.getItem(STORAGE);if(!raw)return blankState();let d=JSON.parse(raw);if(d.version!==VERSION||!d.completed||!d.sessions||!d.review||!d.results)return blankState();return d}catch(e){storageOK=false;return blankState()}}
let state=loadState(),route={name:"home"},dialog=null;
const view=document.getElementById("view");
function save(){try{localStorage.setItem(STORAGE,JSON.stringify(state))}catch(e){storageOK=false}}
function count(){return Object.keys(state.completed).filter(k=>Number(k)>=1&&Number(k)<=100).length}
function nextDay(){for(let i=1;i<=100;i++)if(!state.completed[i])return i;return 100}
function unlocked(day){return !!state.completed[day]||day<=nextDay()}
function islandCount(idx){return MISSIONS.slice(idx*10,idx*10+10).filter(x=>state.completed[x.day]).length}
function runQuality(m){return m.day===90?"self":m.checkpoint?"check":"practice"}
function navigate(name,extra={},focus=true){route={name,...extra};render(focus)}
function focusMain(){document.getElementById("main").focus({preventScroll:true});window.scrollTo({top:0,behavior:"instant"})}
function btn(label,action,cl="primary",more=""){return '<button type="button" class="'+cl+'" data-action="'+action+'" '+more+'>'+esc(label)+'</button>'}
function storageNotice(){return storageOK?"":'<div class="storage-alert" role="status">Браузер не разрешил сохранить данные. Прогресс будет доступен только пока эта вкладка открыта.</div>'}
function progressBar(value,max=100){return '<div class="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="'+max+'" aria-valuenow="'+value+'" aria-label="Выполнено миссий"><span style="width:'+Math.min(100,100*value/max)+'%"></span></div>'}
function art(idx){let x=ISLANDS[idx],n=islandCount(idx);return '<div class="island-art" style="--top:'+x.colors[0]+';--hill:'+x.colors[1]+'" aria-hidden="true"><span class="num">'+(idx+1)+'</span><span class="state-icon">'+(n===10?'✓':idx*10+1>nextDay()?'🔒':n>0?'✦':'')+'</span><span class="emoji">'+x.icon+'</span></div>'}
function mini(idx){return '<div class="mini-steps" aria-hidden="true">'+Array.from({length:10},(_,i)=>'<i class="'+(state.completed[idx*10+i+1]?'done':unlocked(idx*10+i+1)?'available':'')+'"></i>').join("")+'</div>'}
function islands(){return '<div class="island-grid">'+ISLANDS.map((x,i)=>'<button class="island '+(i===Math.floor((nextDay()-1)/10)&&count()<100?'available-island':'')+'" data-action="island" data-id="'+i+'" aria-label="Остров '+(i+1)+', '+esc(x.name)+', выполнено '+islandCount(i)+' из 10">'+art(i)+'<span class="island-copy"><span class="island-name">'+esc(x.name)+'</span><span class="island-meta">Дни '+(i*10+1)+'–'+(i*10+10)+' · '+islandCount(i)+'/10</span>'+mini(i)+'</span></button>').join("")+'</div>'}
function overview(){let n=count(),d=nextDay(),m=byDay(d);return '<div class="progress-card"><div><b>Восстановлено '+n+' из 100 кристаллов</b><div class="small">'+(n===100?'Вся карта восстановлена!':'Следующая миссия: день '+d+' · '+esc(m.title))+'</div></div><b>'+n+'%</b>'+progressBar(n)+'</div>'}
function home(){return storageNotice()+'<section class="hero" aria-labelledby="hero-title"><div class="hero-copy"><div class="eyebrow">6 класс · 100 спокойных миссий</div><h1 id="hero-title">Экспедиция по русскому языку</h1><p>Путешествуй по десяти островам, собирай кристаллы знаний и шаг за шагом осваивай русский язык. В своём темпе, без таймера и штрафов.</p><div class="button-row">'+btn(count()===100?"Повторить миссии":count()||Object.keys(state.sessions).length?"Продолжить экспедицию":"Начать экспедицию","continue","primary")+btn("Карта островов","map","secondary")+'</div></div><div class="hero-art" aria-hidden="true"><div class="route"></div><div class="isle i1"></div><div class="isle i2"></div><div class="isle i3"></div><div class="isle i4"></div><span class="mark a">А</span><span class="mark b">Б</span><span class="mark c">Я</span><span class="mark d">?</span><span class="wave w1"></span><span class="wave w2"></span><span class="wave w3"></span><span class="wave w4"></span><span class="boat"></span><span class="compass">✧</span></div></section>'+overview()+'<section><div class="section-head"><div><h2>Карта экспедиции</h2><p class="small">Выбирай открытый остров. Каждые десять дней проверяй, как продвигаешься.</p></div>'+btn("Повторить правила","review","secondary")+'</div>'+islands()+'</section>'}
function map(){return '<div class="section-head"><div><h1 class="lesson-title">Карта экспедиции</h1><p>10 островов · 100 миссий · открывай их по очереди.</p></div>'+btn("Продолжить","continue")+'</div>'+overview()+islands()}
function island(idx){let o=ISLANDS[idx],a=MISSIONS.slice(idx*10,idx*10+10);return btn("← К карте","map","plain")+'<section class="card island-header">'+art(idx)+'<div><div class="eyebrow">Остров '+(idx+1)+' · дни '+(idx*10+1)+'–'+(idx*10+10)+'</div><h1 class="lesson-title">'+esc(o.name)+'</h1><p>'+esc(o.description)+'</p><p class="small">Кристаллов: '+islandCount(idx)+' из 10</p>'+progressBar(islandCount(idx),10)+'</div></section><h2 style="margin:20px 0 12px">Миссии острова</h2><div class="mission-grid">'+a.map(m=>{let done=state.completed[m.day],open=unlocked(m.day),session=state.sessions[m.day],st=done?'Пройдено · можно повторить':session?'В процессе':open?'Готов к старту':'Откроется после предыдущей миссии';return '<button class="mission-card '+(done?'done':open?'next':'')+'" data-action="start" data-id="'+m.day+'" '+(!open?'disabled':'')+'><span class="mission-number">'+(done?'✓':m.day)+'</span><span><span class="mission-title">'+esc(m.title)+'</span><span class="mission-state" style="display:block">'+esc(st)+'</span></span><span class="arrow" aria-hidden="true">'+(open?'›':'🔒')+'</span></button>'}).join("")+'</div>'}
function newSession(day){return {day,step:0,index:0,first:{},attempts:{},hinted:{},chosen:{},input:{},memory:{},status:{},support:{},rubric:[false,false,false,false],reflect:"",transfer:false}}
function start(day){if(!unlocked(day))return;state.sessions[day]??=newSession(day);state.lastDay=day;save();navigate("lesson",{day})}
function current(){return state.sessions[route.day]}
function question(s){return byDay(s.day).questions[s.index]}
function hintUsed(s){return Object.keys(s.hinted).length>0}
function normalize(s){return String(s).normalize("NFC").toLocaleLowerCase("ru-RU").replaceAll("ё","е").replace(/[‐‑–—]/g,"-").replace(/\s+/g," ").trim().replace(/[.!?]$/,"").trim()}
function shuffle(a,seed){let b=[...a],v=(seed+1979)>>>0;for(let i=b.length-1;i>0;i--){v=(v*1664525+1013904223)>>>0;let j=v%(i+1);[b[i],b[j]]=[b[j],b[i]]}return b}
function displayOptions(q,s){if(q.type==="S")return ["Да, получилось","Пока нет"];return shuffle(q.type==="O"?q.answers:[...q.answers,...q.options],s.day*127+s.index*51)}
function selection(s){return s.chosen[s.index]||[]}
function checking(m){return m.checkpoint&&m.day!==90}
function completeStep(s){s.step++;save();render(true)}
function recordReview(s,index){s.support[index]=true}
function answerText(q){return q.answers.join(q.type==="O"?" → ":q.type==="M"?"; ":" / ")}
function checkAnswer(q,s,skip=false){
 let selected=selection(s);
 if(skip)return false;
 if(q.type==="T"||q.type==="R")return q.answers.some(a=>normalize(a)===normalize(s.input[s.index]||""));
 if(q.type==="C")return selected.length===1&&selected[0]===q.answers[0];
 if(q.type==="M")return selected.length===q.answers.length&&q.answers.every(a=>selected.includes(a));
 if(q.type==="O")return selected.length===q.answers.length&&q.answers.every((a,i)=>selected[i]===a);
 if(q.type==="S")return selected[0]==="Да, получилось";
 return false
}
function submit(s,skip=false){
 const q=question(s),i=s.index;if(["correct","revealed","self"].includes(s.status[i]))return;
 if(!skip&&((["T","R"].includes(q.type)&&!(s.input[i]||"").trim())||(!["T","R"].includes(q.type)&&!selection(s).length))){s.status[i]="empty";render(false);return}
 if(q.type==="O"&&!skip&&selection(s).length!==q.answers.length){s.status[i]="incomplete";render(false);return}
 const correct=checkAnswer(q,s,skip);
 if(!(i in s.first)){s.first[i]=correct?1:0}
 s.attempts[i]=(s.attempts[i]||0)+1;
 if(q.type==="S"){s.status[i]="self";if(!correct)recordReview(s,i)}
 else if(correct){s.status[i]="correct"}
 else{recordReview(s,i);s.hinted[i]=true;s.status[i]=s.attempts[i]>=2?"revealed":"wrong"}
 save();render(false);
}
function nextQuestion(s){
 if(s.index+1<byDay(s.day).questions.length){s.index++;save();render(true)}
 else{completeStep(s)}
}
function navSteps(s){return '<div class="steps" aria-label="Этапы миссии">'+STEPS.map((t,i)=>'<div class="step '+(i===s.step?'active':i<s.step?'past':'')+'" '+(i===s.step?'aria-current="step"':'')+'><b>'+(i<s.step?'✓':i+1)+'</b><span>'+t+'</span></div>').join("")+'</div>'}
function lesson(day){let s=state.sessions[day],m=byDay(day),isl=ISLANDS[Math.floor((day-1)/10)];if(!s)return '<p>Миссия не начата.</p>'+btn("Начать","start","primary",'data-id="'+day+'"');let common='<div class="lesson-shell"><div class="lesson-top">'+btn("← "+isl.name,"island","plain",'data-id="'+Math.floor((day-1)/10)+'"')+'<span class="small">День '+day+' из 100</span></div><h1 class="lesson-title">'+esc(m.title)+'</h1>'+navSteps(s)+'<section class="lesson-card" aria-labelledby="stage-title">';
 let inner="";
 if(s.step===0){inner='<div class="eyebrow">Шаг 1 · Настройся</div><h2 id="stage-title">Короткая разминка</h2><p class="large-copy">'+esc(m.warm)+'</p><div class="note" style="margin-top:18px">У тебя есть столько времени, сколько нужно. Сделай паузу, если устал.</div><div class="lesson-actions">'+btn("Перейти к правилу","next-step")+'</div>'}
 if(s.step===1){let text=m.day===90?m.rule+"\n"+m.task:m.rule;inner='<div class="eyebrow">Шаг 2 · Пойми</div><h2 id="stage-title">'+(m.day===90?"Напиши текст в тетради":checking(m)?"Подготовься к проверке":"Правило и пример")+'</h2><div class="rule-box"><p class="large-copy">'+esc(text)+'</p></div>'+(checking(m)?'<p class="small">Сначала выбирай свой ответ или «Не знаю». Подсказка откроется после первой попытки.</p>':m.day===90?'<p class="small">Дальше оцени свой собственный текст по пяти признакам. Здесь нет неправильной самооценки.</p>':'<p class="small">Прочитай спокойно. Если нужно, проговори правило своими словами.</p>')+'<div class="lesson-actions">'+btn("Начать задания","next-step")+'</div>'}
 if(s.step===2)inner=renderQuestion(s,m);
 if(s.step===3){inner='<div class="eyebrow">Шаг 4 · Примени</div><h2 id="stage-title">Попробуй в новой ситуации</h2><p class="large-copy">'+esc(m.application)+'</p><div class="note" style="margin-top:18px">Если задание требует записи, используй бумажную тетрадь. В этой игре свободный текст не проверяется по точному совпадению и не отправляется на сервер.</div><div class="lesson-actions">'+btn("Выполнил — к проверке","transfer")+'</div>'}
 if(s.step===4)inner=renderCheck(s,m)
 return common+inner+'</section></div>'
}
function renderQuestion(s,m){let q=question(s),i=s.index,st=s.status[i]||"",frozen=["correct","revealed","self"].includes(st),opts=displayOptions(q,s),sel=selection(s),isMemory=q.type==="R",hidden=!!s.memory[i],fmt=x=>esc(x);
 let lead='<div class="q-counter"><div class="eyebrow">'+(m.day===90?"Самооценка":checking(m)?"Проверка":"Практика")+' · '+(i+1)+' из '+m.questions.length+'</div><div class="q-dots" aria-hidden="true">'+m.questions.map((_,k)=>'<i class="'+(k===i?'now':k<i?'past':'')+'"></i>').join("")+'</div></div>';
 let context=(m.day>=71&&m.day<=80||m.day===96)?'<details class="question-context"><summary><strong>Прочитать исходный текст</strong></summary><p>'+esc(m.day===80?m.rule:m.task)+'</p></details>':"";
 let html=lead+context+'<h2 id="stage-title" class="qtext">'+esc(q.prompt)+'</h2>';
 if(q.type==="T"||q.type==="R"){
  if(isMemory&&!hidden&&!frozen){html+='<div class="memory-card">'+esc(q.answers[0])+'</div><p class="small">Посмотри столько, сколько хочется. Когда будешь готов, скрой слово.</p><div class="lesson-actions">'+btn("Скрыть образец","hide-memory")+'</div>';return html}
  html+=(q.type==="T"?'<p class="small" style="margin:0 0 9px">Запиши нужное слово или сочетание целиком. Если пропуск в слове — пиши это слово, не всю фразу.</p>':'')+'<label class="sr-only" for="answerInput">Твой ответ</label><input id="answerInput" class="answer-box" autocomplete="off" autocapitalize="off" spellcheck="false" value="'+esc(s.input[i]||"")+'" placeholder="Введи свой ответ" '+(frozen?'disabled':'')+'>';
 }else if(q.type==="O"){
  html+='<p class="small">Выбирай плитки в нужном порядке. Нажми «Убрать последний», если хочешь изменить выбор.</p><div class="order-list" aria-label="Твой порядок">'+(sel.length?sel.map((o,k)=>'<span class="token">'+(k+1)+'. '+esc(o)+'</span>').join(""):'<span class="small">Твой порядок появится здесь</span>')+'</div><div class="choice-row">'+opts.map((o,k)=>'<button class="token" data-action="choose" data-id="'+k+'" '+(sel.includes(o)||frozen?'disabled':'')+'>'+esc(o)+'</button>').join("")+'</div><div class="support-bar">'+btn("Убрать последний","undo","secondary",(sel.length&&!frozen?"":"disabled"))+btn("Очистить порядок","clear","plain",(sel.length&&!frozen?"":"disabled"))+'</div>';
 }else{
  if(q.type==="M")html+='<p class="small">Выбери все подходящие варианты.</p>';
  html+='<div class="choice-grid" role="group" aria-label="Варианты ответа">'+opts.map((o,k)=>'<button class="choice '+(q.type==="M"?'multi ':'')+(sel.includes(o)?'selected':'')+'" aria-pressed="'+sel.includes(o)+'" data-action="choose" data-id="'+k+'" '+(frozen?'disabled':'')+'><span class="symbol" aria-hidden="true">✓</span><span>'+esc(o)+'</span></button>').join("")+'</div>';
 }
 let feedback="";
 if(st==="empty")feedback='<strong>Выбери или запиши ответ.</strong>';
 if(st==="incomplete")feedback='<strong>Добавь все плитки в нужном порядке.</strong>';
 if(st==="wrong")feedback='<strong>Попробуй ещё раз.</strong><p>'+esc(q.hint)+'</p>';
 if(st==="revealed")feedback='<strong>Разберёмся вместе.</strong><p>Ответ: <b>'+esc(answerText(q))+'</b>. '+esc(q.hint)+'</p>';
 if(st==="correct")feedback='<strong>Верно!</strong><p>'+esc(q.hint)+'</p>';
 if(st==="self")feedback='<strong>Отметка сохранена.</strong><p>'+esc(q.hint)+'</p>';
 if(!feedback&&s.hinted[i])feedback='<strong>Подсказка</strong><p>'+esc(q.hint)+'</p>';
 if(feedback)html+='<div class="feedback '+(["wrong","revealed","empty","incomplete"].includes(st)?'try':'')+'" role="status" aria-live="polite">'+feedback+'</div>';
 if(st==="revealed"){html+='<div class="lesson-actions">'+btn("Повторить задание","retry","secondary")+btn("Понял — дальше","next-question")+'</div>'}
 else if(frozen){html+='<div class="lesson-actions">'+btn(i+1===m.questions.length?"К применению":"Следующее задание","next-question")+'</div>'}
 else{
  html+='<div class="support-bar">'+(q.type!=="S"&&(!checking(m)||s.attempts[i])?btn("Подсказка","hint","plain"):"")+(q.type!=="S"?btn("Не знаю","skip","plain"):"")+'</div><div class="lesson-actions">'+btn(q.type==="S"?"Сохранить отметку":"Проверить","submit")+'</div>'
 }
 return html
}
function renderCheck(s,m){let choices=[["self","Сам","Я справился самостоятельно."],["help","С подсказкой","Дополнительная опора помогла."],["repeat","Повторю","Пока трудно; вернусь позже."]];
 let html='<div class="eyebrow">Шаг 5 · Проверь себя</div><h2 id="stage-title">Как получилось?</h2><p>Сравни свою работу с условием. Открытые задания могут иметь разные правильные ответы.</p><details class="question-context"><summary><strong>Открыть пример и ключи</strong></summary><p>'+esc(m.key)+'</p></details>';
 if(m.day===1||m.day===100){html+='<h3 style="margin-top:19px">Шкала Т для текста</h3><p class="small">Отметь признаки, которые есть в твоём тексте. Это самооценка, а не автоматическая проверка.</p>'+RUBRIC.map((r,i)=>'<label class="check-row"><input type="checkbox" data-rubric="'+i+'" '+(s.rubric[i]?'checked':'')+'><span>'+esc(r)+'</span></label>').join("")}
 if(m.day===90)html+='<div class="note" style="margin-top:14px">Отмечено признаков текста: '+Object.values(s.first).reduce((a,b)=>a+b,0)+' из 5.</div>';
 html+='<h3 style="margin-top:21px">Моя отметка</h3><div class="reflects" role="group" aria-label="Самооценка">'+choices.map(([id,t,d])=>'<button class="'+(s.reflect===id?'selected':'')+'" data-action="reflect" data-value="'+id+'" aria-pressed="'+(s.reflect===id)+'"><strong>'+t+'</strong><small>'+d+'</small></button>').join("")+'</div><div class="lesson-actions">'+btn("Получить кристалл","finish","primary",s.reflect?"":"disabled")+'</div>';
 return html
}
function finish(s){
 if(!s.reflect)return;const m=byDay(s.day),day=s.day;let result={correct:Object.values(s.first).reduce((a,b)=>a+b,0),total:m.questions.length,quality:runQuality(m),rubric:s.rubric.filter(Boolean).length,reflect:s.reflect};
 if(!state.completed[day])state.completed[day]={reflect:s.reflect};else state.completed[day].reflect=s.reflect;
 if(m.checkpoint&&!state.results[day])state.results[day]=result;
 const needs=Object.keys(s.support).length||s.reflect!=="self";
 if(needs){state.review[day]={day,questions:Object.keys(s.support).map(Number),reflect:s.reflect};}else delete state.review[day];
 delete state.sessions[day];state.lastDay=count()===100?100:nextDay();save();navigate("done",{day,result},true)
}
function done(day,r){let m=byDay(day),n=count(),all=n===100;
 return '<div class="lesson-shell"><section class="lesson-card completion center"><div class="results-gem" aria-hidden="true"><span>✦</span></div><div class="eyebrow">'+(all?'Карта восстановлена':'Миссия завершена')+'</div><h1>'+(all?"Экспедиция завершена!":"Кристалл знаний получен!")+'</h1><p>'+esc(m.title)+' · день '+day+'</p><div class="stats"><div class="stat"><strong>'+n+'/100</strong><span>кристаллов</span></div><div class="stat"><strong>'+islandCount(Math.floor((day-1)/10))+'/10</strong><span>на острове</span></div><div class="stat"><strong>'+(r.reflect==="self"?"Сам":r.reflect==="help"?"Опора":"Повтор")+'</strong><span>твоя отметка</span></div></div>'+progressBar(n)+(m.checkpoint?'<div class="note" style="margin-top:17px;text-align:left">'+(day===90?'Самооценка текста: <b>'+r.correct+' из 5</b> признаков.':'Верных первых ответов в этом прохождении: <b>'+r.correct+' из '+r.total+'</b>.')+(day===1||day===100?'<br>Шкала Т: '+r.rubric+' из 4.':'')+'<br>Это результат учебных заданий, не школьная отметка и не диагноз.</div>':'')+'<p style="margin-top:20px">Можно отдохнуть. Следующее занятие откроется сразу, когда захочешь продолжить.</p><div class="lesson-actions" style="justify-content:center">'+btn("К карте","map","secondary")+(all?btn("Мой прогресс","progress"):btn("Следующая миссия","start","primary",'data-id="'+nextDay()+'"'))+'</div></section></div>'
}
function review(){let entries=Object.values(state.review).sort((a,b)=>a.day-b.day);return '<div class="section-head"><div><h1 class="lesson-title">Мой список повторения</h1><p>Здесь сохраняются правила, когда понадобилась подсказка или захотелось вернуться к заданию.</p></div></div><section class="section-panel">'+(entries.length?'<div class="review-list">'+entries.map(e=>{let m=byDay(e.day);return '<div class="review-item"><div><div class="eyebrow">День '+e.day+'</div><div class="review-title">'+esc(m.title)+'</div><p>'+esc(e.questions.length?"Задания для повторения: "+e.questions.map(x=>x+1).join(", "):"Ты отметил, что хочешь повторить.")+'</p></div>'+btn("Повторить миссию","start","secondary",'data-id="'+e.day+'"')+'</div>'}).join("")+'</div>':'<div class="empty"><div style="font-size:38px">📒</div><h3>Список пока пуст</h3><p>Завершай миссии. Трудные задания появятся здесь, чтобы можно было спокойно потренироваться.</p><div style="margin-top:15px">'+btn("Продолжить","continue")+'</div></div>')+'</section>'}
function progress(){let n=count(),r=state.results;let first=r[1],last=r[100];let b=[1,10,20,30,40,50,60,70,80,90,100];return '<h1 class="lesson-title">Мой прогресс</h1><p>Только твои результаты. Никаких рейтингов или сравнений с другими.</p>'+overview()+'<div class="stats"><div class="stat"><strong>'+n+'</strong><span>миссий пройдено</span></div><div class="stat"><strong>'+ISLANDS.filter((_,i)=>islandCount(i)===10).length+'/10</strong><span>островов завершено</span></div><div class="stat"><strong>'+Object.keys(state.review).length+'</strong><span>правил для повторения</span></div></div><section class="section-panel"><h2>Моя точка отсчёта и финиш</h2><p class="small">Сравниваем именно первые ответы в сопоставимых заданиях. Текст — отдельно.</p><div class="stats"><div class="stat"><span>День 1</span><strong>'+(first?first.correct+'/6':'—')+'</strong><span>'+(first?'Текст: '+first.rubric+'/4':'Ещё не выполнен')+'</span></div><div class="stat"><span>День 100</span><strong>'+(last?last.correct+'/6':'—')+'</strong><span>'+(last?'Текст: '+last.rubric+'/4':'Ещё не выполнен')+'</span></div><div class="stat"><span>Разница</span><strong>'+(first&&last?((last.correct-first.correct>0?"+":"")+(last.correct-first.correct)):'—')+'</strong><span>изменение по 6 пунктам</span></div></div><p class="small">Результат относится к этим учебным заданиям; он не позволяет делать вывод о диагнозе, состоянии мозга или общей успеваемости.</p></section><section class="section-panel" style="margin-top:16px"><h2>Контрольные точки</h2>'+b.map(d=>'<div class="score-row"><span>День '+d+' · '+esc(byDay(d).title)+'</span><b>'+ (r[d]?r[d].correct+'/'+r[d].total+(d===90?' признаков':''):'—')+'</b></div>').join("")+'</section><p class="small" style="margin:17px 0">Прогресс хранится только в этом браузере. Переход на другое устройство или очистка данных может его сбросить.</p><div class="button-row">'+btn("Сохранить копию прогресса","export","secondary")+btn("Загрузить копию","import","secondary")+btn("Начать заново","reset-confirm","plain danger")+'</div><input type="file" accept="application/json,.json" id="importFile" hidden>'}
function about(){return '<section class="section-panel about"><h1 class="lesson-title">О программе</h1><p>«НейроФрёбель: экспедиция по русскому языку» — игровая адаптация 100 ежедневных занятий для ученика 6-го класса. Рекомендуем 15–20 минут в день, но здесь нет таймера или штрафов за паузу. Разминки, правила, практика, применение и самопроверка помогают организовать самостоятельную учебную работу.</p><p>Письменные задания выполняй в бумажной тетради. Для творческих работ используй примеры и критерии; точное совпадение с ответом не требуется.</p><p>Это рабочая педагогическая разработка проекта «НейроФрёбель», не прошедшая индивидуальную апробацию. Она не является медицинской диагностикой, лечением или индивидуальным курсом нейропсихологической коррекции.</p><h3>Сохранение и приватность</h3><p>В игре не требуется учётная запись, имя, адрес или иные персональные данные. Нет аналитики, чата, рекламы и внешних запросов. Прогресс хранится локально в браузере. Резервную копию можно скачать из раздела «Прогресс».</p>'+btn("К экспедиции","home")+'</section>'}
function render(focus=false){let html;switch(route.name){case"map":html=map();break;case"island":html=island(route.id);break;case"lesson":html=lesson(route.day);break;case"done":html=done(route.day,route.result);break;case"review":html=review();break;case"progress":html=progress();break;case"about":html=about();break;default:html=home()}
 view.innerHTML=html;document.getElementById("topCount").textContent=count()+" / 100";document.querySelectorAll("[data-nav]").forEach(b=>{let active=b.dataset.nav===route.name||(b.dataset.nav==="map"&&["island","lesson","done"].includes(route.name));if(active)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")});if(focus)focusMain()
}
function showReset(){dialog=document.createElement("div");dialog.className="modal";dialog.innerHTML='<div role="dialog" aria-modal="true" aria-labelledby="reset-title"><h2 id="reset-title">Начать экспедицию заново?</h2><p>Все локальные кристаллы, результаты и отметки будут удалены. Сначала можно сохранить копию прогресса.</p><div class="lesson-actions">'+btn("Отмена","cancel-dialog","secondary")+btn("Сбросить прогресс","reset","primary")+'</div></div>';document.body.append(dialog);dialog.querySelector("button").focus()}
function closeDialog(){dialog?.remove();dialog=null}
function exportState(){let b=new Blob([JSON.stringify(state,null,2)],{type:"application/json"}),url=URL.createObjectURL(b),a=document.createElement("a");a.href=url;a.download="НейроФрёбель_прогресс.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function importState(d){if(!d||d.version!==VERSION||!d.completed||!d.results||!d.review||!d.sessions)throw Error("Неподходящий файл");for(const k of [...Object.keys(d.completed),...Object.keys(d.sessions),...Object.keys(d.review)])if(!/^\d+$/.test(k)||Number(k)<1||Number(k)>100)throw Error("Некорректные номера");state=d;save();navigate("progress");}
document.addEventListener("click",e=>{let b=e.target.closest("[data-action]");if(!b||b.disabled)return;let a=b.dataset.action,id=Number(b.dataset.id),s=route.name==="lesson"?current():null;
 switch(a){
 case"home":case"map":case"review":case"progress":case"about":navigate(a);break;
 case"island":navigate("island",{id});break;
 case"continue":if(count()===100){navigate("map");break}start(nextDay());break;
 case"start":start(id);break;
 case"next-step":if(s)completeStep(s);break;
 case"hide-memory":s.memory[s.index]=true;save();render(false);document.getElementById("answerInput")?.focus();break;
 case"choose":{let q=question(s),options=displayOptions(q,s),o=options[id];if(o===undefined)return;let items=selection(s);if(q.type==="M")s.chosen[s.index]=items.includes(o)?items.filter(x=>x!==o):[...items,o];else if(q.type==="O")s.chosen[s.index]=items.includes(o)?items:[...items,o];else s.chosen[s.index]=[o];if(["empty","incomplete"].includes(s.status[s.index]))s.status[s.index]="";save();render(false);let target=[...view.querySelectorAll('[data-action="choose"]')].find(x=>Number(x.dataset.id)===id&&!x.disabled);target?.focus({preventScroll:true});break}
 case"undo":s.chosen[s.index]=selection(s).slice(0,-1);save();render(false);break;
 case"clear":s.chosen[s.index]=[];save();render(false);break;
 case"submit":if(s)submit(s);break;
 case"skip":if(s)submit(s,true);break;
 case"hint":s.hinted[s.index]=true;recordReview(s,s.index);save();render(false);break;
 case"retry":s.status[s.index]="";s.chosen[s.index]=[];s.input[s.index]="";save();render(false);break;
 case"next-question":nextQuestion(s);break;
 case"transfer":s.transfer=true;completeStep(s);break;
 case"reflect":s.reflect=b.dataset.value;save();render(false);view.querySelector('[data-value="'+s.reflect+'"]')?.focus({preventScroll:true});break;
 case"finish":finish(s);break;
 case"export":exportState();break;
 case"import":document.getElementById("importFile")?.click();break;
 case"reset-confirm":showReset();break;
 case"cancel-dialog":closeDialog();break;
 case"reset":closeDialog();state=blankState();save();navigate("home");break;
 }
});
document.addEventListener("input",e=>{if(e.target.id==="answerInput"&&route.name==="lesson"){let s=current();s.input[s.index]=e.target.value;save()}});
document.addEventListener("change",async e=>{if(e.target.matches("[data-rubric]")&&route.name==="lesson"){let s=current();s.rubric[Number(e.target.dataset.rubric)]=e.target.checked;save()}if(e.target.id==="importFile"&&e.target.files[0]){try{let parsed=JSON.parse(await e.target.files[0].text());if(confirm("Заменить текущий прогресс данными из выбранной копии?"))importState(parsed)}catch(x){alert("Не удалось прочитать файл прогресса. Используй копию, созданную этой игрой.")}finally{e.target.value=""}}});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="answerInput"&&route.name==="lesson"){e.preventDefault();submit(current())}if(e.key==="Escape"&&dialog)closeDialog()});
render(false);
