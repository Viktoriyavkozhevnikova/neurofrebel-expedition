from pathlib import Path
import json, re
p=Path(__file__).parent
source=p/'lessons.txt'
lessons=[l.split('|') for l in source.read_text().splitlines()]
assert len(lessons)==100
names=['Внимание и порядок','Мастерская слова','Лабиринт приставок','Город имён','Река действий','Мост чисел и местоимений','Площадь предложений','Библиотека смыслов','Мастерская автора','Маршрут самостоятельности']
icons=['🧭','🧩','🗝️','🏛️','⛵','🌉','📜','📚','✒️','🏔️']
sub=['Внимание, память и порядок действий','Корень и проверка слов','Приставки и чередования','Существительные и прилагательные','Глаголы и их написание','Числительные и местоимения','Граница мысли и знаки','Читаю, понимаю, пересказываю','Пишу связный текст','Применяю правила самостоятельно']
colors=[['#d3eee6','#77b9a1'],['#e6efd9','#98b58d'],['#d1e9eb','#77b6b6'],['#e6e8f3','#9caabf'],['#d0e9ec','#80b5ba'],['#e7eed9','#a6c082'],['#e2ecf0','#8eb2c1'],['#e2ebd9','#97bb90'],['#e9ece1','#b4c1a0'],['#d9eee6','#7fb3a5']]
islands=[dict(name=n,icon=icons[i],description=sub[i],colors=colors[i]) for i,n in enumerate(names)]
raw=(p/'questions.txt').read_text().splitlines()
assert len(raw)==100
allq=[]
for i,line in enumerate(raw,1):
 d,body=line.split('|',1);assert int(d)==i
 qs=[]
 for q in body.split(';;'):
  typ,ask,answer,opts,hint=q.split('~')
  assert typ in 'TCMORS'
  answers=answer.split('^')
  options=opts.split('^') if opts else []
  assert len(set(answers))==len(answers)
  if typ in 'CM':assert not set(answers)&set(options),(i,q)
  qs.append(dict(type=typ,prompt=ask,answers=answers,options=options,hint=hint))
 title,warm,rule,task,application,key=lessons[i-1]
 # Opening/closing exercises: instruction in an equivalent condition, no hint before first response.
 if i==1:warm='Подготовься и устройся удобно. Сегодня важны твои первые ответы. Можно не знать ответ: отметь «Не знаю». Не заглядывай в правила.'
 if i==100:warm='Устройся удобно, как в день 1. Выполни задания в том же спокойном темпе, не открывая памятки. Сохраняем именно первые ответы.'
 if i==55:task='Выбери подходящий вариант для девочек, окон и книг. Затем найди сочетание с собирательным числительным для слова «сутки».'
 if i==55:key='Две девочки; оба окна; обе книги; трое суток. Пример: оба друга, обе ручки.'
 application=application.replace('по шкале Т (см. инструкцию)','по шкале Т на следующем шаге')
 a=dict(day=i,title=title,warm=warm,rule=rule,task=task,application=application,key=key,questions=qs,checkpoint=i in [1,100,10,20,30,40,50,60,70,80,90])
 allq.append(a)
data='const ISLANDS='+json.dumps(islands,ensure_ascii=False,separators=(',',':'))+';\nconst MISSIONS='+json.dumps(allq,ensure_ascii=False,separators=(',',':'))+';'
(p/'data.js').write_text(data)
template=(p/'index.template.html').read_text()
html=template.replace('/*STYLE*/',(p/'style.css').read_text()).replace('/*DATA*/',data.replace('</script','<\\/script')).replace('/*APP*/',(p/'app.js').read_text().replace('</script','<\\/script'))
(p/'index.html').write_text(html)
print(f'Built: {len(allq)} missions, {sum(len(m["questions"]) for m in allq)} questions; {len(html.encode())} bytes')
