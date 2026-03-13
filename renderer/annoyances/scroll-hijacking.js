// renderer/annoyances/scroll-hijacking.js
// Slows scroll to 0.3x speed and adds an overshoot snap on scroll end.

const id = 'scroll-hijacking';

const triggerCondition = { type: 'passive', delay: 30000 };

const priority = 1;

let wheelHandler = null;
let debounceTimer = null;
let mainContent = null;

function getSnapTarget(container) {
  const sections = Array.from(container.querySelectorAll('.content-section'));
  if (!sections.length) return null;

  const containerTop = container.getBoundingClientRect().top;
  const currentScroll = container.scrollTop;

  let nearest = null;
  let nearestDist = Infinity;

  sections.forEach(section => {
    const sectionTop = section.getBoundingClientRect().top - containerTop + currentScroll;
    const dist = Math.abs(sectionTop - currentScroll);
    if (dist < nearestDist) {
      nearestDist = dist;
      nearest = sectionTop;
    }
  });

  return nearest;
}

function animateOvershoot(container, target) {
  const overshootTarget = target + 50;
  const startScroll = container.scrollTop;
  const startTime = performance.now();
  const overshootDuration = 150;
  const snapDuration = 300;

  function easeOut(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function overshootStep(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / overshootDuration, 1);
    container.scrollTop = startScroll + (overshootTarget - startScroll) * easeOut(progress);
    if (progress < 1) {
      requestAnimationFrame(overshootStep);
    } else {
      // Now ease back to the true snap target
      const snapStart = container.scrollTop;
      const snapStartTime = performance.now();

      function snapStep(now2) {
        const elapsed2 = now2 - snapStartTime;
        const progress2 = Math.min(elapsed2 / snapDuration, 1);
        container.scrollTop = snapStart + (target - snapStart) * easeOut(progress2);
        if (progress2 < 1) {
          requestAnimationFrame(snapStep);
        }
      }
      requestAnimationFrame(snapStep);
    }
  }

  requestAnimationFrame(overshootStep);
}

function activate() {
  mainContent = document.getElementById('main-content');
  if (!mainContent) return;

  wheelHandler = (e) => {
    e.preventDefault();
    mainContent.scrollTop += e.deltaY * 0.3;

    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      const snapTarget = getSnapTarget(mainContent);
      if (snapTarget !== null) {
        animateOvershoot(mainContent, snapTarget);
      }
    }, 150);
  };

  mainContent.addEventListener('wheel', wheelHandler, { passive: false });
}

function dismiss() {
  if (mainContent && wheelHandler) {
    mainContent.removeEventListener('wheel', wheelHandler, { passive: false });
    wheelHandler = null;
  }
  if (debounceTimer) {
    clearTimeout(debounceTimer);
    debounceTimer = null;
  }
  mainContent = null;
}

export const scrollHijacking = {
  id,
  triggerCondition,
  priority,
  activate,
  dismiss,
};
