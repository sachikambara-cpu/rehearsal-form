import { useState } from "react";

const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwyyIm8lNOec_mKY4ktgGKhz9j6Iacy6NfRcREXSmEXTGKhqDBgqQ9-fHPYTscf52nSAg/exec";

const CLASSES = [
  "Kinderbreak","Breakdance 1","Breakdance 2","Predance 1","Predance 2",
  "BS 1 A","BS 1 B","BS 2","BS 3",
  "CS 1 A","CS 1 B","CS 2","CS 3","CS 4","CS 5",
  "Musical Theater"
];

const STUDIOS = ["Blue Studio","Green Studio","Pink Studio","Purple Studio","Narnia","Dojo & Blackbox"];

const DATES = [
  "Sun, Apr 13","Mon, Apr 14","Tue, Apr 15",
  "Wed, Apr 16","Thu, Apr 17","Fri, Apr 18","Sat, Apr 19",
  "N/A — Not available this week"
];

const c = {
  page:{padding:"1.5rem 1rem",maxWidth:680,margin:"0 auto"},
  notice:{background:"#e8f0fe",border:"1px solid #b3c6f7",borderRadius:8,padding:"12px 16px",marginBottom:"1.5rem",fontSize:14,color:"#1a56c4",lineHeight:1.6},
  label:{display:"block",fontSize:13,color:"#555",marginBottom:6},
  row:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:"1rem"},
  card:{background:"#fff",border:"1px solid #e0e0e0",borderRadius:12,padding:"1rem 1.25rem",marginBottom:12},
  classGrid:{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(130px,1fr))",gap:8,marginBottom:"1rem"},
  chip:(on)=>({padding:"8px 10px",borderRadius:8,border:`${on?"2px solid #5b6abf":"1px solid #d0d0d0"}`,background:on?"#eef0fb":"#fafafa",cursor:"pointer",fontSize:13,fontWeight:on?500:400,color:on?"#3a47a8":"#333",display:"flex",alignItems:"center",gap:6,userSelect:"none"}),
  schedRow:{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginTop:10},
  btn:{width:"100%",padding:"12px",fontSize:15,fontWeight:500,background:"#5b6abf",color:"#fff",border:"none",borderRadius:8,cursor:"pointer",marginTop:"0.5rem"},
  err:{fontSize:12,color:"#d32f2f",marginTop:4},
  divider:{border:"none",borderTop:"1px solid #e8e8e8",margin:"1.5rem 0"},
  h2:{fontSize:20,fontWeight:500,margin:"0 0 1rem",color:"#1a1a1a"},
  h3:{fontSize:15,fontWeight:500,margin:"0 0 8px",color:"#1a1a1a"},
};

export default function App() {
  const [step, setStep] = useState("form");
  const [teacherName, setTeacherName] = useState("");
  const [email, setEmail] = useState("");
  const [totalClasses, setTotalClasses] = useState("");
  const [selected, setSelected] = useState([]);
  const [schedules, setSchedules] = useState({});
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState({});

  const toggleClass = (cls) => {
    setSelected(prev => {
      if (prev.includes(cls)) {
        const s2 = {...schedules}; delete s2[cls]; setSchedules(s2);
        return prev.filter(c=>c!==cls);
      }
      return [...prev, cls];
    });
    setErrors(e=>({...e, classes:null}));
  };

  const updateSched = (cls, field, val) => {
    setSchedules(p=>({...p,[cls]:{...p[cls],[field]:val}}));
    setErrors(e=>({...e,[`s_${cls}`]:null}));
  };

  const validate = () => {
    const e = {};
    if (!teacherName.trim()) e.teacherName = "Please enter your name";
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = "Please enter a valid email address";
    if (!totalClasses || isNaN(totalClasses) || +totalClasses < 1) e.totalClasses = "Please enter the number of classes";
    if (selected.length === 0) e.classes = "Please select at least one class";
    selected.forEach(cls => {
      const sc = schedules[cls]||{};
      if (!sc.date||!sc.studio) e[`s_${cls}`] = "Please fill in date and studio";
    });
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setStep("submitting");
    const payload = {
      teacherName, email, totalClasses, notes,
      classes: selected.map(cls => ({
        className: cls,
        date: schedules[cls]?.date,
        time: schedules[cls]?.time || "N/A",
        studio: schedules[cls]?.studio
      }))
    };
    try {
      await fetch(SCRIPT_URL, {
        method:"POST", mode:"no-cors",
        headers:{"Content-Type":"application/json"},
        body: JSON.stringify(payload)
      });
      setStep("success");
    } catch(err) {
      setStep("error");
    }
  };

  const reset = () => {
    setStep("form"); setTeacherName(""); setEmail(""); setTotalClasses("");
    setSelected([]); setSchedules({}); setNotes(""); setErrors({});
  };

  if (step === "submitting") return (
    <div style={{...c.page,textAlign:"center",paddingTop:"3rem"}}>
      <p style={{color:"#666",fontSize:15}}>Submitting your schedule...</p>
    </div>
  );

  if (step === "success") return (
    <div style={{...c.page,textAlign:"center",paddingTop:"2rem"}}>
      <div style={{width:52,height:52,borderRadius:"50%",background:"#e6f4ea",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 1rem",fontSize:24,color:"#2e7d32"}}>✓</div>
      <h2 style={{...c.h2,textAlign:"center"}}>Submission received!</h2>
      <p style={{fontSize:14,color:"#666",marginBottom:"1.5rem"}}>
        Thank you, <strong>{teacherName}</strong>. Your rehearsal schedule has been recorded.
      </p>
      <div style={{...c.card,textAlign:"left"}}>
        <p style={{fontSize:13,color:"#666",margin:"0 0 8px"}}>Total classes: {totalClasses}</p>
        {selected.map(cls=>{
          const sc=schedules[cls]||{};
          return (
            <div key={cls} style={{borderTop:"1px solid #f0f0f0",paddingTop:8,marginTop:8}}>
              <p style={{fontWeight:500,fontSize:14,margin:"0 0 2px"}}>{cls}</p>
              <p style={{fontSize:13,color:"#666",margin:0}}>{sc.date} · {sc.time||"—"} · {sc.studio}</p>
            </div>
          );
        })}
        {notes && <div style={{borderTop:"1px solid #f0f0f0",paddingTop:8,marginTop:8}}><p style={{fontSize:13,color:"#666",margin:0}}><strong>Notes:</strong> {notes}</p></div>}
      </div>
      <button style={{...c.btn,background:"#f0f0f0",color:"#333",marginTop:"1rem"}} onClick={reset}>
        Submit another response
      </button>
    </div>
  );

  if (step === "error") return (
    <div style={{...c.page,textAlign:"center",paddingTop:"2rem"}}>
      <p style={{color:"#d32f2f"}}>Something went wrong. Please try again.</p>
      <button style={{...c.btn,marginTop:"1rem"}} onClick={reset}>Try again</button>
    </div>
  );

  return (
    <div style={c.page}>
      <h2 style={c.h2}>In-Studio Dress Rehearsal — Schedule Request</h2>

      <div style={c.notice}>
        <strong>Submission deadline: Wednesday, April 8th.</strong> Unless absolutely necessary, kindly schedule your in-studio dress rehearsal during the <strong>week of April 13th</strong>. Thank you for your cooperation.
      </div>

      <div style={{marginBottom:"1.5rem"}}>
        <h3 style={c.h3}>Teacher information</h3>
        <div style={c.row}>
          <div>
            <label style={c.label}>Your name</label>
            <input type="text" placeholder="e.g. Jane Smith" value={teacherName} onChange={e=>{setTeacherName(e.target.value);setErrors(er=>({...er,teacherName:null}));}} />
            {errors.teacherName && <p style={c.err}>{errors.teacherName}</p>}
          </div>
          <div>
            <label style={c.label}>Your email address</label>
            <input type="email" placeholder="e.g. jane@theheartofriverdale.com" value={email} onChange={e=>{setEmail(e.target.value);setErrors(er=>({...er,email:null}));}} />
            {errors.email && <p style={c.err}>{errors.email}</p>}
          </div>
        </div>
        <div style={{maxWidth:"50%",paddingRight:6}}>
          <label style={c.label}>Total number of classes you teach</label>
          <input type="number" min="1" max="20" placeholder="e.g. 3" value={totalClasses} onChange={e=>{setTotalClasses(e.target.value);setErrors(er=>({...er,totalClasses:null}));}} />
          {errors.totalClasses && <p style={c.err}>{errors.totalClasses}</p>}
        </div>
      </div>

      <hr style={c.divider}/>

      <div style={{marginBottom:"1.5rem"}}>
        <h3 style={c.h3}>Select your classes <span style={{fontWeight:400,color:"#888",fontSize:13}}>(select all that apply)</span></h3>
        <div style={c.classGrid}>
          {CLASSES.map(cls=>(
            <div key={cls} style={c.chip(selected.includes(cls))} onClick={()=>toggleClass(cls)}>
              <span style={{width:14,height:14,borderRadius:3,border:`1.5px solid ${selected.includes(cls)?"#5b6abf":"#bbb"}`,background:selected.includes(cls)?"#5b6abf":"transparent",display:"inline-flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                {selected.includes(cls)&&<span style={{color:"white",fontSize:10,lineHeight:1}}>✓</span>}
              </span>
              {cls}
            </div>
          ))}
        </div>
        {errors.classes && <p style={c.err}>{errors.classes}</p>}
      </div>

      {selected.length > 0 && (
        <>
          <hr style={c.divider}/>
          <div style={{marginBottom:"1.5rem"}}>
            <h3 style={c.h3}>Preferred rehearsal time per class</h3>
            {selected.map(cls=>(
              <div key={cls} style={c.card}>
                <p style={{fontWeight:500,fontSize:14,margin:"0 0 4px"}}>{cls}</p>
                <div style={c.schedRow}>
                  <div>
                    <label style={c.label}>Date</label>
                    <select value={schedules[cls]?.date||""} onChange={e=>updateSched(cls,"date",e.target.value)}>
                      <option value="">Select date</option>
                      {DATES.map(d=><option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={c.label}>Class start time</label>
                    <input type="time" value={schedules[cls]?.time||""} onChange={e=>updateSched(cls,"time",e.target.value)} />
                  </div>
                  <div>
                    <label style={c.label}>Studio</label>
                    <select value={schedules[cls]?.studio||""} onChange={e=>updateSched(cls,"studio",e.target.value)}>
                      <option value="">Select studio</option>
                      {STUDIOS.map(st=><option key={st} value={st}>{st}</option>)}
                    </select>
                  </div>
                </div>
                {errors[`s_${cls}`] && <p style={c.err}>{errors[`s_${cls}`]}</p>}
              </div>
            ))}
          </div>
        </>
      )}

      <hr style={c.divider}/>
      <div style={{marginBottom:"1.5rem"}}>
        <h3 style={c.h3}>Additional comments / questions</h3>
        <p style={{fontSize:13,color:"#888",marginBottom:8,lineHeight:1.6}}>
          If you selected <strong>"N/A — Not available this week"</strong> for any class, please specify your available date, time, and class name here. This space can also be used for any questions.
        </p>
        <textarea
          style={{width:"100%",minHeight:100,resize:"vertical",padding:"8px 10px",borderRadius:6,border:"1px solid #d0d0d0",fontSize:14,lineHeight:1.6,color:"#1a1a1a",background:"#fff"}}
          placeholder={"e.g. For BS 2 — I am available on Tue, Apr 22 at 4:30 PM\nOr ask any questions here..."}
          value={notes}
          onChange={e=>setNotes(e.target.value)}
        />
      </div>

      <button style={c.btn} onClick={handleSubmit}>Submit schedule</button>
    </div>
  );
}