/* ============================================
   Claude Code CLI Manual - Main JavaScript
   ============================================ */

document.addEventListener('DOMContentLoaded', function () {

  // --- Sidebar Toggle (mobile) ---
  const sidebarToggle = document.querySelector('.sidebar-toggle');
  const sidebar = document.querySelector('.sidebar');
  const overlay = document.querySelector('.sidebar-overlay');

  if (sidebarToggle && sidebar) {
    sidebarToggle.addEventListener('click', function () {
      sidebar.classList.toggle('open');
      if (overlay) overlay.classList.toggle('active');
    });
  }

  if (overlay) {
    overlay.addEventListener('click', function () {
      sidebar.classList.remove('open');
      overlay.classList.remove('active');
    });
  }

  // --- Active Page Highlighting ---
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  const sidebarLinks = document.querySelectorAll('.sidebar-nav a');

  sidebarLinks.forEach(function (link) {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  // --- Copy Button for Code Blocks ---
  document.querySelectorAll('.copy-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const codeBlock = btn.closest('pre').querySelector('code');
      if (!codeBlock) return;

      const text = codeBlock.textContent;
      navigator.clipboard.writeText(text).then(function () {
        const originalText = btn.innerHTML;
        btn.innerHTML = '&#10003; Copied!';
        btn.classList.add('copied');
        setTimeout(function () {
          btn.innerHTML = originalText;
          btn.classList.remove('copied');
        }, 2000);
      }).catch(function () {
        // Fallback for older browsers
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        const originalText = btn.innerHTML;
        btn.innerHTML = '&#10003; Copied!';
        btn.classList.add('copied');
        setTimeout(function () {
          btn.innerHTML = originalText;
          btn.classList.remove('copied');
        }, 2000);
      });
    });
  });

  // --- Dark Mode Toggle ---
  const themeToggle = document.querySelector('.theme-toggle');
  if (themeToggle) {
    // Load saved theme
    const savedTheme = localStorage.getItem('claude-manual-theme');
    if (savedTheme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
      themeToggle.textContent = '\u2600';
    }

    themeToggle.addEventListener('click', function () {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      if (isDark) {
        document.documentElement.removeAttribute('data-theme');
        themeToggle.textContent = '\u263D';
        localStorage.setItem('claude-manual-theme', 'light');
      } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        themeToggle.textContent = '\u2600';
        localStorage.setItem('claude-manual-theme', 'dark');
      }
    });
  }

  // --- Smooth scroll for anchor links ---
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // --- Back to Top Button ---
  var backToTop = document.createElement('button');
  backToTop.className = 'back-to-top';
  backToTop.innerHTML = '\u2191';
  backToTop.setAttribute('aria-label', 'Back to top');
  backToTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  document.body.appendChild(backToTop);

  window.addEventListener('scroll', function () {
    if (window.scrollY > 400) {
      backToTop.classList.add('visible');
    } else {
      backToTop.classList.remove('visible');
    }
  });

  // --- Sidebar Search / Filter ---
  var sidebarEl = document.querySelector('.sidebar');
  if (sidebarEl) {
    var searchDiv = document.createElement('div');
    searchDiv.className = 'sidebar-search';
    var isZh = document.documentElement.lang === 'zh';
    searchDiv.innerHTML = '<input type="text" placeholder="' + (isZh ? '\u641C\u5C0B\u7AE0\u7BC0...' : 'Search chapters...') + '">';
    sidebarEl.insertBefore(searchDiv, sidebarEl.firstChild);

    var searchInput = searchDiv.querySelector('input');
    var navItems = sidebarEl.querySelectorAll('.sidebar-nav li');

    searchInput.addEventListener('input', function () {
      var query = this.value.toLowerCase().trim();
      navItems.forEach(function (li) {
        var text = li.textContent.toLowerCase();
        if (query === '' || text.indexOf(query) !== -1) {
          li.classList.remove('search-hidden');
        } else {
          li.classList.add('search-hidden');
        }
      });
    });
  }

  // --- Progress Tracking (mark chapters as read) ---
  var STORAGE_KEY = 'claude-manual-progress';

  function getProgress() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    } catch (e) { return {}; }
  }

  function saveProgress(data) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) {}
  }

  // Mark current page as read after 10 seconds
  var currentPage = window.location.pathname.split('/').pop() || 'index.html';
  if (currentPage && currentPage !== 'index.html') {
    setTimeout(function () {
      var progress = getProgress();
      progress[currentPage] = true;
      saveProgress(progress);
      updateCheckmarks();
    }, 10000);
  }

  // Add checkmarks to sidebar links for completed pages
  function updateCheckmarks() {
    var progress = getProgress();
    document.querySelectorAll('.sidebar-nav a').forEach(function (link) {
      var href = link.getAttribute('href');
      if (!link.querySelector('.check-mark')) {
        var span = document.createElement('span');
        span.className = 'check-mark';
        span.textContent = '\u2713';
        link.appendChild(span);
      }
      if (progress[href]) {
        link.classList.add('completed');
      }
    });
  }
  updateCheckmarks();

  // --- Floating Table of Contents ---
  var mainContent = document.querySelector('.main-content');
  if (mainContent) {
    var headings = mainContent.querySelectorAll('h2, h3');
    if (headings.length > 3) {
      var tocDiv = document.createElement('div');
      tocDiv.className = 'page-toc';
      var isZhPage = document.documentElement.lang === 'zh';
      var tocHTML = '<div class="page-toc-title">' + (isZhPage ? '本頁目錄' : 'On This Page') + '</div><ul>';

      headings.forEach(function (h, i) {
        if (!h.id) {
          h.id = 'section-' + i;
        }
        var cls = h.tagName === 'H3' ? ' class="toc-h3"' : '';
        var text = h.textContent.length > 40 ? h.textContent.substring(0, 38) + '...' : h.textContent;
        tocHTML += '<li><a href="#' + h.id + '"' + cls + '>' + text + '</a></li>';
      });

      tocHTML += '</ul>';
      tocDiv.innerHTML = tocHTML;
      document.body.appendChild(tocDiv);

      // Highlight active TOC item on scroll
      var tocLinks = tocDiv.querySelectorAll('a');
      var headingOffsets = [];

      function updateOffsets() {
        headingOffsets = [];
        headings.forEach(function (h, i) {
          headingOffsets.push({ id: h.id, top: h.getBoundingClientRect().top + window.scrollY - 100 });
        });
      }
      updateOffsets();

      window.addEventListener('scroll', function () {
        var scrollPos = window.scrollY;
        var activeIdx = 0;
        for (var i = headingOffsets.length - 1; i >= 0; i--) {
          if (scrollPos >= headingOffsets[i].top) {
            activeIdx = i;
            break;
          }
        }
        tocLinks.forEach(function (link, i) {
          if (i === activeIdx) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      });

      window.addEventListener('resize', updateOffsets);
    }
  }

  // --- Dynamic Favicon ---
  var favicon = document.createElement('link');
  favicon.rel = 'icon';
  favicon.type = 'image/svg+xml';
  favicon.href = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">&#9678;</text></svg>';
  document.head.appendChild(favicon);

});
