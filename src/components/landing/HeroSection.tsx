import { motion } from 'framer-motion';
import { Shield, ArrowRight, Search, FileText, Image, Globe } from 'lucide-react';
import { Button } from '../ui/Button';
import { Link } from 'react-router-dom';
import { APP_TAGLINE } from '../../lib/constants';

export function HeroSection() {
  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-dot-grid-glow">
      <div className="absolute -left-32 top-1/4 h-96 w-96 animate-pulse rounded-full bg-accent-blue/20 blur-3xl" />
      <div className="absolute -right-32 bottom-1/4 h-96 w-96 animate-pulse rounded-full bg-accent-cyan/10 blur-3xl" style={{ animationDelay: '1s' }} />

      <div className="relative z-10 mx-auto max-w-5xl px-4 text-center sm:px-6">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-accent-blue/20 bg-accent-blue/10 px-4 py-1.5 text-sm text-accent-blue">
            <Shield className="h-4 w-4" />
            <span>AI-assisted Content Risk Analysis</span>
          </div>

          <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
            <span className="gradient-text glow-text">AI-Powered</span>
            <br />
            <span className="text-text-primary">Threat Detection</span>
          </h1>

          <p className="mx-auto mb-10 max-w-2xl text-lg leading-relaxed text-text-secondary sm:text-xl">
            {APP_TAGLINE}. Analyse suspicious messages and URLs with explainable AI-assisted risk assessments.
          </p>

          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link to="/auth">
              <Button size="lg" icon={<ArrowRight className="h-5 w-5" />}>Create account</Button>
            </Link>
            <Link to="/auth" state={{ mode: 'signin' }}>
              <Button variant="outline" size="lg">Sign in</Button>
            </Link>
            <a href="#features">
              <Button variant="ghost" size="lg">Learn more</Button>
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mx-auto mt-16 grid max-w-2xl grid-cols-2 gap-4 sm:grid-cols-4"
        >
          {[
            { icon: FileText, label: 'Text Analysis', desc: 'Messages & emails' },
            { icon: Globe, label: 'URL Analysis', desc: 'Links & domains' },
            { icon: Image, label: 'Image OCR', desc: 'Not enabled yet' },
            { icon: Search, label: 'File Inspection', desc: 'Not enabled yet' },
          ].map((item) => (
            <div key={item.label} className="glass-sm p-4 text-center transition-all duration-200 hover:bg-white/[0.07]">
              <item.icon className="mx-auto mb-2 h-6 w-6 text-accent-cyan" />
              <p className="text-sm font-medium text-text-primary">{item.label}</p>
              <p className="mt-0.5 text-xs text-text-muted">{item.desc}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
                }
