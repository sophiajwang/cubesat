// PhoneSat 3.0 Documentation - Shared JavaScript

// Mobile navigation toggle
document.addEventListener('DOMContentLoaded', () => {
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');
  const navOverlay = document.getElementById('nav-overlay');

  if (navToggle && navLinks) {
    function closeNav() {
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      navLinks.classList.remove('open');
      if (navOverlay) navOverlay.classList.remove('visible');
      document.body.style.overflow = '';
    }

    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.contains('open');
      if (isOpen) {
        closeNav();
      } else {
        navToggle.classList.add('open');
        navToggle.setAttribute('aria-expanded', 'true');
        navLinks.classList.add('open');
        if (navOverlay) navOverlay.classList.add('visible');
        document.body.style.overflow = 'hidden';
      }
    });

    if (navOverlay) {
      navOverlay.addEventListener('click', closeNav);
    }

    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', closeNav);
    });
  }

  // Back to top button
  const backToTopBtn = document.getElementById('back-to-top');
  if (backToTopBtn) {
    function updateBackToTop() {
      backToTopBtn.classList.toggle('visible', window.scrollY > 300);
    }

    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    let scrollTimeout;
    window.addEventListener('scroll', () => {
      if (scrollTimeout) return;
      scrollTimeout = setTimeout(() => {
        updateBackToTop();
        scrollTimeout = null;
      }, 50);
    });

    updateBackToTop();
  }

  // Collapsible sections
  initCollapsibleSections();
});

// Initialize collapsible sections
function initCollapsibleSections() {
  const headers = document.querySelectorAll('.section-header');

  headers.forEach(header => {
    const content = header.nextElementSibling;
    if (!content || !content.classList.contains('section-content')) return;

    // Start expanded by default
    header.classList.add('expanded');
    content.classList.add('expanded');

    header.addEventListener('click', () => {
      header.classList.toggle('expanded');
      content.classList.toggle('expanded');
    });
  });
}

// Sortable tables
function makeSortable(table) {
  const headers = table.querySelectorAll('th');
  const tbody = table.querySelector('tbody');
  if (!tbody) return;

  headers.forEach((header, index) => {
    header.style.cursor = 'pointer';
    header.addEventListener('click', () => {
      const rows = Array.from(tbody.querySelectorAll('tr'));
      const isAscending = header.classList.contains('sort-asc');

      // Remove sort classes from all headers
      headers.forEach(h => h.classList.remove('sort-asc', 'sort-desc'));

      // Sort rows
      rows.sort((a, b) => {
        const aVal = a.cells[index]?.textContent.trim() || '';
        const bVal = b.cells[index]?.textContent.trim() || '';

        // Try numeric comparison
        const aNum = parseFloat(aVal.replace(/[^0-9.-]/g, ''));
        const bNum = parseFloat(bVal.replace(/[^0-9.-]/g, ''));

        if (!isNaN(aNum) && !isNaN(bNum)) {
          return isAscending ? bNum - aNum : aNum - bNum;
        }

        // Fall back to string comparison
        return isAscending
          ? bVal.localeCompare(aVal)
          : aVal.localeCompare(bVal);
      });

      // Update header class
      header.classList.add(isAscending ? 'sort-desc' : 'sort-asc');

      // Re-append sorted rows
      rows.forEach(row => tbody.appendChild(row));
    });
  });
}

// Initialize sortable tables on page
function initSortableTables() {
  document.querySelectorAll('table.sortable').forEach(makeSortable);
}

// Utility: Format number with units
function formatPower(mw) {
  if (mw >= 1000) {
    return (mw / 1000).toFixed(2) + ' W';
  }
  return mw + ' mW';
}

function formatEnergy(mwh) {
  if (mwh >= 1000) {
    return (mwh / 1000).toFixed(2) + ' Wh';
  }
  return mwh.toFixed(1) + ' mWh';
}

// Export for use in other scripts
window.PhoneSat = {
  initCollapsibleSections,
  initSortableTables,
  makeSortable,
  formatPower,
  formatEnergy
};
