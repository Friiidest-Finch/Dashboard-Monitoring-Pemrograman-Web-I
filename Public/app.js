(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const detailModal = new bootstrap.Modal($("#detailModal"));
  const toast = new bootstrap.Toast($("#toast"), { delay: 2600 });
  let currentPage = "overview";
  let devicePage = 1;
  const pageSize = 5;

  // Semua perangkat dan alert di bawah adalah data contoh untuk demo akademik.
  const devices = [
    { name:"CORE-SW-01", ip:"10.10.1.1", type:"Switch", status:"Online", cpu:24, memory:48, uptime:"42d 08h" },
    { name:"APP-SRV-01", ip:"10.10.2.10", type:"Server", status:"Online", cpu:36, memory:64, uptime:"18d 13h" },
    { name:"DB-SRV-01", ip:"10.10.2.20", type:"Database", status:"Warning", cpu:78, memory:82, uptime:"12d 02h" },
    { name:"EDGE-FW-01", ip:"10.10.0.254", type:"Firewall", status:"Online", cpu:31, memory:55, uptime:"61d 19h" },
    { name:"WEB-SRV-02", ip:"10.10.2.12", type:"Server", status:"Critical", cpu:92, memory:91, uptime:"02d 04h" },
    { name:"CORE-SW-02", ip:"10.10.1.2", type:"Switch", status:"Online", cpu:29, memory:44, uptime:"42d 08h" },
    { name:"APP-SRV-02", ip:"10.10.2.11", type:"Server", status:"Online", cpu:41, memory:59, uptime:"18d 13h" },
    { name:"WAF-EDGE-01", ip:"10.10.0.253", type:"Firewall", status:"Online", cpu:43, memory:60, uptime:"30d 05h" },
    { name:"NAS-STORAGE-01", ip:"10.10.3.20", type:"Storage", status:"Warning", cpu:52, memory:77, uptime:"25d 11h" },
    { name:"VPN-GW-01", ip:"10.10.0.252", type:"Gateway", status:"Online", cpu:28, memory:49, uptime:"31d 14h" },
    { name:"MON-SRV-01", ip:"10.10.2.30", type:"Server", status:"Online", cpu:19, memory:38, uptime:"90d 01h" },
    { name:"DNS-SRV-01", ip:"10.10.2.31", type:"Server", status:"Online", cpu:17, memory:35, uptime:"54d 07h" },
    { name:"ACCESS-SW-03", ip:"10.10.1.13", type:"Switch", status:"Online", cpu:22, memory:41, uptime:"21d 15h" },
    { name:"BACKUP-SRV-01", ip:"10.10.3.10", type:"Server", status:"Online", cpu:33, memory:56, uptime:"14d 09h" },
    { name:"PROXY-SRV-01", ip:"10.10.2.40", type:"Server", status:"Online", cpu:27, memory:51, uptime:"17d 18h" }
  ];
  const alerts = [
    { level:"critical", title:"High CPU utilization detected", detail:"WEB-SRV-02 · CPU usage reached 92%", time:"2 minutes ago", severity:"CRITICAL" },
    { level:"warning", title:"Memory usage above threshold", detail:"DB-SRV-01 · Memory usage at 82%", time:"8 minutes ago", severity:"WARNING" },
    { level:"warning", title:"Storage utilization approaching limit", detail:"NAS-STORAGE-01 · Memory metric at 77%", time:"16 minutes ago", severity:"WARNING" }
  ];
  let metricPoints = Array.from({length:12},(_,i)=>({
    cpu:Math.round(25+Math.sin(i*.8)*8+Math.random()*7),
    memory:Math.round(54+Math.cos(i*.5)*6+Math.random()*3),
    traffic:Math.round(38+Math.sin(i*.7+1)*10+Math.random()*8)
  }));

  function showToast(message){$("#toastText").textContent=message;toast.show();}
  function escapeHtml(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));}
  function statusClass(status){return status==="Online"?"online":status==="Warning"?"warning":"critical";}
  function deviceIcon(type){return ({Switch:"⇄",Server:"▤",Database:"▦",Firewall:"⬡",Storage:"▥",Gateway:"⌁"})[type]||"▤";}

  function renderDevices(){
    const start=(devicePage-1)*pageSize;
    const shown=devices.slice(start,start+pageSize);
    $("#deviceTable").innerHTML=shown.map(d=>`
      <tr><td><div class="device-name"><span class="device-icon">${deviceIcon(d.type)}</span><div><strong>${escapeHtml(d.name)}</strong><small>${escapeHtml(d.ip)}</small></div></div></td>
      <td>${escapeHtml(d.type)}</td><td><span class="status-pill pill-${statusClass(d.status)}"><i class="status-dot ${d.status==="Online"?"green-dot":d.status==="Warning"?"yellow-dot":"red-dot"}"></i>${d.status}</span></td>
      <td><div class="resource-cell"><span>${d.cpu}%</span><div class="resource-bar ${d.cpu>80?"high":d.cpu>65?"medium":""}"><i style="width:${d.cpu}%"></i></div></div></td>
      <td><div class="resource-cell"><span>${d.memory}%</span><div class="resource-bar ${d.memory>80?"high":d.memory>65?"medium":""}"><i style="width:${d.memory}%"></i></div></div></td>
      <td class="uptime">${d.uptime}</td><td><button class="row-detail" data-device="${escapeHtml(d.name)}" aria-label="Detail ${escapeHtml(d.name)}">···</button></td></tr>`).join("");
    $("#tableSummary").textContent=`Showing ${start+1}–${Math.min(start+pageSize,devices.length)} of ${devices.length} devices`;
    $("#pageNumber").textContent=`${devicePage} / ${Math.ceil(devices.length/pageSize)}`;
    $("#prevPage").disabled=devicePage===1;
    $("#nextPage").disabled=devicePage===Math.ceil(devices.length/pageSize);
    $("#navDeviceCount").textContent=devices.length;
  }

  function renderAlerts(){
    $("#alertList").innerHTML=alerts.slice(0,3).map(a=>`
      <div class="alert-item"><div class="alert-symbol ${a.level}">${a.level==="critical"?"⚠":"△"}</div><div class="alert-copy"><strong>${escapeHtml(a.title)}</strong><p>${escapeHtml(a.detail)}</p><time>${escapeHtml(a.time)}</time></div><div class="alert-severity severity-${a.level}">${a.severity}</div></div>`).join("");
  }

  function chartPath(key){
    const width=700,height=220;
    return metricPoints.map((point,index)=>{
      const x=index*(width/(metricPoints.length-1));
      const y=height-(Math.max(0,Math.min(100,point[key]))/100)*height;
      return `${index===0?"M":"L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(" ");
  }
  function renderChart(){
    const cpu=chartPath("cpu"), memory=chartPath("memory"), traffic=chartPath("traffic");
    $("#cpuPath").setAttribute("d",cpu);
    $("#memoryPath").setAttribute("d",memory);
    $("#trafficPath").setAttribute("d",traffic);
    const first=metricPoints[0],last=metricPoints[metricPoints.length-1];
    const y=220-(first.cpu/100)*220;
    $("#cpuArea").setAttribute("d",`${cpu} L700 220 L0 220 Z`);
    $("#cpuValue").textContent=last.cpu;
    $("#cpuBar").style.width=`${last.cpu}%`;
    $("#memoryValue").textContent=last.memory;
    $("#memoryBar").style.width=`${last.memory}%`;
    $("#trafficValue").textContent=(last.traffic*1.02).toFixed(1);
    const now=new Date();
    $("#lastUpdated").textContent=`Updated ${now.toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit",second:"2-digit"})}`;
  }

  function showDeviceDetail(name){
    const d=devices.find(item=>item.name===name);
    if(!d)return;
    $("#detailTitle").textContent=d.name;
    $("#detailBody").innerHTML=`<div class="detail-grid">
      <div class="detail-field"><span>DEVICE TYPE</span><strong>${escapeHtml(d.type)}</strong></div>
      <div class="detail-field"><span>IP ADDRESS</span><strong>${escapeHtml(d.ip)}</strong></div>
      <div class="detail-field"><span>STATUS</span><strong>${escapeHtml(d.status)}</strong></div>
      <div class="detail-field"><span>UPTIME</span><strong>${escapeHtml(d.uptime)}</strong></div>
      <div class="detail-field"><span>CPU UTILIZATION</span><strong>${d.cpu}%</strong></div>
      <div class="detail-field"><span>MEMORY UTILIZATION</span><strong>${d.memory}%</strong></div>
    </div><p style="font-size:10px;color:#8995a8;margin:15px 0 0">Informasi perangkat ini adalah data simulasi. Tidak ada koneksi ke perangkat jaringan sungguhan.</p>`;
    detailModal.show();
  }

  function exportCSV(){
    const rows=[["Device Name","IP Address","Type","Status","CPU (%)","Memory (%)","Uptime"],...devices.map(d=>[d.name,d.ip,d.type,d.status,d.cpu,d.memory,d.uptime])];
    const csv=rows.map(row=>row.map(value=>`"${String(value).replace(/"/g,'""')}"`).join(",")).join("\r\n");
    const blob=new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8;"});
    const url=URL.createObjectURL(blob);
    const a=document.createElement("a");a.href=url;a.download="sentinel-device-report.csv";document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);
    showToast("Laporan perangkat berhasil diekspor ke CSV.");
  }

  function setPage(page){
    currentPage=page;
    const titles={overview:["Dashboard","System Overview","Pantau kondisi infrastruktur dan performa sistem secara menyeluruh."],servers:["Server & Devices","Monitored Devices","Daftar perangkat beserta status dan penggunaan resource."],alerts:["Alert Center","Alert Center","Tinjau event dan kondisi perangkat yang membutuhkan perhatian."],traffic:["Network Traffic","Network Traffic","Ringkasan tren throughput dan performa jaringan simulasi."],reports:["Reports","Monitoring Reports","Ekspor ringkasan perangkat untuk dokumentasi dan pelaporan."],settings:["Settings","Dashboard Settings","Informasi konfigurasi dashboard demonstrasi."]};
    const [crumb,title,subtitle]=titles[page]||titles.overview;
    $("#crumbName").textContent=crumb;$("#pageTitle").innerHTML=`${title}<span class="title-period">.</span>`;$("#pageSubtitle").textContent=subtitle;
    $$(".side-link").forEach(link=>link.classList.toggle("active",link.dataset.page===page));
    if(page==="servers") { $("#deviceTable").scrollIntoView({behavior:"smooth",block:"center"});showToast("Daftar perangkat ditampilkan di bawah."); }
    if(page==="alerts") { $("#alertList").scrollIntoView({behavior:"smooth",block:"center"});showToast("Menampilkan alert simulasi."); }
    if(page==="traffic") showToast("Grafik network traffic menggunakan data simulasi.");
    if(page==="reports") showToast("Gunakan Export CSV untuk mengunduh laporan perangkat.");
    if(page==="settings") showToast("Sentinel Monitoring System · Demo build v1.0.0");
    $("#sidebar").classList.remove("open");
  }

  $$(".side-link").forEach(link=>link.addEventListener("click",()=>setPage(link.dataset.page)));
  $$("[data-goto]").forEach(button=>button.addEventListener("click",()=>setPage(button.dataset.goto)));
  $("#deviceTable").addEventListener("click",event=>{
    const button=event.target.closest("[data-device]");
    if(button)showDeviceDetail(button.dataset.device);
  });
  $("#prevPage").addEventListener("click",()=>{if(devicePage>1){devicePage--;renderDevices();}});
  $("#nextPage").addEventListener("click",()=>{if(devicePage<Math.ceil(devices.length/pageSize)){devicePage++;renderDevices();}});
  $("#refreshBtn").addEventListener("click",()=>{
    metricPoints=metricPoints.slice(1);
    metricPoints.push({cpu:Math.round(25+Math.random()*28),memory:Math.round(50+Math.random()*20),traffic:Math.round(32+Math.random()*32)});
    renderChart();showToast("Metrik simulasi berhasil diperbarui.");
  });
  $("#exportBtn").addEventListener("click",exportCSV);
  $("#reportBtn").addEventListener("click",()=>{exportCSV();setPage("reports");});
  $("#notificationBtn").addEventListener("click",()=>{setPage("alerts");});
  $("#healthInfo").addEventListener("click",()=>showToast("Health score 96% adalah nilai contoh untuk demo."));
  $("#userMenu").addEventListener("click",()=>showToast("Anda masuk sebagai System Admin (demo)."));
  $("#mobileMenu").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
  document.addEventListener("click",event=>{if(window.innerWidth<=850&&!event.target.closest("#sidebar")&&!event.target.closest("#mobileMenu"))$("#sidebar").classList.remove("open");});

  function updateClock(){
    const now=new Date();
    const time=now.toLocaleTimeString("id-ID",{hour12:false});
    $("#clock").textContent=time;$("#footerTime").textContent=time;
  }
  updateClock();setInterval(updateClock,1000);
  renderDevices();renderAlerts();renderChart();

  fetch("/api/metrics").then(response=>{if(!response.ok)throw new Error("API unavailable");return response.json();})
    .then(data=>console.info("Sentinel metrics API connected:",data.mode))
    .catch(error=>console.info("Using in-browser demo metrics:",error.message));
  fetch("/api/health").then(response=>response.json()).then(data=>console.info("Backend health:",data.status)).catch(()=>{});
})();