import React from 'react';
import Link from 'next/link';
import Header from '../../components/navigation/Header';
import Footer from '../../components/navigation/Footer';
import { Feather, Heart, Sparkles, BookOpen, Quote, HelpCircle } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="flex flex-col min-h-screen bg-bg-base text-text-primary transition-all duration-300">
      <Header />

      <main className="flex-grow max-w-3xl w-full mx-auto px-4 py-16 space-y-16 fade-in">
        
        {/* Intro */}
        <section className="text-center space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-accent-gold/25 bg-accent-gold/5 text-accent-gold font-manrope text-[10px] font-semibold uppercase tracking-wider">
            <Feather className="w-3.5 h-3.5" />
            <span>Our Origin Story</span>
          </div>
          
          <h1 className="font-playfair text-4xl md:text-5xl font-bold tracking-tight text-text-primary">
            Behind the Silent Shelves
          </h1>
          
          <p className="font-cormorant text-lg md:text-xl text-text-muted italic max-w-xl mx-auto leading-relaxed">
            "A digital space designed for slow breathing, deep reading, and the beauty of quiet words."
          </p>
        </section>

        {/* Visual Divider / Large Quote */}
        <section className="bg-bg-secondary/40 border border-border-custom rounded-2xl p-8 text-center space-y-4">
          <Quote className="w-8 h-8 text-accent-gold/30 mx-auto" />
          <p className="font-cormorant text-xl italic leading-relaxed text-text-primary max-w-md mx-auto">
            "We live in a world that suffers from a surplus of noise. To write is to carve out a room for silence; to read is to step inside it."
          </p>
          <div className="font-manrope text-[10px] text-accent-gold uppercase font-bold tracking-wider">
            Curator Philosophy
          </div>
        </section>

        {/* Narrative columns */}
        <section className="font-manrope text-sm text-text-muted space-y-8 leading-relaxed">
          
          <div className="space-y-3">
            <h2 className="font-playfair text-xl md:text-2xl font-bold text-text-primary">The Vision</h2>
            <p>
              Whispers of the Library was born in the winter of 2026. In an era dominated by hyper-speed updates, social feeds, and endless scrolling, we realized that reading had lost its quietness. We were no longer entering sentences; we were skimming over them.
            </p>
            <p>
              We wanted to build an antidote. A website that feels like entering a real, quiet stone library at midnight. A place of warm lighting, soft shadow, cream papers, and timeless typography.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="font-playfair text-xl md:text-2xl font-bold text-text-primary">Our Writing Creed</h2>
            <p>
              Here, writers are not content creators. They are thinkers, poets, and storytellers. There are no algorithmic recommendations, no clickbait titles, and no metrics for the sake of attention. We measure success by the depth of resonance, not the speed of the scroll.
            </p>
            <ul className="space-y-3.5 pl-4 border-l-2 border-border-custom mt-4 font-medium text-text-primary text-xs">
              <li className="flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-accent-gold mt-0.5 flex-shrink-0" />
                <span><strong>Minimal Design</strong>: Everything else is muted to let the words speak.</span>
              </li>
              <li className="flex items-start gap-2">
                <BookOpen className="w-4 h-4 text-accent-green mt-0.5 flex-shrink-0" />
                <span><strong>No Pressure</strong>: Write drafts, save ideas, publish when you feel ready.</span>
              </li>
              <li className="flex items-start gap-2">
                <Heart className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                <span><strong>Emotional Responses</strong>: We react to the feelings behind the text, not just a thumbs-up.</span>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="font-playfair text-xl md:text-2xl font-bold text-text-primary">Join the Library</h2>
            <p>
              If you seek a quiet space to read deep poetry, slow-paced short stories, and philosophical reflections, you have found your home. Anyone is welcome to read, bookmark, and follow our curators. If you feel called to contribute, sign up to create your own writer card.
            </p>
          </div>

        </section>

        {/* Contributing Link */}
        <section className="text-center pt-8 border-t border-border-custom space-y-4">
          <h3 className="font-playfair text-lg font-bold text-text-primary">Ready to place a book on our shelves?</h3>
          <Link
            href="/auth"
            className="inline-flex items-center gap-1.5 px-6 py-2.5 bg-text-primary text-bg-base hover:bg-accent-gold hover:text-bg-base rounded-full font-manrope text-xs font-semibold transition-all cursor-pointer"
          >
            <span>Create Writer Profile</span>
          </Link>
        </section>

      </main>

      <Footer />
    </div>
  );
}
