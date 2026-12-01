/* LEC · Kho tài liệu tặng + khung nhập thông tin (dùng chung cho trang chủ và trang /tai-lieu/)
   Thêm / sửa tài liệu trong mảng LEC_DOCS bên dưới.
   post: link bài viết Facebook để khách bình luận nhận tài liệu (bỏ trống = fanpage Lucina English Class).
   lock:true = tạm khóa (hiện mờ + ổ khóa, không bấm được). Xóa lock:true khi đã đẩy tài liệu vào. */
var LEC_DOCS=[
 {cat:'Phát âm',icon:'🔤',title:'Bộ luyện 44 âm IPA có video khẩu hình',desc:'Nguyên âm, phụ âm theo cặp, nghe và chọn từ đúng. Có video khẩu hình từng âm.',type:'Web luyện tập',url:'https://e4b.lucinaenglishclass.com/thuc-hanh/chang-0/',lock:true},
 {cat:'Mất gốc',icon:'🌱',title:'Pre-A1: 49 bài xây lại nền tảng',desc:'Bảng chữ cái, số đếm, đại từ, mẫu câu cơ bản. Mỗi bài có audio và bài luyện.',type:'Web luyện tập',url:'https://e4b.lucinaenglishclass.com/thuc-hanh/a0/',lock:true},
 {cat:'Giao tiếp',icon:'👋',title:'Nice to Meet You: chào hỏi & giới thiệu tên',desc:'Bài thực hành E4B Chặng 1 · Lesson 1: từ, cụm từ, câu, luyện nghe, kiểm tra và trò chơi.',type:'Web luyện tập',url:'https://thuchanh.lucinaenglishclass.com/c1/bai-01/',lock:true},
 {cat:'Lộ trình',icon:'🗺️',title:'Hành trình học E4B trong 80 giây',desc:'Xem cách học trên E4B: lớp học, bài học, Cô Lucy dạy từng câu, web thực hành.',type:'Video + trang',url:'https://e4b.lucinaenglishclass.com/cach-hoc/',lock:true}
];
(function(){
var FANPAGE='https://www.facebook.com/lucinaenglishclass';
var API='https://script.google.com/macros/s/AKfycbyxXfof9UydVQtVo5PqzDZmkCqo0l1NtgxZ1pJbP7dhLtLbmv2dUHMa3fWDbkyAVU1O5w/exec';
var css='.tl-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}@media (max-width:960px){.tl-grid{grid-template-columns:1fr 1fr}}@media (max-width:600px){.tl-grid{grid-template-columns:1fr}}'+
'.tlc{display:flex;flex-direction:column;background:#fff;border:1px solid #E9E0F3;border-radius:22px;overflow:hidden;cursor:pointer;transition:transform .2s,box-shadow .2s;text-align:left;font:inherit;color:inherit;padding:0}'+
'.tlc:hover{transform:translateY(-4px);box-shadow:0 24px 46px rgba(59,2,96,.12)}'+
'.tlc .cv{position:relative;aspect-ratio:16/10;background:linear-gradient(135deg,#3B0260,#5D0390 60%,#8B2BC4);display:flex;align-items:flex-end;padding:18px;color:#fff;overflow:hidden}'+
'.tlc .cv::after{content:"";position:absolute;right:-60px;top:-60px;width:200px;height:200px;border-radius:50%;background:rgba(247,148,29,.35)}'+
'.tlc .cv b{position:relative;z-index:1;font-size:22px;line-height:1.25;font-weight:900;text-wrap:balance}'+
'.tlc .cv i{position:absolute;top:16px;left:16px;z-index:1;font-style:normal;background:rgba(255,255,255,.95);color:#5D0390;border-radius:999px;padding:4px 11px;font-size:12.5px;font-weight:800}'+
'.tlc .cv em{position:absolute;top:12px;right:16px;z-index:1;font-style:normal;font-size:34px}'+
'.tlc .bd{padding:18px 20px 20px;display:flex;flex-direction:column;flex:1}.tlc p{margin:0;color:#5A5270;font-size:15px}'+
'.tlc .ft{margin-top:auto;padding-top:16px;display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:14.5px}.tlc .ft span{color:#5A5270;font-weight:600;font-size:13.5px}.tlc .ft b{color:#E2580B}'+
'.tlc[hidden]{display:none}'+
'.tlc.lk{cursor:not-allowed;position:relative}.tlc.lk:hover{transform:none;box-shadow:none}.tlc.lk .cv,.tlc.lk .bd{filter:grayscale(1);opacity:.45}'+
'.tlc .lkb{position:absolute;left:50%;top:31%;transform:translate(-50%,-50%);z-index:3;display:flex;align-items:center;gap:8px;background:#fff;color:#3B0260;border-radius:999px;padding:10px 18px;font-weight:900;font-size:15px;box-shadow:0 10px 24px rgba(20,10,40,.25)}'+
'.tlc.lk .ft b{color:#5A5270}'+
'.tl-ov{position:fixed;inset:0;z-index:80;background:rgba(20,10,40,.55);backdrop-filter:blur(3px);display:none;align-items:center;justify-content:center;padding:18px}.tl-ov.on{display:flex}'+
'.tl-gate{width:100%;max-width:460px;max-height:96vh;overflow:auto;background:#fff;border-radius:24px;box-shadow:0 40px 80px rgba(0,0,0,.3);animation:tlpop .22s ease}@keyframes tlpop{from{transform:translateY(14px) scale(.98);opacity:0}}'+
'.tl-gh{background:linear-gradient(135deg,#3B0260,#5D0390);color:#fff;padding:18px 20px;display:flex;gap:14px;align-items:center;position:relative}'+
'.tl-gh .lk{width:44px;height:44px;flex:none;border-radius:14px;background:rgba(255,255,255,.16);display:flex;align-items:center;justify-content:center}'+
'.tl-gh b{display:block;font-size:18px;line-height:1.3}.tl-gh small{display:block;color:#E3D3F5;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:300px}'+
'.tl-gh .x{position:absolute;right:12px;top:12px;background:none;border:0;color:#fff;font-size:22px;cursor:pointer;opacity:.8}'+
'.tl-gb{padding:20px 22px 22px}.tl-gb p{margin:0 0 6px;color:#5A5270;font-size:15px}'+
'.tl-gb label{display:block;font-size:12.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#3B0260;margin:12px 0 6px}'+
'.tl-gb input,.tl-gb select{width:100%;font:inherit;font-size:16px;border:1.5px solid #E9E0F3;border-radius:14px;padding:13px 15px;background:#FCFAFE;color:#1A1230}'+
'.tl-gb input:focus,.tl-gb select:focus{outline:none;border-color:#5D0390;background:#fff;box-shadow:0 0 0 4px rgba(93,3,144,.1)}'+
'.tl-gb button[type=submit]{margin-top:18px;width:100%;min-height:54px;border:0;border-radius:999px;background:#F7941D;color:#2A1300;font:inherit;font-weight:900;font-size:17px;cursor:pointer;box-shadow:0 12px 24px rgba(247,148,29,.35)}'+
'.tl-er{display:none;margin-top:12px;background:#FDECEC;color:#B42318;border-radius:12px;padding:10px 12px;font-weight:700;font-size:14.5px}'+
'.tl-step{display:flex;gap:12px;align-items:flex-start;background:#FFF4E6;border:1.5px dashed #F7941D;border-radius:16px;padding:12px 14px;margin:12px 0 4px}.tl-step b.n{flex:none;width:28px;height:28px;border-radius:50%;background:#E2580B;color:#fff;display:flex;align-items:center;justify-content:center;font-size:14px}.tl-step div{font-size:14.5px;line-height:1.5;color:#3A2E52}.tl-step a{display:inline-block;margin-top:8px;background:#1877F2;color:#fff;font-weight:800;text-decoration:none;border-radius:999px;padding:8px 14px;font-size:14px}.tl-hint{font-size:12.5px;color:#5A5270;margin-top:6px;line-height:1.45;text-transform:none;letter-spacing:0;font-weight:500}'+
'.tl-pv{display:flex;gap:8px;margin-top:14px;color:#5A5270;font-size:13px;line-height:1.5}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
var ov=document.createElement('div');ov.className='tl-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
ov.innerHTML='<form class="tl-gate" novalidate><div class="tl-gh"><span class="lk"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></span><div><b>Nhập thông tin để xem tài liệu</b><small class="tl-d"></small></div><button type="button" class="x" aria-label="Đóng">×</button></div>'+
'<div class="tl-gb"><div class="tl-step"><b class="n">1</b><div><b>Bình luận "Nhận tài liệu"</b> dưới bài viết của Cô Lucy trên Facebook.<br><a class="tl-post" href="#" target="_blank" rel="noopener">Mở bài viết để bình luận ↗</a></div></div>'+
'<div class="tl-step" style="background:#F6F0FC;border-color:#C9A6E6"><b class="n" style="background:#5D0390">2</b><div><b>Dán link bình luận của bạn</b> và điền thông tin bên dưới để mở tài liệu.</div></div>'+
'<label>Link bình luận của bạn<input name="fb" type="url" inputmode="url" placeholder="https://www.facebook.com/..." required><div class="tl-hint">Cách lấy link: bấm vào thời gian bên dưới bình luận của bạn (vd: "2 phút") rồi sao chép địa chỉ, hoặc nhấn giữ bình luận → Sao chép liên kết.</div></label>'+
'<label>Họ và tên<input name="name" autocomplete="name" required></label>'+
'<label>Email<input name="email" type="email" autocomplete="email" inputmode="email" required></label>'+
'<label>Số điện thoại (Zalo)<input name="phone" type="tel" autocomplete="tel" inputmode="tel" required></label>'+
'<label>Bạn học tiếng Anh để làm gì?<select name="goal" required><option value="">Chọn mục tiêu</option><option>Giao tiếp đời sống, du lịch</option><option>Công việc, phỏng vấn, thăng tiến</option><option>Định cư, du học</option><option>Sửa phát âm</option><option>Mất gốc, học lại từ đầu</option></select></label>'+
'<button type="submit">📖 Xem tài liệu ngay</button><div class="tl-er" role="alert"></div>'+
'<div class="tl-pv"><span>🛡️</span><span>LEC chỉ dùng thông tin này để gửi tài liệu và tư vấn, không chia sẻ cho bên thứ ba.</span></div></div></form>';
document.body.appendChild(ov);
var gf=ov.querySelector('form'),er=ov.querySelector('.tl-er'),cur=null;
var q=new URLSearchParams(location.search),ref='';try{ref=new URL(document.referrer).hostname}catch(e){}if(/lucinaenglishclass\.com$/.test(ref))ref='';
var uid=function(){return crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2)};
var ls=function(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}};
var vid=ls('lec_vid')||uid();ls('lec_vid',vid);
var visit={source:(q.get('utm_source')||'').slice(0,100),medium:'site:trang-chinh',campaign:'tai-lieu',referrer:ref,click:q.has('fbclid')?'facebook':q.has('ttclid')?'tiktok':q.has('gclid')?'google':''};
var post=function(b){return fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(b),redirect:'follow',keepalive:true})};
var go=function(d,w){if(w){w.location=d.url}else{location.href=d.url}};
var close=function(){ov.classList.remove('on')};
ov.querySelector('.x').onclick=close;ov.addEventListener('click',function(e){if(e.target===ov)close()});addEventListener('keydown',function(e){if(e.key==='Escape')close()});
var key=function(d){return 'lec_tl_'+d.title.replace(/\W+/g,'').slice(0,40)};
window.lecOpenDoc=function(d){cur=d;if(ls(key(d))){var w=window.open(d.url,'_blank','noopener');if(!w)location.href=d.url;return}
 ov.querySelector('.tl-d').textContent=d.title;ov.querySelector('.tl-post').href=d.post||FANPAGE;gf.fb.value='';
 try{var me=JSON.parse(ls('lec_tl_me')||'{}');['name','email','phone','goal'].forEach(function(k){if(me[k]&&!gf[k].value)gf[k].value=me[k]})}catch(e){}
er.style.display='none';ov.classList.add('on');setTimeout(function(){gf.name.focus()},50)};
gf.addEventListener('submit',function(e){e.preventDefault();var d=Object.fromEntries(new FormData(gf));
 var fu=(d.fb||'').trim();var fbok=/^https?:\/\/([a-z0-9-]+\.)*(facebook\.com|fb\.com)\//i.test(fu)&&(/[?&](comment_id|reply_comment_id)=\d+/.test(fu)||/\/share\/c\/[A-Za-z0-9]+/.test(fu)||/\/comments?\/\d+/.test(fu));
 var bad=!fbok?'Link chưa đúng: đây phải là link BÌNH LUẬN của bạn (có chữ comment_id hoặc /share/c/), không phải link bài viết. Bạn bấm vào thời gian dưới bình luận hoặc nhấn giữ bình luận → Sao chép liên kết nhé.':!d.name.trim()?'Bạn nhập họ tên nhé.':!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email.trim())?'Email chưa đúng, bạn kiểm tra lại nhé.':!/^(\+?84|0)[0-9 .]{8,12}$/.test(d.phone.trim())?'Số điện thoại chưa đúng, bạn kiểm tra lại nhé.':!d.goal?'Bạn chọn mục tiêu học để LEC gửi đúng tài liệu nhé.':'';
 if(bad){er.textContent=bad;er.style.display='block';er.scrollIntoView({block:'nearest',behavior:'smooth'});return}
 var w=window.open('about:blank','_blank');var b=gf.querySelector('button[type=submit]');b.disabled=true;b.textContent='Đang mở tài liệu…';
 post({action:'leads',id:uid(),vid:vid,mode:'tai-lieu',name:d.name.trim(),phone:d.phone.trim(),email:d.email.trim(),course:'[Trang chính] Tài liệu: '+cur.title+' · Mục tiêu: '+d.goal+' · Link bình luận: '+d.fb.trim().slice(0,400),visit:visit}).catch(function(){})
 .finally(function(){ls(key(cur),'1');ls('lec_tl_me',JSON.stringify({name:d.name,email:d.email,phone:d.phone,goal:d.goal}));close();b.disabled=false;b.textContent='📖 Xem tài liệu ngay';go(cur,w)})});
window.lecRenderDocs=function(el,limit){var list=LEC_DOCS.slice(0,limit||LEC_DOCS.length);
 var LK='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
 el.innerHTML=list.map(function(d,i){return '<button class="tlc'+(d.lock?' lk':'')+'" data-i="'+i+'" data-c="'+d.cat+'"'+(d.lock?' aria-disabled="true"':'')+'>'+(d.lock?'<span class="lkb">'+LK+'Tạm khóa</span>':'')+'<div class="cv"><i>'+d.cat+'</i><em>'+d.icon+'</em><b>'+d.title+'</b></div><div class="bd"><p>'+d.desc+'</p><div class="ft"><span>'+d.type+'</span><b>'+(d.lock?'Sắp mở':'Xem miễn phí →')+'</b></div></div></button>'}).join('');
 el.addEventListener('click',function(e){var c=e.target.closest('.tlc');if(c&&!c.classList.contains('lk'))window.lecOpenDoc(LEC_DOCS[+c.dataset.i])})};
window.lecTrackVisit=function(medium,campaign){try{post(Object.assign({action:'visits',id:uid(),vid:vid},visit,{medium:medium,campaign:campaign||''})).catch(function(){})}catch(e){}};
})();
