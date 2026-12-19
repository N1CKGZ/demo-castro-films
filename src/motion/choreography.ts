import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText, Flip);

export interface MotionController {
  pauseScroll: () => void;
  resumeScroll: () => void;
  scrollToElement: (target: HTMLElement) => void;
  refresh: () => void;
  destroy: () => void;
}

let activeLenis: Lenis | null = null;

export function initMotion(): MotionController {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector<HTMLElement>('.site-header');

  const updateScrollChrome = () => {
    const scrollTop = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, scrollTop / maxScroll));
    document.documentElement.style.setProperty('--scroll-progress', progress.toFixed(4));
    if (header) {
      header.classList.toggle('is-scrolled', scrollTop > 24);
    }
  };

  window.addEventListener('scroll', updateScrollChrome, { passive: true });
  updateScrollChrome();

  const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.desktop-nav .nav-link'));
  const trackedSections = navLinks
    .map((link) => link.getAttribute('href')?.replace(/^#/, ''))
    .filter((id): id is string => Boolean(id))
    .map((id) => document.getElementById(id))
    .filter((el): el is HTMLElement => Boolean(el));

  let navObserver: IntersectionObserver | null = null;
  if ('IntersectionObserver' in window && trackedSections.length > 0) {
    navObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const activeId = `#${entry.target.id}`;
            for (const link of navLinks) {
              if (link.getAttribute('href') === activeId) {
                link.setAttribute('aria-current', 'true');
              } else {
                link.removeAttribute('aria-current');
              }
            }
          }
        }
      },
      { rootMargin: '-32% 0px -56% 0px', threshold: 0 }
    );
    trackedSections.forEach((sec) => navObserver?.observe(sec));
  }

  const mm = gsap.matchMedia();

  mm.add(
    {
      reduceMotion: '(prefers-reduced-motion: reduce)',
      desktop: '(min-width: 901px) and (prefers-reduced-motion: no-preference)',
      mobile: '(max-width: 900px) and (prefers-reduced-motion: no-preference)',
    },
    (context) => {
      const { reduceMotion, desktop } = context.conditions!;
      const craftChapters = document.querySelector<HTMLElement>('.craft-chapters');

      if (reduceMotion) {
        gsap.set('[data-curtain], [data-hero-plate], [data-split-hero]', {
          clearProps: 'all',
          opacity: 1,
          clipPath: 'none',
        });
        craftChapters?.classList.remove('has-active-tracking');
        return;
      }

      let tickerCb: ((time: number) => void) | null = null;
      if (desktop && window.matchMedia('(pointer: fine)').matches) {
        activeLenis = new Lenis({
          duration: 1.05,
          smoothWheel: true,
          lerp: 0.1,
        });
        activeLenis.on('scroll', ScrollTrigger.update);
        activeLenis.on('scroll', updateScrollChrome);
        tickerCb = (time: number) => activeLenis?.raf(time * 1000);
        gsap.ticker.add(tickerCb);
        gsap.ticker.lagSmoothing(0);
      }

      let splitInstance: SplitText | null = null;
      const heroTitle = document.querySelector<HTMLElement>('[data-split-hero]');
      const heroPlate = document.querySelector<HTMLElement>('[data-hero-plate]');
      const heroImg = heroPlate?.querySelector<HTMLImageElement>('img');

      const runHero = () => {
        if (heroTitle) {
          splitInstance = SplitText.create(heroTitle, {
            type: 'lines',
            mask: 'lines',
            linesClass: 'split-line-item',
          });
          gsap.from(splitInstance.lines, {
            yPercent: 104,
            duration: 0.84,
            stagger: 0.065,
            ease: 'power3.out',
            clearProps: 'transform',
          });
        }

        if (heroPlate) {
          gsap.fromTo(
            heroPlate,
            { clipPath: 'inset(7% 0% 0% 0%)' },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              duration: 0.92,
              ease: 'power3.out',
              clearProps: 'clipPath',
            }
          );
        }

        if (heroImg) {
          gsap.fromTo(
            heroImg,
            { scale: 1.06 },
            {
              scale: 1,
              duration: 1.1,
              ease: 'power2.out',
              clearProps: 'transform',
            }
          );
        }
      };

      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(runHero);
      } else {
        runHero();
      }

      const curtainPlates = gsap.utils.toArray<HTMLElement>('[data-curtain]');
      curtainPlates.forEach((plate) => {
        const img = plate.querySelector<HTMLImageElement>('img');
        if (!img) return;

        gsap.fromTo(
          plate,
          { clipPath: 'inset(9% 0% 0% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 0.8,
            ease: 'power3.out',
            clearProps: 'clipPath',
            scrollTrigger: {
              trigger: plate,
              start: 'top 86%',
              once: true,
            },
          }
        );

        gsap.fromTo(
          img,
          { scale: 1.06 },
          {
            scale: 1,
            duration: 1.0,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: plate,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });

      if (craftChapters) {
        const chapters = Array.from(
          craftChapters.querySelectorAll<HTMLElement>('[data-craft-step]')
        );
        const stageMedias = Array.from(
          document.querySelectorAll<HTMLElement>('[data-craft-media]')
        );
        const progressFill = document.querySelector<HTMLElement>('[data-craft-progress]');
        const stageCaption = document.querySelector<HTMLElement>('[data-craft-caption]');
        const stageCounter = document.querySelector<HTMLElement>('[data-craft-counter]');

        const activateStep = (index: number) => {
          chapters.forEach((chapter, i) => {
            chapter.classList.toggle('is-active', i === index);
          });

          stageMedias.forEach((media, i) => {
            const active = i === index;
            if (active && !media.classList.contains('is-active')) {
              const img = media.querySelector('img');
              gsap.fromTo(
                media,
                { clipPath: 'inset(7% 0% 0% 0%)' },
                { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.62, ease: 'power3.out' }
              );
              if (img) {
                gsap.fromTo(img, { scale: 1.05 }, { scale: 1, duration: 0.78, ease: 'power2.out' });
              }
            }
            media.classList.toggle('is-active', active);
          });

          const activeChapter = chapters[index];
          if (progressFill) {
            progressFill.style.width = `${((index + 1) / chapters.length) * 100}%`;
          }
          if (stageCaption && activeChapter?.dataset.caption) {
            stageCaption.textContent = activeChapter.dataset.caption;
          }
          if (stageCounter) {
            stageCounter.textContent = `${index + 1} / ${chapters.length}`;
          }
        };

        chapters.forEach((chapter, idx) => {
          chapter.addEventListener('click', () => activateStep(idx));
        });

        if (desktop) {
          craftChapters.classList.add('has-active-tracking');
          activateStep(0);
          chapters.forEach((chapter, index) => {
            ScrollTrigger.create({
              trigger: chapter,
              start: 'top 56%',
              end: 'bottom 44%',
              onEnter: () => activateStep(index),
              onEnterBack: () => activateStep(index),
            });
          });
        } else {
          activateStep(0);
        }
      }

      return () => {
        splitInstance?.revert();
        if (tickerCb) {
          gsap.ticker.remove(tickerCb);
        }
        if (activeLenis) {
          activeLenis.destroy();
          activeLenis = null;
        }
      };
    }
  );

  return {
    pauseScroll() {
      activeLenis?.stop();
    },
    resumeScroll() {
      activeLenis?.start();
    },
    scrollToElement(target: HTMLElement) {
      if (activeLenis && !prefersReduced) {
        activeLenis.scrollTo(target, { offset: -88, duration: 0.95 });
      } else {
        target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
      }
    },
    refresh() {
      ScrollTrigger.refresh();
    },
    destroy() {
      window.removeEventListener('scroll', updateScrollChrome);
      navObserver?.disconnect();
      mm.revert();
    },
  };
}

export { gsap, Flip, ScrollTrigger };
