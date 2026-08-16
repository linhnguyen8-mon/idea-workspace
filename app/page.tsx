"use client";

import { ChangeEvent, useEffect, useMemo, useRef, useState } from "react";

type Stage = "validate" | "reject" | "build" | "released";
type View = "inbox" | "projects" | "project" | "templates" | "data" | "idea";
type Project = { id: string; name: string; description: string; color: string };
type Template = { id: string; name: string; description: string; fields: string[]; system?: boolean };
type Idea = { id: string; projectId: string; title: string; oneLine: string; origin: string; templateId: string; responses: Record<string,string>; tags: string[]; stage: Stage; selectedCriteria: string[]; scores: Record<string,number>; updatedAt: string; createdAt: string };
type AppData = { projects: Project[]; templates: Template[]; ideas: Idea[] };

const STAGES: { id: Stage; label: string; hint: string }[] = [
  { id: "validate", label: "Validate", hint: "Cần thêm evidence" },
  { id: "build", label: "Build now", hint: "Đủ rõ để làm" },
  { id: "released", label: "Released", hint: "Đã ship" },
  { id: "reject", label: "Reject", hint: "Dừng có chủ đích" },
];

const CRITERIA = ["User value","Problem frequency","Problem severity","Evidence strength","Differentiation","Feasibility","Time to build","Build cost","Ability to validate","Skill & resource fit","Repeat usage","Distribution potential","Monetization potential","Maintenance effort","Privacy & security risk"];

const SYSTEM_TEMPLATES: Template[] = [
  { id:"quick-capture", name:"Quick Idea Capture", description:"Ghi nhanh một idea trước khi đào sâu.", fields:["Idea là gì?","Ai có thể cần nó?","Pain hoặc observation","Raw assumptions"], system:true },
  { id:"design-question", name:"Design Question", description:"Biến câu hỏi thiết kế thành hướng khám phá rõ ràng.", fields:["Design question","Context","User goal","Current friction","Constraints","What good looks like"], system:true },
  { id:"issue-solution-result", name:"Issue → Solution → Expected Result", description:"Shape feature hoặc improvement ngắn gọn.", fields:["Issue","Root cause","Proposed solution","Expected result","How to measure"], system:true },
  { id:"problem-statement", name:"Problem Statement", description:"Tách problem thật khỏi feature request.", fields:["Target user","Situation","Root problem","Negative consequence","Current workaround","Frequency & severity"], system:true },
  { id:"hypothesis", name:"Hypothesis", description:"Nêu belief, intervention và cách kiểm chứng.", fields:["We believe","For whom","If we","Then we expect","Because","Signal that proves it"], system:true },
  { id:"ux-critique", name:"UX Critique", description:"Review screen, flow, feature hoặc existing product.", fields:["Object being reviewed","User goal","Clarity","Hierarchy","Interaction cost","Decision point & CTA","Feedback & error prevention","Edge cases","Accessibility","Recommended change"], system:true },
  { id:"competitor", name:"Competitor Analysis", description:"So sánh alternative và tìm khoảng trống thật.", fields:["Competitor / alternative","Target user","Core mechanism","Strengths","Weaknesses","Pricing","Opportunity","Sources"], system:true },
  { id:"validation", name:"Experiment / Validation", description:"Test nhỏ nhất cho riskiest assumption.", fields:["Riskiest assumption","Fastest test","Participants","Prototype / experiment","Success threshold","Result","Decision"], system:true },
  { id:"idea-brief", name:"Idea Brief", description:"Brief đầy đủ trước decision build.", fields:["One-line concept","Target user & job","Problem statement","Evidence","Desired outcome","Core solution","Differentiation","Riskiest assumption","MVP scope","Final decision"], system:true },
  { id:"mvp-scope", name:"MVP Scope", description:"Giữ một core flow nhỏ nhưng hoàn chỉnh.", fields:["Appetite","Core job","Must have","Later","No-go","Rabbit holes","Technical unknowns","Success metric"], system:true },
  { id:"technical-plan", name:"Technical Plan", description:"Biến scope thành build sequence dễ theo dõi.", fields:["Architecture","Frontend","Backend","Data to store","External services","Build sequence","Happy path test","Critical edge cases","Deploy method"], system:true },
  { id:"release-learning", name:"Release & Learning", description:"Ship, ghi feedback và chốt iteration tiếp theo.", fields:["Release checklist","Success metric","Feedback collected","What worked","What failed","What changed","Next decision","Next smallest action"], system:true },
];

const now = new Date().toISOString();
const SEED: AppData = {
  projects:[{ id:"p-idea", name:"Idea Lab", description:"Tools và app đang explore", color:"#8568d8" },{ id:"p-design", name:"Design Tools", description:"Tools hỗ trợ Product Design", color:"#e47b52" }],
  templates:SYSTEM_TEMPLATES,
  ideas:[{ id:"idea-critique", projectId:"p-design", title:"UX Critique Assistant", oneLine:"Tool giúp Product Designer phân tích interaction cost của một screen theo checklist có cấu trúc.", origin:"Mỗi lần critique phải nhập lại framework và dễ bỏ sót edge case.", templateId:"issue-solution-result", responses:{ Issue:"Quá trình critique UI thiếu consistency và tốn effort để setup prompt.", "Root cause":"Framework nằm rải rác, không có context được lưu theo project.", "Proposed solution":"Structured critique workspace tạo prompt sẵn để copy sang AI tool.", "Expected result":"Critique nhanh hơn và cover đủ clarity, hierarchy, interaction cost, CTA và edge cases.", "How to measure":"Giảm thời gian setup và số tiêu chí bị bỏ sót." }, tags:["UX","AI workflow"], stage:"validate", selectedCriteria:["User value","Problem frequency","Feasibility","Time to build","Skill & resource fit"], scores:{ "User value":4,"Problem frequency":5,Feasibility:4,"Time to build":4,"Skill & resource fit":5 }, createdAt:now, updatedAt:now }],
};

const STORAGE_KEY = "idea-workspace-v1";
const SUGGESTED_TEMPLATE_IDS = ["quick-capture","design-question","hypothesis","idea-brief"];
const uid = (prefix:string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2,7)}`;
function suggestedTemplates(templates:Template[]){
  const picked:Template[]=[];
  for(const id of SUGGESTED_TEMPLATE_IDS){const match=templates.find((t)=>t.id===id);if(match)picked.push(match);}
  for(const template of templates){if(picked.length>=4)break;if(!picked.some((t)=>t.id===template.id))picked.push(template);}
  return picked.slice(0,4);
}
const stageMeta = (stage:Stage) => STAGES.find((s)=>s.id===stage) ?? STAGES[0];
function formatTime(date:string){ const diff=Date.now()-new Date(date).getTime(); if(diff<60_000)return"Vừa xong"; if(diff<3_600_000)return`${Math.floor(diff/60_000)} phút trước`; if(diff<86_400_000)return`${Math.floor(diff/3_600_000)} giờ trước`; return new Date(date).toLocaleDateString("vi-VN"); }

export default function Home(){
  const [data,setData]=useState<AppData>(SEED); const [ready,setReady]=useState(false); const [view,setView]=useState<View>("inbox"); const [activeIdeaId,setActiveIdeaId]=useState<string|null>(null); const [activeProjectId,setActiveProjectId]=useState<string|null>(null); const [ideaPrefill,setIdeaPrefill]=useState<{projectId?:string;templateId?:string}>({}); const [query,setQuery]=useState(""); const [stageFilter,setStageFilter]=useState<Stage|"all">("all"); const [tagFilter,setTagFilter]=useState("all"); const [modal,setModal]=useState<"idea"|"project"|"template"|null>(null); const [toast,setToast]=useState(""); const importRef=useRef<HTMLInputElement>(null);
  useEffect(()=>{ const timer=window.setTimeout(()=>{const saved=localStorage.getItem(STORAGE_KEY);if(saved){try{setData(JSON.parse(saved));}catch{}}setReady(true);},0);if("serviceWorker" in navigator)navigator.serviceWorker.register("/sw.js").catch(()=>undefined);return()=>window.clearTimeout(timer);},[]);
  useEffect(()=>{if(ready)localStorage.setItem(STORAGE_KEY,JSON.stringify(data));},[data,ready]);
  useEffect(()=>{if(!toast)return;const timer=window.setTimeout(()=>setToast(""),2400);return()=>window.clearTimeout(timer);},[toast]);
  const activeIdea=data.ideas.find((i)=>i.id===activeIdeaId); const allTags=Array.from(new Set(data.ideas.flatMap((i)=>i.tags))).sort();
  const visibleIdeas=useMemo(()=>{const q=query.trim().toLowerCase();return[...data.ideas].filter((i)=>stageFilter==="all"||i.stage===stageFilter).filter((i)=>tagFilter==="all"||i.tags.includes(tagFilter)).filter((i)=>!q||[i.title,i.oneLine,i.origin,...i.tags].join(" ").toLowerCase().includes(q)).sort((a,b)=>+new Date(b.updatedAt)-+new Date(a.updatedAt));},[data.ideas,query,stageFilter,tagFilter]);
  function updateIdea(id:string,patch:Partial<Idea>){setData((d)=>({...d,ideas:d.ideas.map((i)=>i.id===id?{...i,...patch,updatedAt:new Date().toISOString()}:i)}));}
  function openIdea(id:string,fromProjectId?:string){setActiveProjectId(fromProjectId??null);setActiveIdeaId(id);setView("idea");}
  function openProject(id:string){setActiveProjectId(id);setActiveIdeaId(null);setView("project");}
  function openNewIdea(prefill:{projectId?:string;templateId?:string}={}){setIdeaPrefill(prefill);setModal("idea");}
  function nav(next:View){setView(next);if(next!=="idea")setActiveIdeaId(null);if(next!=="project"&&next!=="idea")setActiveProjectId(null);}
  const activeProject=data.projects.find((p)=>p.id===activeProjectId);
  function exportData(){const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=`idea-workspace-${new Date().toISOString().slice(0,10)}.json`;a.click();URL.revokeObjectURL(url);setToast("Đã export backup");}
  function importData(event:ChangeEvent<HTMLInputElement>){const file=event.target.files?.[0];if(!file)return;const reader=new FileReader();reader.onload=()=>{try{const parsed=JSON.parse(String(reader.result));if(!Array.isArray(parsed.projects)||!Array.isArray(parsed.ideas)||!Array.isArray(parsed.templates))throw new Error();setData(parsed);setToast("Đã import dữ liệu");nav("inbox");}catch{setToast("File không đúng format");}};reader.readAsText(file);event.target.value="";}
  if(!ready)return<main className="loading">Đang mở workspace…</main>;
  return <div className="app-shell"><aside className="sidebar"><button className="brand" onClick={()=>nav("inbox")}><span className="brand-mark">i</span><span><strong>Idea</strong><small>workspace</small></span></button><nav className="main-nav"><button className={view==="inbox"?"active":""} onClick={()=>nav("inbox")}><span>⌂</span> Idea inbox <b>{data.ideas.length}</b></button><button className={view==="projects"||view==="project"?"active":""} onClick={()=>nav("projects")}><span>◇</span> Projects <b>{data.projects.length}</b></button><button className={view==="templates"?"active":""} onClick={()=>nav("templates")}><span>▤</span> Templates</button><button className={view==="data"?"active":""} onClick={()=>nav("data")}><span>↕</span> Data & backup</button></nav><div className="sidebar-foot"><p>Local-first</p><small>Tự động lưu trên thiết bị này</small><div className="save-state"><span/> Saved</div></div></aside>
    <main className="workspace">{view==="inbox"&&<Inbox ideas={visibleIdeas} projects={data.projects} total={data.ideas.length} query={query} setQuery={setQuery} stageFilter={stageFilter} setStageFilter={setStageFilter} tagFilter={tagFilter} setTagFilter={setTagFilter} allTags={allTags} onOpen={(id)=>openIdea(id)} onNew={()=>openNewIdea()}/>} {view==="projects"&&<Projects data={data} setData={setData} onNew={()=>setModal("project")} onOpenProject={openProject} onOpenIdea={(id,projectId)=>openIdea(id,projectId)}/>} {view==="project"&&<ProjectDetail project={activeProject} data={data} onBack={()=>nav("projects")} onOpenIdea={(id)=>openIdea(id,activeProject?.id)} onAddIdea={()=>openNewIdea({projectId:activeProject?.id})} onUseTemplate={(templateId)=>openNewIdea({projectId:activeProject?.id,templateId})}/>} {view==="templates"&&<Templates data={data} setData={setData} onNew={()=>setModal("template")}/>} {view==="data"&&<DataPanel data={data} exportData={exportData} importRef={importRef} importData={importData} setData={setData} setToast={setToast}/>} {view==="idea"&&activeIdea&&<IdeaEditor idea={activeIdea} data={data} updateIdea={updateIdea} onBack={()=>activeProjectId?openProject(activeProjectId):nav("inbox")} backLabel={activeProject?"← "+activeProject.name:"← All ideas"} setToast={setToast}/>}</main>
    {modal==="idea"&&<NewIdeaModal data={data} close={()=>{setModal(null);setIdeaPrefill({});}} preselectedProjectId={ideaPrefill.projectId} preselectedTemplateId={ideaPrefill.templateId} create={(idea)=>{setData((d)=>({...d,ideas:[idea,...d.ideas]}));setModal(null);setIdeaPrefill({});openIdea(idea.id,view==="project"?idea.projectId:undefined);}}/>}{modal==="project"&&<NewProjectModal close={()=>setModal(null)} create={(project)=>{setData((d)=>({...d,projects:[...d.projects,project]}));setModal(null);setToast("Đã tạo project");}}/>}{modal==="template"&&<NewTemplateModal close={()=>setModal(null)} create={(template)=>{setData((d)=>({...d,templates:[...d.templates,template]}));setModal(null);setToast("Đã tạo template");}}/>}{toast&&<div className="toast">{toast}</div>}
  </div>;
}

function Inbox(p:{ideas:Idea[];projects:Project[];total:number;query:string;setQuery:(v:string)=>void;stageFilter:Stage|"all";setStageFilter:(v:Stage|"all")=>void;tagFilter:string;setTagFilter:(v:string)=>void;allTags:string[];onOpen:(id:string)=>void;onNew:()=>void}){return <div className="page-wrap"><header className="page-head"><div><p className="eyebrow">YOUR THINKING SPACE</p><h1>Turn ideas into decisions.</h1><p>Capture nhanh. Shape có cấu trúc. Chỉ build khi idea đủ mạnh.</p></div><button className="primary" onClick={p.onNew}>＋ New idea</button></header><section className="focus-card"><div className="focus-icon">→</div><div><span>NEXT SMALLEST ACTION</span><strong>Chọn một idea và làm rõ riskiest assumption.</strong></div><button onClick={()=>p.ideas[0]&&p.onOpen(p.ideas[0].id)}>Continue latest</button></section><div className="toolbar"><label className="search"><span>⌕</span><input value={p.query} onChange={(e)=>p.setQuery(e.target.value)} placeholder="Search ideas, tags, context…"/></label><select value={p.stageFilter} onChange={(e)=>p.setStageFilter(e.target.value as Stage|"all")}><option value="all">All stages</option>{STAGES.map((s)=><option key={s.id} value={s.id}>{s.label}</option>)}</select><select value={p.tagFilter} onChange={(e)=>p.setTagFilter(e.target.value)}><option value="all">All tags</option>{p.allTags.map((tag)=><option key={tag}>{tag}</option>)}</select></div><div className="section-title"><div><h2>Recently edited</h2><span>{p.ideas.length} of {p.total} ideas</span></div></div>{p.ideas.length?<div className="idea-grid">{p.ideas.map((idea)=><IdeaCard key={idea.id} idea={idea} project={p.projects.find((x)=>x.id===idea.projectId)} onOpen={p.onOpen}/>)}</div>:<div className="empty"><span>✦</span><h3>Không tìm thấy idea</h3><p>Thử bỏ filter hoặc capture một idea mới.</p><button className="primary" onClick={p.onNew}>New idea</button></div>}</div>}

function ideaSnippet(idea:Idea){
  const filled=Object.values(idea.responses).find((value)=>value.trim());
  return idea.oneLine||filled||idea.origin||"Chưa có nội dung.";
}

function IdeaCard({idea,project,onOpen}:{idea:Idea;project?:Project;onOpen:(id:string)=>void}){const vals=Object.values(idea.scores);const score=vals.length?(vals.reduce((a,b)=>a+b,0)/vals.length).toFixed(1):"—";return <button className="idea-card" onClick={()=>onOpen(idea.id)}><div className="card-top"><span className={`stage stage-${idea.stage}`}>{stageMeta(idea.stage).label}</span><span className="score">{score}<small>/5</small></span></div><h3>{idea.title}</h3><p>{idea.oneLine||"Chưa có one-line concept."}</p><div className="tags">{idea.tags.slice(0,3).map((tag)=><span key={tag}>#{tag}</span>)}</div><div className="card-foot"><span><i style={{background:project?.color}}/>{project?.name??"No project"}</span><time>{formatTime(idea.updatedAt)}</time></div></button>}

function IdeaPreviewCard({idea,onOpen}:{idea:Idea;onOpen:(id:string)=>void}){
  return <button type="button" className="idea-preview-card" onClick={(e)=>{e.stopPropagation();onOpen(idea.id);}}>
    <span className={`stage stage-${idea.stage}`}>{stageMeta(idea.stage).label}</span>
    <h3>{idea.title}</h3>
    <p>{ideaSnippet(idea)}</p>
  </button>;
}

function Projects({data,setData,onNew,onOpenProject,onOpenIdea}:{data:AppData;setData:React.Dispatch<React.SetStateAction<AppData>>;onNew:()=>void;onOpenProject:(id:string)=>void;onOpenIdea:(id:string,projectId:string)=>void}){
  return <div className="page-wrap"><header className="simple-head"><div><p className="eyebrow">ORGANIZE THE WORK</p><h1>Projects</h1><p>Mỗi project giữ các ideas phục vụ cùng một goal.</p></div><button className="primary" onClick={onNew}>＋ New project</button></header>
    <div className="project-list">{data.projects.map((project)=>{
      const ideas=data.ideas.filter((i)=>i.projectId===project.id).sort((a,b)=>+new Date(b.updatedAt)-+new Date(a.updatedAt));
      return <article className="project-card" key={project.id}>
        <button type="button" className="project-card-head" onClick={()=>onOpenProject(project.id)}>
          <div className="project-color" style={{background:project.color}}/>
          <div className="project-info"><h2>{project.name}</h2><p>{project.description||"Chưa có mô tả"}</p><span>{ideas.length} ideas</span></div>
        </button>
        <button type="button" className="ghost danger" onClick={()=>{if(ideas.length)return alert("Chuyển hoặc xóa ideas trước khi xóa project.");if(confirm(`Xóa project “${project.name}”?`))setData((d)=>({...d,projects:d.projects.filter((p)=>p.id!==project.id)}));}}>Delete</button>
        <div className="idea-rail">
          {ideas.length?ideas.map((idea)=><IdeaPreviewCard key={idea.id} idea={idea} onOpen={(id)=>onOpenIdea(id,project.id)}/>):<em>Chưa có idea trong project này.</em>}
        </div>
      </article>;
    })}</div>
  </div>;
}

function ProjectDetail({project,data,onBack,onOpenIdea,onAddIdea,onUseTemplate}:{project?:Project;data:AppData;onBack:()=>void;onOpenIdea:(id:string)=>void;onAddIdea:()=>void;onUseTemplate:(templateId:string)=>void}){
  const [query,setQuery]=useState("");
  const [stageFilter,setStageFilter]=useState<Stage|"all">("all");
  const projectIdeas=useMemo(()=>{if(!project)return [];const q=query.trim().toLowerCase();return[...data.ideas].filter((i)=>i.projectId===project.id).filter((i)=>stageFilter==="all"||i.stage===stageFilter).filter((i)=>!q||[i.title,i.oneLine,i.origin,...i.tags].join(" ").toLowerCase().includes(q)).sort((a,b)=>+new Date(b.updatedAt)-+new Date(a.updatedAt));},[data.ideas,project,query,stageFilter]);
  const totalInProject=project?data.ideas.filter((i)=>i.projectId===project.id).length:0;
  const suggestions=suggestedTemplates(data.templates);
  if(!project)return <div className="page-wrap"><button className="back" onClick={onBack}>← Projects</button><div className="empty"><span>◇</span><h3>Không tìm thấy project</h3><p>Project này có thể đã bị xóa. Quay lại danh sách để chọn project khác.</p><button className="primary" onClick={onBack}>Back to Projects</button></div></div>;
  return <div className="page-wrap">
    <button className="back project-back" onClick={onBack}>← Projects</button>
    <header className="page-head">
      <div><p className="eyebrow">PROJECT WORKSPACE</p><h1>{project.name}</h1><p>{project.description||"Chưa có mô tả"}</p><div className="project-meta"><i style={{background:project.color}}/><span>{totalInProject} ideas</span></div></div>
      <button className="primary" onClick={onAddIdea}>＋ Add idea</button>
    </header>
    <div className="toolbar">
      <label className="search"><span>⌕</span><input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="Search ideas in this project…"/></label>
      <select value={stageFilter} onChange={(e)=>setStageFilter(e.target.value as Stage|"all")}><option value="all">All stages</option>{STAGES.map((s)=><option key={s.id} value={s.id}>{s.label}</option>)}</select>
    </div>
    <div className="section-title"><div><h2>Ideas in this project</h2><span>{projectIdeas.length} of {totalInProject}</span></div></div>
    {projectIdeas.length?<div className="idea-grid">{projectIdeas.map((idea)=><IdeaCard key={idea.id} idea={idea} project={project} onOpen={onOpenIdea}/>)}</div>:<div className="empty"><span>✦</span><h3>{totalInProject?"Không tìm thấy idea":"Project này chưa có idea"}</h3><p>{totalInProject?"Thử bỏ filter hoặc search khác.":"Tạo idea đầu tiên — project đã được gắn sẵn."}</p><button className="primary" onClick={()=>{if(totalInProject){setQuery("");setStageFilter("all");}else onAddIdea();}}>{totalInProject?"Clear filters":"+ Add idea"}</button></div>}
    <section className="suggest-block">
      <div className="section-title"><div><h2>Suggested templates</h2><span>Cùng kiểu preview khi tạo New idea</span></div></div>
      <div className="notion-grid suggest-preview">{suggestions.map((template)=><TemplatePreviewCard key={template.id} template={template} onClick={()=>onUseTemplate(template.id)}/>)}</div>
    </section>
  </div>;
}

function Templates({data,setData,onNew}:{data:AppData;setData:React.Dispatch<React.SetStateAction<AppData>>;onNew:()=>void}){function editTemplate(t:Template){const name=prompt("Template name",t.name);if(name===null||!name.trim())return;const description=prompt("Description",t.description);if(description===null)return;const fields=prompt("Fields — one per line",t.fields.join("\n"));if(fields===null)return;const parsed=fields.split("\n").map((v)=>v.trim()).filter(Boolean);if(!parsed.length)return;setData((d)=>({...d,templates:d.templates.map((x)=>x.id===t.id?{...x,name:name.trim(),description:description.trim(),fields:parsed}:x)}));}return <div className="page-wrap"><header className="simple-head"><div><p className="eyebrow">REUSABLE THINKING</p><h1>Templates</h1><p>Mỗi idea dùng một template. Duplicate rồi sửa để fit workflow của bạn.</p></div><button className="primary" onClick={onNew}>＋ New template</button></header><div className="template-grid">{data.templates.map((t)=><article className="template-card" key={t.id}><div className="template-head"><span>{t.system?"Built-in":"Custom"}</span><b>{t.fields.length} fields</b></div><h3>{t.name}</h3><p>{t.description}</p><ol>{t.fields.slice(0,5).map((f)=><li key={f}>{f}</li>)}</ol>{t.fields.length>5&&<small>+{t.fields.length-5} more fields</small>}<div className="template-actions"><button className="ghost" onClick={()=>setData((d)=>({...d,templates:[...d.templates,{...t,id:uid("template"),name:`${t.name} — copy`,system:false}]}))}>Duplicate</button>{!t.system&&<button className="ghost" onClick={()=>editTemplate(t)}>Edit</button>}{!t.system&&<button className="ghost danger" onClick={()=>{if(confirm(`Xóa template “${t.name}”?`))setData((d)=>({...d,templates:d.templates.filter((x)=>x.id!==t.id)}));}}>Delete</button>}</div></article>)}</div></div>}

function DataPanel({data,exportData,importRef,importData,setData,setToast}:{data:AppData;exportData:()=>void;importRef:React.RefObject<HTMLInputElement|null>;importData:(e:ChangeEvent<HTMLInputElement>)=>void;setData:React.Dispatch<React.SetStateAction<AppData>>;setToast:(v:string)=>void}){return <div className="page-wrap narrow"><header className="simple-head"><div><p className="eyebrow">OWN YOUR DATA</p><h1>Data & backup</h1><p>Dữ liệu tự động lưu trên browser hiện tại. Export định kỳ để tránh mất.</p></div></header><section className="data-summary"><div><strong>{data.projects.length}</strong><span>Projects</span></div><div><strong>{data.ideas.length}</strong><span>Ideas</span></div><div><strong>{data.templates.length}</strong><span>Templates</span></div></section><section className="settings-card"><div><h2>Export backup</h2><p>Tải toàn bộ projects, ideas, templates và scores thành file JSON.</p></div><button className="primary" onClick={exportData}>Export JSON</button></section><section className="settings-card"><div><h2>Import backup</h2><p>Khôi phục từ file JSON. Dữ liệu hiện tại sẽ được thay thế.</p></div><button className="secondary" onClick={()=>importRef.current?.click()}>Choose file</button><input ref={importRef} hidden type="file" accept="application/json" onChange={importData}/></section><section className="settings-card warning"><div><h2>Reset demo data</h2><p>Đưa workspace về dữ liệu mẫu ban đầu. Không thể undo nếu chưa export.</p></div><button className="ghost danger" onClick={()=>{if(confirm("Reset toàn bộ workspace về dữ liệu mẫu?")){setData(SEED);setToast("Đã reset workspace");}}}>Reset workspace</button></section><aside className="offline-note"><span>✓</span><div><strong>Không dùng AI API</strong><p>App chỉ chuẩn bị prompt để bạn copy sang AI tool thủ công. Không có nội dung nào tự động được gửi đi.</p></div></aside></div>}

function IdeaEditor({idea,data,updateIdea,onBack,backLabel,setToast}:{idea:Idea;data:AppData;updateIdea:(id:string,p:Partial<Idea>)=>void;onBack:()=>void;backLabel:string;setToast:(v:string)=>void}){const[tab,setTab]=useState<"develop"|"evaluate"|"prompt">("develop");const template=data.templates.find((t)=>t.id===idea.templateId)??data.templates[0];const scoreValues=idea.selectedCriteria.map((c)=>idea.scores[c]??0).filter(Boolean);const average=scoreValues.length?scoreValues.reduce((a,b)=>a+b,0)/scoreValues.length:0;const recommendation:Stage=average>=4?"build":average>=2.5?"validate":"reject";const prompt=buildPrompt(idea,template,average,recommendation);
  function changeTemplate(id:string){const next=data.templates.find((t)=>t.id===id);if(!next)return;updateIdea(idea.id,{templateId:id,responses:Object.fromEntries(next.fields.map((f)=>[f,idea.responses[f]??""]))});} async function copyPrompt(){await navigator.clipboard.writeText(prompt);setToast("Prompt đã được copy");}
  return <div className="editor"><header className="editor-head"><button className="back" onClick={onBack}>{backLabel}</button><div className="editor-actions"><span className="autosave">● Autosaved</span><select className={`stage-select stage-${idea.stage}`} value={idea.stage} onChange={(e)=>updateIdea(idea.id,{stage:e.target.value as Stage})}>{STAGES.map((s)=><option key={s.id} value={s.id}>{s.label}</option>)}</select></div></header><div className="editor-title"><input value={idea.title} onChange={(e)=>updateIdea(idea.id,{title:e.target.value})}/><textarea value={idea.oneLine} onChange={(e)=>updateIdea(idea.id,{oneLine:e.target.value})} placeholder="Một [product type] giúp [target user]…" rows={2}/><div className="meta-row"><label>Project<select value={idea.projectId} onChange={(e)=>updateIdea(idea.id,{projectId:e.target.value})}>{data.projects.map((p)=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><label>Tags<input value={idea.tags.join(", ")} onChange={(e)=>updateIdea(idea.id,{tags:e.target.value.split(",").map((v)=>v.trim()).filter(Boolean)})} placeholder="UX, tool, learning"/></label></div></div><div className="editor-tabs"><button className={tab==="develop"?"active":""} onClick={()=>setTab("develop")}>Develop idea</button><button className={tab==="evaluate"?"active":""} onClick={()=>setTab("evaluate")}>Evaluate <span>{average?average.toFixed(1):"—"}</span></button><button className={tab==="prompt"?"active":""} onClick={()=>setTab("prompt")}>AI prompt</button></div>
    {tab==="develop"&&<div className="editor-body"><section className="form-panel"><div className="panel-head"><div><p>TEMPLATE</p><select value={template.id} onChange={(e)=>changeTemplate(e.target.value)}>{data.templates.map((t)=><option key={t.id} value={t.id}>{t.name}</option>)}</select></div><span>{template.description}</span></div><label className="field"><span>Trigger / origin</span><textarea rows={3} value={idea.origin} onChange={(e)=>updateIdea(idea.id,{origin:e.target.value})} placeholder="Idea này xuất hiện từ observation hoặc pain nào?"/></label>{template.fields.map((field,index)=><label className="field" key={field}><span><b>{String(index+1).padStart(2,"0")}</b>{field}</span><textarea rows={4} value={idea.responses[field]??""} onChange={(e)=>updateIdea(idea.id,{responses:{...idea.responses,[field]:e.target.value}})} placeholder={`Viết ${field.toLowerCase()}…`}/></label>)}</section><aside className="guide-panel"><p className="eyebrow">THINKING CHECK</p><h3>Đừng nhảy vào feature quá sớm.</h3><ul><li>Problem có thật hay chỉ là preference?</li><li>User đang giải quyết bằng cách nào?</li><li>Tool riêng có hơn một prompt không?</li><li>Value xảy ra một lần hay repeated?</li></ul><button onClick={()=>setTab("evaluate")}>Evaluate this idea →</button></aside></div>}
    {tab==="evaluate"&&<div className="evaluate-layout"><section className="criteria-panel"><div className="panel-head"><div><p>EVALUATION</p><h2>Chọn criteria phù hợp</h2></div><span>Score 1–5. Các criteria có weight ngang nhau.</span></div><div className="criteria-picker">{CRITERIA.map((criterion)=>{const selected=idea.selectedCriteria.includes(criterion);return <button className={selected?"selected":""} key={criterion} onClick={()=>updateIdea(idea.id,{selectedCriteria:selected?idea.selectedCriteria.filter((c)=>c!==criterion):[...idea.selectedCriteria,criterion]})}>{selected?"✓":"+"} {criterion}</button>})}</div><div className="score-list">{idea.selectedCriteria.map((criterion)=><div className="score-row" key={criterion}><strong>{criterion}</strong><div>{[1,2,3,4,5].map((score)=><button className={(idea.scores[criterion]??0)>=score?"filled":""} key={score} onClick={()=>updateIdea(idea.id,{scores:{...idea.scores,[criterion]:score}})}>{score}</button>)}</div></div>)}</div></section><aside className="decision-card"><p>CURRENT SCORE</p><strong>{average?average.toFixed(1):"—"}<small>/5</small></strong><div className={`decision-pill stage-${recommendation}`}>{stageMeta(recommendation).label}</div><h3>{average>=4?"Idea đủ mạnh để shape MVP.":average>=2.5?"Chưa nên build ngay.":"Value chưa đủ rõ."}</h3><p>{average>=4?"Chốt core flow, appetite và technical unknowns trước khi code.":average>=2.5?"Tập trung vào evidence yếu nhất và chạy một validation nhỏ.":"Reject hoặc reshape problem trước khi đầu tư thêm."}</p><button className="primary" onClick={()=>updateIdea(idea.id,{stage:recommendation})}>Apply recommendation</button></aside></div>}
    {tab==="prompt"&&<div className="prompt-layout"><section className="prompt-panel"><div className="panel-head"><div><p>MANUAL AI WORKFLOW</p><h2>Prompt được tạo từ idea này</h2></div><button className="primary" onClick={copyPrompt}>Copy prompt</button></div><pre>{prompt}</pre></section><aside className="prompt-help"><span>1</span><p>Review nội dung trong prompt.</p><span>2</span><p>Copy và paste vào ChatGPT, Claude hoặc AI tool bạn chọn.</p><span>3</span><p>Chỉ lưu output hữu ích vào các field của idea.</p><strong>Không có dữ liệu nào được gửi tự động.</strong></aside></div>}
  </div>}

function buildPrompt(idea:Idea,template:Template,average:number,recommendation:Stage){const answers=template.fields.map((f)=>`### ${f}\n${idea.responses[f]||"[Chưa có thông tin]"}`).join("\n\n");const scores=idea.selectedCriteria.map((c)=>`- ${c}: ${idea.scores[c]||"chưa chấm"}/5`).join("\n");return `Act as a senior Product Designer and critical product thinker.\n\n## Context\nProject idea: ${idea.title}\nOne-line concept: ${idea.oneLine||"[Chưa có]"}\nOrigin: ${idea.origin||"[Chưa có]"}\nTags: ${idea.tags.join(", ")||"[Chưa có]"}\nCurrent decision: ${stageMeta(idea.stage).label}\n\n## Template: ${template.name}\n${answers}\n\n## Current evaluation\n${scores||"[Chưa chọn criteria]"}\nAverage: ${average?average.toFixed(1):"chưa đủ score"}/5\nSystem recommendation: ${stageMeta(recommendation).label}\n\n## Your task\n1. Separate facts, evidence, assumptions and personal opinions.\n2. Critique clarity, user value, interaction cost, feasibility and critical edge cases.\n3. Identify the riskiest assumption.\n4. Recommend one decision: Build now, Validate first, or Reject.\n5. Give one smallest next action I can do immediately.\n\nBe concise. Do not agree with the idea by default. Do not invent evidence or metrics.`}

const TEMPLATE_COLLECTIONS = [
  { id:"capture", title:"Capture fast", desc:"Dùng khi idea vừa xuất hiện — ghi nhanh trước khi đào sâu.", ids:["quick-capture","issue-solution-result","design-question"] },
  { id:"research", title:"Research & critique", desc:"Dùng khi cần làm rõ problem, evidence, competitor hoặc giả thuyết.", ids:["problem-statement","hypothesis","ux-critique","competitor","validation"] },
  { id:"build", title:"Shape to ship", desc:"Dùng khi đã gần quyết định build — brief, MVP, technical, release.", ids:["idea-brief","mvp-scope","technical-plan","release-learning"] },
];
const THUMB_TONES = ["#efeafb","#f6eee6","#e7f1eb","#eef2f7","#f7f0dc","#f3e8ee"];
function thumbTone(id:string){let n=0;for(const ch of id)n+=ch.charCodeAt(0);return THUMB_TONES[n%THUMB_TONES.length];}
function TemplateThumb({template}:{template:Template}){
  return <div className="notion-thumb" style={{background:thumbTone(template.id)}}>
    <div className="notion-doc">
      <b>{template.name}</b>
      {template.fields.slice(0,5).map((field)=><p key={field}><i/><span>{field}</span></p>)}
    </div>
  </div>;
}
function TemplatePreviewCard({template,selected,onClick}:{template:Template;selected?:boolean;onClick:()=>void}){
  return <button type="button" className={selected?"notion-card selected":"notion-card"} onClick={onClick}>
    <TemplateThumb template={template}/>
    <div className="notion-card-meta">
      <span className="notion-icon">{template.system?"▤":"✦"}</span>
      <strong>{template.name}</strong>
      <em>{template.system?"Built-in":"Custom"}</em>
      <small>★ {template.fields.length} fields</small>
    </div>
  </button>;
}

function ModalShell({title,subtitle,close,children,wide}:{title:string;subtitle:string;close:()=>void;children:React.ReactNode;wide?:boolean}){return <div className="modal-backdrop" onMouseDown={(e)=>{if(e.target===e.currentTarget)close()}}><section className={wide?"modal modal-wide":"modal"}><button className="modal-close" onClick={close}>×</button><p className="eyebrow">QUICK CREATE</p><h2>{title}</h2><p>{subtitle}</p>{children}</section></div>}
function defaultIdeaTitle(template?:Template){
  return template?.name?`Untitled — ${template.name}`:"Untitled idea";
}

function NewIdeaModal({data,close,create,preselectedProjectId,preselectedTemplateId}:{data:AppData;close:()=>void;create:(i:Idea)=>void;preselectedProjectId?:string;preselectedTemplateId?:string}){
  const fallbackProject=data.projects.some((p)=>p.id===preselectedProjectId)?preselectedProjectId??"":data.projects[0]?.id??"";
  const fallbackTemplate=data.templates.some((x)=>x.id===preselectedTemplateId)?preselectedTemplateId??"":data.templates.find((x)=>x.id==="quick-capture")?.id??data.templates[0]?.id??"";
  const initialTemplate=data.templates.find((x)=>x.id===fallbackTemplate)??data.templates[0];
  const[title,setTitle]=useState(defaultIdeaTitle(initialTemplate));
  const[titleTouched,setTitleTouched]=useState(false);
  const[projectId,setProjectId]=useState(fallbackProject);
  const[templateId,setTemplateId]=useState(fallbackTemplate);
  const[galleryQuery,setGalleryQuery]=useState("");
  const[collectionId,setCollectionId]=useState<string|"all">("all");
  const t=data.templates.find((x)=>x.id===templateId)??data.templates[0];
  function chooseTemplate(id:string){
    setTemplateId(id);
    if(!titleTouched){
      const next=data.templates.find((tpl)=>tpl.id===id);
      setTitle(defaultIdeaTitle(next));
    }
  }
  const visibleTemplates=useMemo(()=>{
    const q=galleryQuery.trim().toLowerCase();
    const collection=TEMPLATE_COLLECTIONS.find((c)=>c.id===collectionId);
    return data.templates.filter((tpl)=>{
      const inCollection=collectionId==="all"||(collection?collection.ids.includes(tpl.id):true);
      const haystack=`${tpl.name} ${tpl.description} ${tpl.fields.join(" ")}`.toLowerCase();
      return inCollection&&(!q||haystack.includes(q));
    });
  },[data.templates,galleryQuery,collectionId]);
  function submit(e:React.FormEvent){
    e.preventDefault();
    if(!title.trim()||!t)return;
    const assignedProject=data.projects.some((p)=>p.id===projectId)?projectId:data.projects[0]?.id??"";
    if(!assignedProject)return;
    const created=new Date().toISOString();
    create({id:uid("idea"),title:title.trim(),projectId:assignedProject,oneLine:"",origin:"",templateId:t.id,responses:Object.fromEntries(t.fields.map((f)=>[f,""])),tags:[],stage:"validate",selectedCriteria:[],scores:{},createdAt:created,updatedAt:created});
  }
  if(!t)return null;
  return <ModalShell wide title="Capture a new idea" subtitle="Chọn template như Notion gallery — xem preview trang, rồi bắt đầu viết." close={close}>
    <form className="modal-form-sticky" onSubmit={submit}>
      <div className="modal-scroll">
      <div className="modal-split">
        <label>Idea title<input autoFocus value={title} onFocus={(e)=>e.target.select()} onChange={(e)=>{setTitle(e.target.value);setTitleTouched(true);}} placeholder="Ví dụ: UX Critique Assistant"/></label>
        <label>Project<select value={projectId} onChange={(e)=>setProjectId(e.target.value)}>{data.projects.map((p)=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
      </div>
      <section className="notion-gallery">
        <div className="preview-search"><span>⌕</span><input value={galleryQuery} onChange={(e)=>setGalleryQuery(e.target.value)} placeholder="Search templates…"/></div>
        <div className="notion-section-head"><h3>Collections</h3></div>
        <div className="collection-row">
          <button type="button" className={collectionId==="all"?"active":""} onClick={()=>setCollectionId("all")}>
            <strong>All templates</strong>
            <span>Xem toàn bộ template, chưa cần lọc theo tình huống.</span>
          </button>
          {TEMPLATE_COLLECTIONS.map((collection)=>(
            <button type="button" key={collection.id} className={collectionId===collection.id?"active":""} onClick={()=>{setCollectionId(collection.id);const first=data.templates.find((tpl)=>collection.ids.includes(tpl.id));if(first)chooseTemplate(first.id);}}>
              <strong>{collection.title}</strong>
              <span>{collection.desc}</span>
            </button>
          ))}
        </div>
        <div className="notion-section-head"><h3>All templates</h3><span>{visibleTemplates.length} templates</span></div>
        {visibleTemplates.length?<div className="notion-grid">
          {visibleTemplates.map((tpl)=><TemplatePreviewCard key={tpl.id} template={tpl} selected={tpl.id===templateId} onClick={()=>chooseTemplate(tpl.id)}/>)}
        </div>:<p className="screen-empty">Không tìm thấy template. Thử bỏ search hoặc Browse all.</p>}
      </section>
      </div>
      <div className="modal-actions sticky"><button type="button" className="ghost" onClick={close}>Cancel</button><button className="primary">Use {t.name} →</button></div>
    </form>
  </ModalShell>;
}
function NewProjectModal({close,create}:{close:()=>void;create:(p:Project)=>void}){const[name,setName]=useState("");const[description,setDescription]=useState("");const[color,setColor]=useState("#8568d8");return <ModalShell title="Create a project" subtitle="Group ideas phục vụ cùng một product goal." close={close}><form onSubmit={(e)=>{e.preventDefault();if(name.trim())create({id:uid("project"),name:name.trim(),description:description.trim(),color})}}><label>Project name<input autoFocus value={name} onChange={(e)=>setName(e.target.value)} placeholder="Ví dụ: Personal tools"/></label><label>Description<textarea rows={3} value={description} onChange={(e)=>setDescription(e.target.value)} placeholder="Project này đang solve điều gì?"/></label><label>Color<input className="color-input" type="color" value={color} onChange={(e)=>setColor(e.target.value)}/></label><div className="modal-actions"><button type="button" className="ghost" onClick={close}>Cancel</button><button className="primary">Create project</button></div></form></ModalShell>}
function NewTemplateModal({close,create}:{close:()=>void;create:(t:Template)=>void}){const[name,setName]=useState("");const[description,setDescription]=useState("");const[fields,setFields]=useState("");return <ModalShell title="Create a template" subtitle="Mỗi dòng là một question hoặc field." close={close}><form onSubmit={(e)=>{e.preventDefault();const parsed=fields.split("\n").map((v)=>v.trim()).filter(Boolean);if(name.trim()&&parsed.length)create({id:uid("template"),name:name.trim(),description:description.trim(),fields:parsed})}}><label>Template name<input autoFocus value={name} onChange={(e)=>setName(e.target.value)} placeholder="Ví dụ: Feature critique"/></label><label>Description<input value={description} onChange={(e)=>setDescription(e.target.value)} placeholder="Template này dùng khi nào?"/></label><label>Fields — one per line<textarea rows={7} value={fields} onChange={(e)=>setFields(e.target.value)} placeholder={"User goal\nCurrent friction\nProposed change\nExpected result"}/></label><div className="modal-actions"><button type="button" className="ghost" onClick={close}>Cancel</button><button className="primary">Create template</button></div></form></ModalShell>}
