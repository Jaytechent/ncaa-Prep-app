import React, { useEffect, useState } from 'react';

interface Props { onEnter: () => void; onFleet: () => void; }
const topics = [
  {slug:'human-factors-module-9',code:'09',tag:'MODULE 9',title:'Human Factors',copy:'Human performance, communication, fatigue, error management and safe maintenance practice.'},
  {slug:'ewis',code:'EW',tag:'ELECTRICAL WIRING',title:'EWIS',copy:'Aircraft wiring inspection, protection, routing, bonding and maintenance fundamentals.'},
  {slug:'fuel-tank-safety',code:'FT',tag:'SAFETY TRAINING',title:'Fuel Tank Safety',copy:'Fuel tank hazards, ignition prevention and safe maintenance principles.'},
  {slug:'aviation-legislation-module-10',code:'10',tag:'MODULE 10',title:'Aviation Legislation',copy:'Regulatory responsibilities, approvals, records and continuing airworthiness.'}
];
const count = (n:number) => new Intl.NumberFormat('en-NG').format(n);

const PromotionLandingView: React.FC<Props> = ({onEnter,onFleet}) => {
 const [stats,setStats] = useState({students:0,questions:0});
 useEffect(()=>{
  const base=import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  const controller=new AbortController();
  fetch(`${base}/public/stats`,{signal:controller.signal}).then(r=>{if(!r.ok)throw new Error('Stats unavailable');return r.json();})
   .then(d=>setStats({students:Number(d.students)||0,questions:Number(d.questions)||0}))
   .catch(e=>{if(e.name!=='AbortError')console.warn('Public statistics unavailable.',e);});
  return ()=>controller.abort();
 },[]);
 return <main className="promotion-site">
  <header className="promotion-header">
   <a className="promotion-brand" href="/"><span className="promotion-brand-mark">N</span><span>NCAA <b>PREP</b><small>AVIATION LEARNING</small></span></a>
   <nav className="promotion-nav" aria-label="Main navigation"><a href="#topics">Topics</a><a href="#how">How it works</a><a href="#pricing">Pricing</a></nav>
   <button className="promotion-header-cta" onClick={onEnter}>Explore courses ↗</button>
  </header>
  <section className="promotion-hero">
   <div><p className="promotion-eyebrow">AVIATION LEARNING FOR EVERY PART OF THE INDUSTRY</p><h1>Prepare with purpose.<br/><em>Qualify with confidence.</em></h1>
    <p className="promotion-lede">Learning and professional development for the people who keep aviation moving, from pilots and aircraft maintenance engineers to flight dispatchers and other aviation personnel. Explore role-relevant topics and build your knowledge one step at a time.</p>
    <div className="promotion-actions"><button className="promotion-primary" onClick={onEnter}>Try 50 Free Questions →</button><a className="promotion-secondary" href="#topics">View Courses</a></div>
    <p className="promotion-note">✓ Study on mobile, at your pace, wherever you are.</p>
   </div>
   <div className="promotion-visual"><div className="promotion-visual-card"><span>MAINTENANCE KNOWLEDGE · 01/04</span><b>✈</b><hr/><strong>B1 / B2</strong><small>PART-66 PREPARATION</small></div><span className="promotion-visual-tag">BUILT FOR ALL AVIATION PERSONNEL</span></div>
  </section>
  <section className="promotion-proof"><div><b>{count(stats.students)}</b><span>Registered learners</span></div><div><b>{count(stats.questions)}</b><span>Practice questions</span></div><div><b>75%</b><span>Reported pass rate</span></div><p>Real platform figures. No inflated success claims.</p></section>
  <section className="promotion-section" id="topics"><div className="promotion-heading"><div><p className="promotion-eyebrow">YOUR STUDY PLAN STARTS HERE</p><h2>Train across the<br/><em>right topics.</em></h2></div><p>Build a stronger foundation across aviation operations, technical practice and safety. Whether you work in the cockpit, hangar, operations control or dispatch, explore topics that support your role.</p></div>
   <div className="promotion-topic-grid">{topics.map(t=><a className="promotion-topic" href={`/topics/${t.slug}/`} key={t.slug}><div><span>{t.tag}</span><b>{t.code}</b></div><h3>{t.title}</h3><p>{t.copy}</p><strong>Explore topic ↗</strong></a>)}</div>
  </section>
  <section className="promotion-how" id="how"><div><p className="promotion-eyebrow">A CLEAR ROUTE TO READINESS</p><h2>Study smarter.<br/><em>Know your gaps.</em></h2><p>Make each practice session count with a simple learning flow.</p></div><div className="promotion-steps"><article><b>01</b><div><h3>Try free practice</h3><p>Get familiar with aviation knowledge questions and test your understanding.</p></div></article><article><b>02</b><div><h3>Find weak topics</h3><p>Review explanations and identify the subjects that need more attention.</p></div></article><article><b>03</b><div><h3>Build your readiness</h3><p>Continue learning with structured courses and a larger question bank.</p></div></article></div></section>
  <section className="promotion-section" id="pricing"><div className="promotion-heading"><div><p className="promotion-eyebrow">SIMPLE STUDY OPTIONS</p><h2>Choose your<br/><em>next level.</em></h2></div><p>Start with free learning, then choose a plan when you are ready for more practice and exam preparation tools.</p></div>
   <div className="promotion-prices"><article><small>START HERE</small><h3>Free</h3><b>₦0</b><p>Explore available courses and get started with your learning.</p><ul><li>Selected free learning</li><li>Course previews</li><li>Community updates when available</li></ul><button onClick={onEnter}>Explore free access →</button></article><article className="promotion-featured"><small>FLEXIBLE ACCESS</small><h3>Premium Monthly</h3><b>Coming soon</b><p>For learners who want ongoing practice and structured preparation.</p><ul><li>Expanded question practice</li><li>Timed mock exams</li><li>Explanations and progress insights</li></ul><button onClick={onEnter}>Explore courses →</button></article><article><small>LONG-TERM ACCESS</small><h3>Premium One-time</h3><b>Coming soon</b><p>One payment for learners who prefer a longer access period.</p><ul><li>Premium learning access</li><li>Exam preparation resources</li><li>Progress tracking</li></ul><button onClick={onEnter}>Explore courses →</button></article></div>
  </section>
  <section className="promotion-faq"><div><p className="promotion-eyebrow">GOOD TO KNOW</p><h2>Frequently asked<br/><em>questions.</em></h2></div><div>{[['Who is NCAA Prep for?','It is designed for aviation personnel across roles, including pilots, aircraft maintenance engineers, flight dispatchers and other aviation professionals, as well as learners preparing for relevant assessments.'],['Can I study on my phone?','Yes. The platform is designed to work on mobile screens as well as desktop devices.'],['Does the platform guarantee a pass?','No. Practice can help you prepare, but examination outcomes depend on your knowledge, preparation and the applicable assessment.'],['Are Premium prices available now?','Premium pricing is being finalised and will be published when confirmed.']].map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>
  <section className="promotion-final"><p className="promotion-eyebrow">YOUR NEXT STUDY SESSION STARTS HERE</p><h2>Make every question<br/><em>move you forward.</em></h2><button className="promotion-primary" onClick={onEnter}>Explore Courses →</button></section>
  <footer className="promotion-footer"><a className="promotion-brand" href="/"><span className="promotion-brand-mark">N</span><span>NCAA <b>PREP</b><small>AVIATION LEARNING</small></span></a><div><a href="/privacy.html">Privacy</a><a href="mailto:olemilek100@gmail.com">Support</a><button onClick={onFleet}>Aircraft role briefs</button></div><p>© {new Date().getFullYear()} NCAA Prep. For learning and exam preparation.</p></footer>
  <div className="promotion-mobile-cta"><button onClick={onEnter}>Start learning →</button></div>
 </main>;
};
export default PromotionLandingView;
