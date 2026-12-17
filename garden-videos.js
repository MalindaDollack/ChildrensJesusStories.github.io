(function(root){
'use strict';
// Alberta local time, including historical or future offset changes.
function localStamp(now){try{var p=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Edmonton',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now);var o={};p.forEach(function(x){o[x.type]=x.value;});return o.year+'-'+o.month+'-'+o.day+'T'+(o.hour==='24'?'00':o.hour)+':'+o.minute;}catch(e){return new Date(+now-7*3600000).toISOString().slice(0,16);}}
function readingDay(now){var stamp=localStamp(now);var day=stamp.slice(0,10);return stamp.slice(11)>='06:00'?day:new Date(Date.parse(day+'T00:00:00Z')-86400000).toISOString().slice(0,10);}
function release(x){return x.date+'T'+(x.time||'06:00');}
function selectReadings(items,now){var day=readingDay(now),stamp=localStamp(now);var available=items.filter(function(x){return release(x)<=stamp;}).sort(function(a,b){return release(b).localeCompare(release(a));});var current=available.filter(function(x){return x.date===day;});return {day:day,today:current[0]||null,past:available.filter(function(x){return x!==current[0];})};}
root.GardenReadingClock={readingDay:readingDay,selectReadings:selectReadings};
if(typeof document==='undefined')return;
var data=root.GARDEN_VIDEO_DATA||{readings:[]};
function el(tag,text,cls){var e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;}
function choices(item,parent,key){
 if(Array.isArray(item.parts)){item.parts.forEach(function(part,i){var section=el('section',null,'garden-video-card');section.appendChild(el('h3',part.title));choices(part,section,key+'-part-'+(i+1));parent.appendChild(section);});return;}
 var links=el('div',null,'video-links');
 if(item.video){
  var screen=el('div',null,'video-screen');screen.id='video-screen-'+key;
  var v=el('video');v.controls=true;v.playsInline=true;v.preload='none';v.src=item.video;
  if(item.poster)v.poster=item.poster;
  v.setAttribute('aria-label',item.title);screen.appendChild(v);parent.appendChild(screen);
  var a=el('a','Video');a.href=item.video;links.appendChild(a);
 }else{var pending=el('span','Video — coming soon');pending.setAttribute('aria-disabled','true');links.appendChild(pending);}
 parent.appendChild(links);
}
// A file named today.mp4 in the website root takes priority over dated readings.
// Use a fresh URL per page load so replacing the file does not show a cached video.
var todayVideoUrl='today.mp4?v='+Date.now();
var todayVideoAvailable=false;
var lastDay='';
function render(){var selected=selectReadings(data.readings,new Date());var key=selected.day+'|'+(selected.today?release(selected.today):'');if(key===lastDay)return;lastDay=key;
 if(todayVideoAvailable&&selected.day<'2026-12-01')selected.today={title:"Today’s Bible Reading",video:todayVideoUrl,youtube:null};
 var today=document.getElementById('today-reading');if(today){today.textContent='';var title=el('h3',selected.today?selected.today.title:'Today’s reading is coming soon.');today.appendChild(title);choices(selected.today||{},today,'today');}
 var archive=document.getElementById('past-readings');if(archive){archive.textContent='';selected.past.forEach(function(item,i){var card=el('article',null,'garden-video-card');card.appendChild(el('h2',item.title));choices(item,card,'past-'+i);archive.appendChild(card);});if(!selected.past.length)archive.appendChild(el('p','Past readings will appear here.'));}
}
var sarah=document.querySelector('[data-video-key="sarah-intro"]');if(sarah&&data.sarahIntro){sarah.textContent='';sarah.appendChild(el('h3',data.sarahIntro.title));var v=el('video');v.controls=true;v.playsInline=true;v.preload='none';v.src=data.sarahIntro.video;if(data.sarahIntro.poster)v.poster=data.sarahIntro.poster;v.setAttribute('aria-label',data.sarahIntro.title);sarah.appendChild(v);var links=el('div',null,'video-links');var a=el('a','Video');a.href=data.sarahIntro.video;links.appendChild(a);sarah.appendChild(links);}
// Check whether today.mp4 has been uploaded. If not, keep the existing reading.
function checkTodayVideo(){
 var xhr=new XMLHttpRequest();
 xhr.open('HEAD',todayVideoUrl,true);
 xhr.onload=function(){var found=xhr.status>=200&&xhr.status<300;if(found!==todayVideoAvailable){todayVideoAvailable=found;lastDay='';render();}};
 xhr.onerror=function(){if(todayVideoAvailable){todayVideoAvailable=false;lastDay='';render();}};
 xhr.send();
}
checkTodayVideo();
render();setInterval(render,1000);document.addEventListener('visibilitychange',render);window.addEventListener('pageshow',render);
})(typeof window!=='undefined'?window:globalThis);