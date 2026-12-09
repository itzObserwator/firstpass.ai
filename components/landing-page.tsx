'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { Activity, CalendarDays, Check, ChevronDown, Heart, Layers3, Menu, MessageCircle, Network, Play, Plus, ShieldCheck, Sparkles, Workflow, X } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { Button } from '@/components/ui/button';

const CareNetwork = dynamic(() => import('./care-network'), { ssr: false });
const stages = [
  { name: 'Before the visit', label: 'A reassuring first step.', description: 'Help patients prepare with simpler scheduling, registration, and timely communication.', icon: CalendarDays, items: ['Appointment scheduling', 'Digital registration', 'Pre-visit communication'], event: 'Your appointment is confirmed', detail: 'Everything you need for your upcoming visit, in one place.', action: 'View appointment', time: 'Before your visit' },
  { name: 'During the visit', label: 'Less friction. More care.', description: 'Connect check-in, queues, and visit updates to help patients navigate their care.', icon: Activity, items: ['Smart check-in', 'Digital queue management', 'Real-time visit updates'], event: 'You’re checked in', detail: 'Your care team knows you have arrived. We’ll keep you updated.', action: 'View visit details', time: 'During your visit' },
  { name: 'After the visit', label: 'Care that stays connected.', description: 'Keep the conversation going with follow-up communication and patient feedback.', icon: Heart, items: ['Follow-up workflows', 'Patient feedback', 'Ongoing engagement'], event: 'A little follow-up, for you', detail: 'Tell us about your visit and stay connected to your care team.', action: 'Share feedback', time: 'After your visit' },
];
const modules = [
  { icon: Network, name: 'Journey intelligence', text: 'See the patient journey as a connected whole.' },
  { icon: Heart, name: 'Patient experience', text: 'Listen at the moments that matter.' },
  { icon: Workflow, name: 'Engagement workflows', text: 'Coordinate communication across touchpoints.' },
  { icon: Activity, name: 'Analytics & visibility', text: 'Bring operational insights into view.' },
  { icon: Layers3, name: 'Integrations', text: 'Connect with your healthcare systems.' },
  { icon: Sparkles, name: 'AI agents', text: 'Support teams with intelligent automation.' },
];
const faqs = [
  ['What is Firstpass?', 'Firstpass is Vectramind’s patient experience and engagement platform. It connects communication, workflows, and visibility across the patient journey.'],
  ['Who is it designed for?', 'Healthcare organizations looking to connect the patient experience and support their operational teams. Speak with Vectramind about your specific organization and needs.'],
  ['Can it connect to our existing systems?', 'Integrations are part of the Firstpass platform. The Vectramind team can discuss compatibility, requirements, and implementation for your existing environment.'],
  ['How can I see the platform?', 'Use the demo contact below to email Vectramind. Share your organization and what you’d like to explore so the team can arrange a relevant conversation.'],
];

export default function LandingPage() {
  const [stage, setStage] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [exampleOpen, setExampleOpen] = useState(false);
  const reduced = useReducedMotion();
  const current = stages[stage];
  const StageIcon = current.icon;
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <header className="header">
      <div className="container nav">
        <a href="#" className="brand" aria-label="Firstpass home"><span className="brand-symbol">f<span /></span><span>firstpass<span className="brand-dot">.</span><small>BY VECTRAMIND</small></span></a>
        <nav className={menuOpen ? 'nav-links open' : 'nav-links'} aria-label="Main navigation">
          {[['Platform', '#platform'], ['Patient journey', '#journey'], ['About us', '#about']].map(([title, href]) => <a key={title} href={href} onClick={() => setMenuOpen(false)}>{title}</a>)}
          <Button asChild className="mobile-demo"><a href="#contact" onClick={() => setMenuOpen(false)}>Book a demo</a></Button>
        </nav>
        <Button asChild className="desktop-demo"><a href="#contact">Book a demo</a></Button>
        <button className="menu-button" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
      </div>
    </header>
    <main id="main">
      <section className="hero">
        <div className="container hero-grid">
          <motion.div className="hero-copy" initial={reduced ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7 }}>
            <div className="eyebrow"><span className="eyebrow-icon"><Plus size={13} /></span> THE PATIENT EXPERIENCE PLATFORM</div>
            <h1>Care connected.<br /><span>People first.</span></h1>
            <p className="hero-description">Every patient deserves a connected experience. Bring every touchpoint together with Firstpass by Vectramind.</p>
            <div className="hero-actions"><Button asChild size="lg"><a href="#contact">Let’s connect</a></Button><a className="text-button" href="#journey"><span className="play-icon"><Play size={12} fill="currentColor" /></span>Explore the journey</a></div>
            <div className="hero-note"><ShieldCheck size={17} />Built around people. Designed for healthcare.</div>
          </motion.div>
          <div className="hero-visual">
            <div className="visual-grid" />
            <div className="orbit-label orbit-top"><span className="small-icon"><CalendarDays size={16} /></span>A better beginning</div>
            <CareNetwork />
            <div className="network-label">CONNECTED CARE</div>
            <div className="orbit-label orbit-right"><span className="small-icon mint"><Heart size={16} /></span>A more human experience</div>
            <div className="journey-preview"><div className="preview-icon"><Check size={18} /></div><div><strong>Every touchpoint, connected.</strong><span>Before. During. Beyond the visit.</span></div><div className="preview-wave"><i /><i /><i /><i /><i /></div></div>
            <div className="visual-caption">One patient. One connected journey.</div>
          </div>
        </div>
        <div className="container hero-bottom"><span>BUILT FOR A MORE CONNECTED HEALTHCARE EXPERIENCE</span><div><span>Patients</span><i /><span>Care teams</span><i /><span>Healthcare organizations</span></div></div>
      </section>

      <section id="journey" className="section journey-section">
        <div className="container">
          <div className="section-top"><div><div className="eyebrow">THE WHOLE JOURNEY</div><h2>Care is a journey.<br />Make every moment count.</h2></div><p>From the first appointment to the next conversation, create a more connected experience.</p></div>
          <div className="journey-panel">
            <div className="journey-content">
              <div className="stage-tabs" role="tablist" aria-label="Patient journey stages">{stages.map((item, i) => <button key={item.name} id={`stage-${i}`} role="tab" aria-selected={i === stage} aria-controls={`stage-panel-${i}`} tabIndex={i === stage ? 0 : -1} onClick={() => { setStage(i); setExampleOpen(false); }} onKeyDown={event => { if (['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) { event.preventDefault(); const next = event.key === 'Home' ? 0 : event.key === 'End' ? 2 : (i + (event.key === 'ArrowRight' ? 1 : 2)) % 3; setStage(next); setExampleOpen(false); document.getElementById(`stage-${next}`)?.focus(); } }}>{item.name}</button>)}</div>
              <div role="tabpanel" id={`stage-panel-${stage}`} aria-labelledby={`stage-${stage}`} tabIndex={0} className="stage-content"><span className="stage-icon"><StageIcon size={24} /></span><h3>{current.label}</h3><p>{current.description}</p><ul>{current.items.map(item => <li key={item}><Check size={16} />{item}</li>)}</ul></div>
            </div>
            <div className="journey-demo"><span className="demo-label">ILLUSTRATIVE PATIENT EXPERIENCE</span><div className="phone-card"><div className="phone-top"><span className="phone-brand">firstpass<span>.</span></span><Heart size={19} /></div><span className="phone-greeting">Hello, Alex</span><h4>A little clarity.<br />A lot of reassurance.</h4><div className="notification"><div className="notification-icon"><StageIcon size={20} /></div><small>{current.time}</small><strong>{current.event}</strong><p>{current.detail}</p><Button variant="secondary" className="notification-button" onClick={() => setExampleOpen(!exampleOpen)} aria-expanded={exampleOpen}>{exampleOpen ? 'Close preview' : current.action}</Button>{exampleOpen && <div className="example-detail" role="status">{stage === 0 ? 'Example appointment · General consultation · Monday, 10:00 AM. Please arrive 15 minutes early.' : stage === 1 ? 'Example visit · Reception check-in complete. Your next step is consultation.' : 'Thank you for exploring this example. A live feedback experience would collect your visit rating here.'}</div>}</div><div className="phone-footer"><ShieldCheck size={14} />A connected care experience</div></div><div className="demo-decoration"><Plus size={25} /></div></div>
          </div>
        </div>
      </section>

      <section id="platform" className="section platform-section"><div className="container"><div className="center-heading"><div className="eyebrow">ONE PLATFORM. SHARED INTELLIGENCE.</div><h2>Everything connects.<br />Everyone moves forward.</h2><p>Bring your patient experience together with six connected capabilities.</p></div><div className="modules">{modules.map(({ icon: Icon, name, text }) => <article className="module" key={name}><span className="module-icon"><Icon size={24} strokeWidth={1.6} /></span><h3>{name}</h3><p>{text}</p></article>)}</div><a className="platform-link" href="https://firstpass.ai/" target="_blank" rel="noreferrer">Explore Firstpass on the official product site <Plus size={16} /></a></div></section>

      <section id="about" className="about-section"><div className="container about-grid"><div className="about-mark"><span>v</span><Plus size={40} /></div><div><div className="eyebrow">BY VECTRAMIND</div><h2>Technology with<br />a human purpose.</h2><p>Firstpass brings Vectramind’s focus on connected experiences to healthcare. Helping organizations see the journey more clearly, and patients feel more supported along the way.</p><a href="https://vectramind.com/" target="_blank" rel="noreferrer" className="text-button">Get to know Vectramind <Plus size={16} /></a></div></div></section>

      <section className="section faq-section"><div className="container faq-grid"><div><div className="eyebrow">A LITTLE MORE CLARITY</div><h2>Good questions.<br />Clear answers.</h2></div><div className="faqs">{faqs.map(([question, answer]) => <details key={question}><summary>{question}<ChevronDown size={18} /></summary><p>{answer}</p></details>)}</div></div></section>

      <section id="contact" className="contact-section"><div className="container contact-inner"><div className="contact-orbit" aria-hidden="true"><Heart size={36} /></div><div className="eyebrow">LET’S CREATE A BETTER EXPERIENCE</div><h2>The next chapter of care<br />starts with a conversation.</h2><p>Discover what Firstpass could mean for your organization.</p><Button asChild variant="secondary" size="lg"><a href="mailto:sales@vectramind.com?subject=Firstpass%20demo%20request&body=Hello%20Vectramind%2C%0A%0AI%E2%80%99d%20like%20to%20explore%20Firstpass.%0A%0AName%3A%0AOrganization%3A%0ARole%3A%0AWhat%20we%E2%80%99d%20like%20to%20discuss%3A%0A">Request a demo</a></Button><span className="contact-note">Email the Vectramind team at <a href="mailto:sales@vectramind.com">sales@vectramind.com</a></span></div></section>
    </main>
    <footer className="footer"><div className="container footer-top"><a className="footer-brand" href="#">firstpass<span>.</span><small>A Vectramind product.</small></a><p>Connected experiences.<br />More human care.</p><div><a href="#platform">Platform</a><a href="#journey">Patient journey</a><a href="#contact">Contact</a></div></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} Vectramind. All rights reserved.</span><a href="https://firstpass.ai/" target="_blank" rel="noreferrer">Official Firstpass website</a></div></footer>
  </>;
}
