"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Download, Mail } from "lucide-react";

import { site } from "@/lib/site";
import { useCopyEmail } from "@/hooks/use-copy-email";

/** Phone-only action bar that appears once the hero (and its CTAs) scrolls away. */
export function MobileCta() {
  const [visible, setVisible] = useState(false);
  const { copied, copy } = useCopyEmail();

  useEffect(() => {
    const hero = document.getElementById("top");
    if (!hero) return;
    const io = new IntersectionObserver(([entry]) => setVisible(!entry.isIntersecting), {
      rootMargin: "-40% 0px 0px 0px",
    });
    io.observe(hero);
    return () => io.disconnect();
  }, []);

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-x-0 bottom-0 z-40 border-t border-cream/15 bg-navy/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl lg:hidden"
        >
          <div className="mx-auto flex max-w-md gap-2">
            <a
              href={site.resumePdf}
              download
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-coral text-sm font-semibold text-navy"
            >
              <Download className="size-4" />
              Résumé
            </a>
            <button
              type="button"
              onClick={copy}
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-cream/35 text-sm font-semibold text-cream"
            >
              {copied ? <Check className="size-4" /> : <Mail className="size-4" />}
              {copied ? "Copied" : "Copy email"}
            </button>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
