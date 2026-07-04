document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // 1. Custom Cursor with Lag Effect (Disabled on coarse pointers/touch devices)
  const cursor = document.querySelector('.custom-cursor');
  const follower = document.querySelector('.custom-cursor-follower');
  
  if (cursor && follower) {
    let cursorX = 0, cursorY = 0;
    let followerX = 0, followerY = 0;
    let isMoving = false;

    // Detect touch device
    const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;
    
    if (isTouchDevice) {
      cursor.style.display = 'none';
      follower.style.display = 'none';
      document.body.style.cursor = 'auto';
    } else {
      document.addEventListener('mousemove', (e) => {
        cursorX = e.clientX;
        cursorY = e.clientY;
        
        // Immediate dot movement
        cursor.style.left = `${cursorX}px`;
        cursor.style.top = `${cursorY}px`;
        
        if (!isMoving) {
          cursor.style.opacity = '1';
          follower.style.opacity = '1';
          isMoving = true;
        }
      });

      // Animate follower loop
      const animateFollower = () => {
        followerX += (cursorX - followerX) * 0.15;
        followerY += (cursorY - followerY) * 0.15;
        
        follower.style.left = `${followerX}px`;
        follower.style.top = `${followerY}px`;
        
        requestAnimationFrame(animateFollower);
      };
      animateFollower();

      // Mouse leaves viewport
      document.addEventListener('mouseleave', () => {
        cursor.style.opacity = '0';
        follower.style.opacity = '0';
        isMoving = false;
      });

      // Hover expansion effects
      const interactiveElements = document.querySelectorAll('a, button, input, textarea, .spotlight-card, .footer-social-link, .back-to-top');
      interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
          document.body.classList.add('cursor-hover');
        });
        el.addEventListener('mouseleave', () => {
          document.body.classList.remove('cursor-hover');
        });
      });
    }
  }

  // 2. Mouse Spotlight Hover Effect for Cards
  const cards = document.querySelectorAll('.spotlight-card');
  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  });

  // 3. Typing Effect
  const typingElement = document.getElementById('typing-text');
  if (typingElement) {
    const roles = [
      "Python Learner",
      "Flask Developer",
      "Web Development Enthusiast",
      "Problem Solver",
      "Continuous Learner"
    ];
    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typingSpeed = 100;

    const type = () => {
      const currentRole = roles[roleIndex];
      
      if (isDeleting) {
        typingElement.textContent = currentRole.substring(0, charIndex - 1);
        charIndex--;
        typingSpeed = 50; // Faster deleting
      } else {
        typingElement.textContent = currentRole.substring(0, charIndex + 1);
        charIndex++;
        typingSpeed = 120; // Natural typing speed
      }

      if (!isDeleting && charIndex === currentRole.length) {
        typingSpeed = 1500; // Pause at the end of word
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        typingSpeed = 500; // Pause before typing next word
      }

      setTimeout(type, typingSpeed);
    };
    
    // Start typing loop
    setTimeout(type, 1000);
  }

  // 4. Scroll Header and Scroll Progress Bar
  const header = document.querySelector('.nav-header');
  const scrollProgress = document.getElementById('scroll-progress');
  
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    
    // Shrink header while scrolling
    if (scrolled > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    
    // Scroll progress bar width update
    const windowHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (windowHeight > 0 && scrollProgress) {
      const percentage = (scrolled / windowHeight) * 100;
      scrollProgress.style.width = `${percentage}%`;
    }
  });

  // 5. Scroll Reveal Animation using Intersection Observer
  const revealElements = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target); // Reveal only once
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px' // Trigger slightly before element is fully in view
  });

  revealElements.forEach(el => {
    revealObserver.observe(el);
  });

  // 6. Navigation Active Links Sync on Scroll
  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('.nav-link');
  
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }, {
    threshold: 0.35,
    rootMargin: '-20% 0px -60% 0px' // Focused on middle third of the page
  });

  sections.forEach(section => {
    navObserver.observe(section);
  });

  // 7. Mobile Menu Toggle
  const menuToggle = document.querySelector('.menu-toggle');
  const navBar = document.querySelector('.nav-bar');
  
  if (menuToggle && navBar) {
    menuToggle.addEventListener('click', () => {
      navBar.classList.toggle('mobile-open');
      const isOpened = navBar.classList.contains('mobile-open');
      // Update hamburger icon
      menuToggle.innerHTML = isOpened 
        ? '<i data-lucide="x"></i>' 
        : '<i data-lucide="menu"></i>';
      if (typeof lucide !== 'undefined') {
        lucide.createIcons();
      }
    });
    
    // Close nav list when clicking a nav link
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navBar.classList.remove('mobile-open');
        menuToggle.innerHTML = '<i data-lucide="menu"></i>';
        if (typeof lucide !== 'undefined') {
          lucide.createIcons();
        }
      });
    });
  }

  // 8. Back to Top Button
  const backToTop = document.querySelector('.back-to-top');
  if (backToTop) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 500) {
        backToTop.style.opacity = '1';
        backToTop.style.pointerEvents = 'all';
      } else {
        backToTop.style.opacity = '0';
        backToTop.style.pointerEvents = 'none';
      }
    });

    backToTop.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  // 9. Premium Glassmorphic Contact Form Submission
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  
  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const name = document.getElementById('form-name').value.trim();
      const email = document.getElementById('form-email').value.trim();
      const message = document.getElementById('form-message').value.trim();
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      
      if (!name || !email || !message) {
        showStatus('Please fill in all fields.', 'error');
        return;
      }

      // Set loading state
      const originalBtnText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i data-lucide="loader-2" class="spin"></i> Sending...';
      if (typeof lucide !== 'undefined') {
        lucide.createIcons();
      }
      
      try {
        const response = await fetch('/api/contact', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ name, email, message })
        });
        
        const result = await response.json();
        
        if (response.ok) {
          showStatus(result.message || 'Message sent successfully! Thank you for reaching out.', 'success');
          contactForm.reset();
        } else {
          showStatus(result.error || 'Failed to send message. Please try again.', 'error');
        }
      } catch (error) {
        showStatus('Network error. Please make sure the server is running and try again.', 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
        if (typeof lucide !== 'undefined') {
          lucide.createIcons();
        }
      }
    });
  }

  function showStatus(msg, type) {
    formStatus.textContent = msg;
    formStatus.className = `form-status ${type}`;
    formStatus.style.display = 'block';
    
    // Auto hide message after 5 seconds
    setTimeout(() => {
      formStatus.style.display = 'none';
    }, 5000);
  }

  // 10. Admin Portal Overlay AJAX & Interaction Integration
  const adminOverlay = document.getElementById('admin-overlay');
  const adminNavLink = document.getElementById('admin-nav-link');
  const adminCloseBtn = document.getElementById('admin-close-btn');
  const adminLoginForm = document.getElementById('admin-login-form');
  const adminLoginError = document.getElementById('admin-login-error');
  const adminLoginSection = document.getElementById('admin-login-section');
  const adminDashboardSection = document.getElementById('admin-dashboard-section');
  const adminLogoutBtn = document.getElementById('admin-logout-btn');
  const adminExportCsvBtn = document.getElementById('admin-export-csv-btn');
  const adminMessagesTbody = document.getElementById('admin-messages-tbody');
  const adminMessagesCount = document.getElementById('admin-messages-count');
  const adminSearchQuery = document.getElementById('admin-search-query');
  const adminEmptyStateView = document.getElementById('admin-empty-state-view');

  let allMessages = [];

  // Toggle Admin Overlay Open
  if (adminNavLink && adminOverlay) {
    adminNavLink.addEventListener('click', (e) => {
      e.preventDefault();
      adminOverlay.classList.add('open');
      document.body.style.overflow = 'hidden'; // Stop scrolling behind modal
      checkAdminAuthStatus();
    });
  }

  // Toggle Admin Overlay Close
  if (adminCloseBtn && adminOverlay) {
    adminCloseBtn.addEventListener('click', () => {
      adminOverlay.classList.remove('open');
      document.body.style.overflow = 'auto'; // Re-enable scrolling
    });
  }

  // Submit Login
  if (adminLoginForm) {
    adminLoginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = document.getElementById('admin-username').value.trim();
      const password = document.getElementById('admin-password').value.trim();
      const submitBtn = adminLoginForm.querySelector('button[type="submit"]');

      if (!username || !password) {
        showAdminLoginError('Please enter both username and password.');
        return;
      }

      const originalBtnText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i data-lucide="loader-2" class="spin"></i> Logging in...';
      if (typeof lucide !== 'undefined') lucide.createIcons();
      adminLoginError.style.display = 'none';

      try {
        const response = await fetch('/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password })
        });
        
        const result = await response.json();
        if (response.ok) {
          adminLoginForm.reset();
          await checkAdminAuthStatus();
        } else {
          showAdminLoginError(result.error || 'Invalid credentials.');
        }
      } catch (err) {
        showAdminLoginError('Connection error. Is the server running?');
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
        if (typeof lucide !== 'undefined') lucide.createIcons();
      }
    });
  }

  // Logout Action
  if (adminLogoutBtn) {
    adminLogoutBtn.addEventListener('click', async () => {
      try {
        const response = await fetch('/api/logout', { method: 'POST' });
        if (response.ok) {
          allMessages = [];
          adminLoginSection.classList.remove('hidden');
          adminDashboardSection.classList.add('hidden');
          if (typeof lucide !== 'undefined') lucide.createIcons();
        }
      } catch (err) {
        alert('Failed to log out. Connection error.');
      }
    });
  }

  // CSV Export Action
  if (adminExportCsvBtn) {
    adminExportCsvBtn.addEventListener('click', () => {
      window.location.href = '/api/messages/export';
    });
  }

  // Filter list
  if (adminSearchQuery) {
    adminSearchQuery.addEventListener('input', () => {
      renderAdminMessages();
    });
  }

  // Check auth and retrieve records
  async function checkAdminAuthStatus() {
    try {
      const response = await fetch('/api/messages');
      if (response.status === 200) {
        const data = await response.json();
        allMessages = data.messages || [];
        adminLoginSection.classList.add('hidden');
        adminDashboardSection.classList.remove('hidden');
        renderAdminMessages();
      } else {
        adminLoginSection.classList.remove('hidden');
        adminDashboardSection.classList.add('hidden');
      }
    } catch (err) {
      adminLoginSection.classList.remove('hidden');
      adminDashboardSection.classList.add('hidden');
    }
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  function showAdminLoginError(msg) {
    adminLoginError.textContent = msg;
    adminLoginError.style.display = 'block';
  }

  function renderAdminMessages() {
    if (!adminMessagesTbody) return;
    
    const query = adminSearchQuery.value.toLowerCase().trim();
    const filtered = allMessages.filter(msg => {
      return (
        msg.name.toLowerCase().includes(query) ||
        msg.email.toLowerCase().includes(query) ||
        msg.message.toLowerCase().includes(query)
      );
    });

    adminMessagesCount.textContent = filtered.length;
    adminMessagesTbody.innerHTML = '';

    if (filtered.length === 0) {
      adminEmptyStateView.classList.remove('hidden');
    } else {
      adminEmptyStateView.classList.add('hidden');
      filtered.forEach(msg => {
        const tr = document.createElement('tr');
        
        let formattedDate = msg.created_at;
        try {
          const t = new Date(msg.created_at.replace(' ', 'T') + 'Z');
          if (!isNaN(t)) {
            formattedDate = t.toLocaleString();
          }
        } catch (e) {}

        tr.innerHTML = `
          <td class="col-id">${msg.id}</td>
          <td class="col-name">${escapeHTML(msg.name)}</td>
          <td class="col-email">
            <a href="mailto:${escapeHTML(msg.email)}" style="color: inherit; text-decoration: none; border-bottom: 1px dotted var(--border);">
              ${escapeHTML(msg.email)}
            </a>
          </td>
          <td class="col-message">${escapeHTML(msg.message)}</td>
          <td class="col-date">${escapeHTML(formattedDate)}</td>
          <td class="col-actions">
            <button type="button" class="btn-delete" data-id="${msg.id}" title="Delete Message">
              <i data-lucide="trash-2"></i>
            </button>
          </td>
        `;

        const deleteBtn = tr.querySelector('.btn-delete');
        deleteBtn.addEventListener('click', (e) => {
          console.log("Delete button clicked for message ID:", msg.id);
          handleDeleteMessage(msg.id, msg.name);
        });
        adminMessagesTbody.appendChild(tr);
      });
    }

    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  async function handleDeleteMessage(id, name) {
    console.log("handleDeleteMessage called for ID:", id, "Name:", name);
    const confirmDelete = confirm(`Are you sure you want to delete the message from "${name}"?`);
    console.log("Deletion confirmation result:", confirmDelete);
    if (!confirmDelete) return;

    try {
      console.log("Sending DELETE request to /api/messages/" + id);
      const response = await fetch(`/api/messages/${id}`, { method: 'DELETE' });
      console.log("DELETE response status:", response.status);
      if (response.ok) {
        allMessages = allMessages.filter(msg => String(msg.id) !== String(id));
        renderAdminMessages();
      } else {
        const result = await response.json();
        alert(result.error || 'Failed to delete message.');
      }
    } catch (err) {
      console.error("DELETE request error:", err);
      alert('Connection error. Failed to delete message.');
    }
  }

  function escapeHTML(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Spotlights for Admin Login Card inside overlay (supporting hover highlights)
  const overlayLoginCard = document.querySelector('.admin-overlay .spotlight-card');
  if (overlayLoginCard) {
    overlayLoginCard.addEventListener('mousemove', (e) => {
      const rect = overlayLoginCard.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      overlayLoginCard.style.setProperty('--mouse-x', `${x}px`);
      overlayLoginCard.style.setProperty('--mouse-y', `${y}px`);
    });
  }
});
