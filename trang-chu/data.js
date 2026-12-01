(function(){var A='../assets/',D={"F": ["16c8490be1a8c4194c2f6fbb746f8756.jpg", "5c5ac96f664b89b3ea9d69cb78261a16.jpg", "5ccc5f1eba204689d29cab1ca23b75d3.jpg", "631fcd616266b407128df9aeae24b767.jpg", "72522630fc570f79ae7ae5f3d143431b.jpg", "7439492e19f20ae0572fa1760e895da7.jpg", "7da87b67ec8a3af3434618a295d12d60.jpg", "921ea8850e83b7526b621b7a813fc877.jpg", "a6adbe92d0b499428bfd114435888259.jpg", "a829a97bc5bf86de9c2bbb665c75a9bf.jpg", "a97c1b3d7be3c6d95e61bd0b2855e804.jpg", "c1a2df5452060965f63b33fc377561e2.jpg", "c6ac218ed98ff8ba15c7bae23975c0f5.jpg", "dcec9a696ae27d2ed8b2f951a58d366c.jpg", "fc6310318c564ba1a2607d6371309344.jpg", "597143de1f66126b289f587ccbc43765.jpg"], "T": ["0f1e47ad0b238573b37218b004f69948.jpg", "102271d5485b85e72f50b8159073364e.jpg", "10617365b0e40b4e8b077c16f690e006.jpg", "1cc340fc417c1a6a7bc50472e1802ffb.jpg", "354f57c6dd62548587ab7f091cc568d6.jpg", "5f4be06dd945a583ed51fffc921098d0.jpg", "6dc4f17db07dd9e5ae40fa6247072ba7.jpg", "7b9f863119bbe3622c6caf1a000bb0f3.jpg", "7c19c1dc051dd7ccfbc9cb01fc8ddd8e.jpg", "83728b2357783c4294a8f892ef6d726b.jpg", "94792fc1ed605dcc908c78bfdff89a06.jpg", "9759303fced6c9aea01d75e3f173a4e2.jpg", "9cbaa8b9a9ee5896d80ffb0a352b9648.jpg", "a1f3ae76c0e941771a60264b5f9ad7ca.jpg", "a6e6d96a74270b543188fe662e2da74c.jpg", "c4d880a47144628dddeca20751a00b27.jpg", "d028171cc4c4dbc603a7aa8f5d9eb253.jpg", "da0f81fbee26cb739360c1e38d8e81f2.jpg", "e1abfc6355c969aa461912b0762fc21c.jpg", "e5f5ae347a7db2e71eb675a6f4fecdf8.jpg", "f667e2dae0ba6ae82cb198953672d27b.jpg", "fc44abbf2bb71e004f640cfbc77624ea.jpg"], "G": ["afb6a410ccba2312b66e45dac5787cc2.jpg", "097625a7ddd1a420322dab6b1363eb45.jpg", "952d0804e11e6cc0c0aff410cfe8eec3.jpg", "3e13deabd20ee8b6c7dd2fed01ec5a9d.jpg", "e43a1c9bb756ed71f389cad4714e2ea2.jpg"]};
var fb=document.getElementById('fbs');fb.innerHTML=D.F.map(function(f,i){return '<a href="'+A+f+'"'+(i>=8?' hidden':'')+'><img src="'+A+f+'" alt="Phản hồi học viên LEC" loading="lazy"></a>'}).join('');
document.getElementById('fbm').onclick=function(){fb.querySelectorAll('a[hidden]').forEach(function(a){a.hidden=false});this.remove()};
var tc=document.getElementById('tchs');if(tc)tc.innerHTML=D.T.map(function(f,i){return '<img src="'+A+f+'" alt="Giáo viên Lucina English Class" loading="lazy"'+(i>=8?' hidden':'')+'>'}).join('');
var tmb=document.getElementById('tm');if(tmb)tmb.onclick=function(){tc.querySelectorAll('img[hidden]').forEach(function(a){a.hidden=false});this.remove()};
document.getElementById('gal').innerHTML=D.G.map(function(f,i){return '<img src="'+A+f+'" alt="Hoạt động Lucina English Class" loading="lazy"'+(i===0?' class="w"':'')+'>'}).join('');
var lb=document.getElementById('lb'),li=lb.querySelector('img');
document.addEventListener('click',function(e){var a=e.target.closest('.fb a');if(a){e.preventDefault();li.src=a.href;lb.classList.add('on')}else if(e.target.closest('.lb'))lb.classList.remove('on')});
addEventListener('keydown',function(e){if(e.key==='Escape')lb.classList.remove('on')});
var io='IntersectionObserver' in window?new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.12}):null;
document.querySelectorAll('.rv').forEach(function(el){io?io.observe(el):el.classList.add('in')});
/* tracking + form -> LEC sheet (kênh: trang-chinh) */
var API='https://script.google.com/macros/s/AKfycbyxXfof9UydVQtVo5PqzDZmkCqo0l1NtgxZ1pJbP7dhLtLbmv2dUHMa3fWDbkyAVU1O5w/exec';
var q=new URLSearchParams(location.search),ref='';try{ref=new URL(document.referrer).hostname}catch(e){}
if(/lucinaenglishclass\.com$/.test(ref))ref='';
var uid=function(){return (crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2))};
var vid;try{vid=localStorage.getItem('lec_vid')||uid();localStorage.setItem('lec_vid',vid)}catch(e){vid=uid()}
var visit={source:(q.get('utm_source')||'').slice(0,100),medium:'site:trang-chinh',campaign:(q.get('utm_campaign')||'').slice(0,150),referrer:ref,click:q.has('fbclid')?'facebook':q.has('ttclid')?'tiktok':q.has('gclid')?'google':''};
var post=function(b){return fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(b),redirect:'follow',keepalive:true})};
try{post(Object.assign({action:'visits',id:uid(),vid:vid},visit)).catch(function(){})}catch(e){}
var f=document.getElementById('lf'),m=document.getElementById('lm');
f.addEventListener('submit',function(e){e.preventDefault();var d=Object.fromEntries(new FormData(f));
 m.className='msg';if(!d.name.trim()||!/^[0-9+ .]{9,15}$/.test(d.phone.trim())){m.className='msg er';m.textContent='Bạn điền họ tên và số điện thoại hợp lệ giúp LEC nhé.';return}
 var btn=f.querySelector('button');btn.disabled=true;btn.textContent='Đang gửi…';
 post({action:'leads',id:uid(),vid:vid,mode:'tu-van',name:d.name.trim(),phone:d.phone.trim(),email:(d.email||'').trim(),course:'[Trang chính] '+d.course+(d.note?' · '+d.note.slice(0,200):''),visit:visit})
 .then(function(r){return r.json()}).then(function(j){if(j&&j.ok===false)throw new Error(j.error);m.className='msg ok';m.textContent='Cảm ơn bạn! LEC sẽ liên hệ qua Zalo/điện thoại trong thời gian sớm nhất.';f.reset()})
 .catch(function(){m.className='msg er';m.innerHTML='Chưa gửi được. Bạn nhắn Zalo <a href="https://zalo.me/0877986766">0877 986 766</a> giúp LEC nhé.'})
 .finally(function(){btn.disabled=false;btn.textContent='Gửi đăng ký tư vấn'})});
})();