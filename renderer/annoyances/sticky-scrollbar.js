// renderer/annoyances/sticky-scrollbar.js
// Custom scrollbar that "sticks" to your cursor on first click and releases on second.

const id = 'sticky-scrollbar';

const triggerCondition = { type: 'passive', delay: 0 };

const priority = 1;

let mainContent = null;
let track = null;
let thumb = null;
let isStuck = false;
let grabOffset = 0;
let scrollHandler = null;
let resizeObserver = null;
let mouseMoveHandler = null;
let thumbMousedownHandler = null;

function updateThumb() {
  if (!mainContent || !thumb || !track) return;

  const scrollHeight = mainContent.scrollHeight;
  const clientHeight = mainContent.clientHeight;
  const trackHeight = track.clientHeight;

  if (scrollHeight <= clientHeight) {
    thumb.style.display = 'none';
    return;
  }
  thumb.style.display = 'block';

  const thumbHeight = Math.max(30, (clientHeight / scrollHeight) * trackHeight);
  thumb.style.height = thumbHeight + 'px';

  const maxScrollTop = scrollHeight - clientHeight;
  const maxThumbTop = trackHeight - thumbHeight;
  const scrollRatio = mainContent.scrollTop / maxScrollTop;
  thumb.style.top = (scrollRatio * maxThumbTop) + 'px';
}

function activate() {
  mainContent = document.getElementById('main-content');
  if (!mainContent) return;

  mainContent.style.position = 'relative';

  track = document.createElement('div');
  track.className = 'custom-scrollbar';
  track.style.height = '100%';

  thumb = document.createElement('div');
  thumb.className = 'custom-scrollbar-thumb';

  track.appendChild(thumb);
  mainContent.appendChild(track);

  updateThumb();

  scrollHandler = () => {
    if (!isStuck) updateThumb();
  };
  mainContent.addEventListener('scroll', scrollHandler);

  resizeObserver = new ResizeObserver(() => {
    updateThumb();
  });
  resizeObserver.observe(mainContent);

  thumbMousedownHandler = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isStuck) {
      // First click: grab and stick
      isStuck = true;
      grabOffset = e.clientY - thumb.getBoundingClientRect().top;
      thumb.classList.add('stuck');
    } else {
      // Second click: release
      isStuck = false;
      thumb.classList.remove('stuck');
    }
  };
  thumb.addEventListener('mousedown', thumbMousedownHandler);

  mouseMoveHandler = (e) => {
    if (!isStuck || !mainContent || !track || !thumb) return;

    const trackRect = track.getBoundingClientRect();
    const thumbHeight = thumb.clientHeight;
    const trackHeight = track.clientHeight;

    let newTop = e.clientY - trackRect.top - grabOffset;
    newTop = Math.max(0, Math.min(newTop, trackHeight - thumbHeight));

    thumb.style.top = newTop + 'px';

    const scrollHeight = mainContent.scrollHeight;
    const clientHeight = mainContent.clientHeight;
    const maxScrollTop = scrollHeight - clientHeight;
    const maxThumbTop = trackHeight - thumbHeight;
    const scrollRatio = maxThumbTop > 0 ? newTop / maxThumbTop : 0;
    mainContent.scrollTop = scrollRatio * maxScrollTop;
  };
  document.addEventListener('mousemove', mouseMoveHandler);
}

function dismiss() {
  if (scrollHandler && mainContent) {
    mainContent.removeEventListener('scroll', scrollHandler);
    scrollHandler = null;
  }
  if (resizeObserver) {
    resizeObserver.disconnect();
    resizeObserver = null;
  }
  if (mouseMoveHandler) {
    document.removeEventListener('mousemove', mouseMoveHandler);
    mouseMoveHandler = null;
  }
  if (thumbMousedownHandler && thumb) {
    thumb.removeEventListener('mousedown', thumbMousedownHandler);
    thumbMousedownHandler = null;
  }
  if (track) {
    track.remove();
    track = null;
    thumb = null;
  }
  isStuck = false;
  mainContent = null;
}

export const stickyScrollbar = {
  id,
  triggerCondition,
  priority,
  activate,
  dismiss,
};
