// script.js

document.addEventListener("DOMContentLoaded", () => {
  // Set --vh to fix mobile browser UI height issues (mobile Chrome bottom bar)
  function setVh() {
    const vh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty('--vh', `${vh}px`);
  }

  setVh();
  // Update on resize and when visualViewport changes (for Chrome's UI show/hide)
  window.addEventListener('resize', setVh);
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', setVh);
    window.visualViewport.addEventListener('scroll', setVh);
  }

  const toc = document.getElementById("toc");
  const content = document.getElementById("content");
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  buildTOC();
  const search=document.createElement("div"); search.className="collection-search"; search.innerHTML='<input type="search" aria-label="Search guide topics" placeholder="Search topics…">'; toc.before(search); const empty=document.createElement("p"); empty.className="collection-empty"; empty.textContent="No matching topics."; empty.hidden=true; toc.after(empty); search.querySelector("input").addEventListener("input",e=>{const q=e.target.value.trim().toLowerCase(); let count=0; toc.querySelectorAll(".toc-section").forEach(section=>{let n=0; section.querySelectorAll("li").forEach(li=>{const match=li.textContent.toLowerCase().includes(q)||section.querySelector("h2")?.textContent.toLowerCase().includes(q)||li.closest("ul")?.previousElementSibling?.matches("h3")&&li.closest("ul").previousElementSibling.textContent.toLowerCase().includes(q);li.hidden=!match;if(match)n++});section.hidden=!n;count+=n;section.querySelectorAll("ul").forEach(ul=>{ul.hidden=!Array.from(ul.children).some(li=>!li.hidden);const heading=ul.previousElementSibling;if(heading?.classList.contains("toc-subheading"))heading.hidden=ul.hidden})});empty.hidden=count>0});

  function buildTOC() {
    toc.innerHTML = "";
    TOC.forEach(section => {
      const sectionDiv = document.createElement("div");
      sectionDiv.className = "toc-section";

      const title = document.createElement("h2");
      title.textContent = section.title;
      sectionDiv.appendChild(title);

      if (section.subtitle) {
        const sub = document.createElement("p");
        sub.className = "subtitle";
        sub.textContent = section.subtitle;
        sectionDiv.appendChild(sub);
      }

      if (section.sections) {
        Object.entries(section.sections).forEach(([group, items]) => {
          const groupHeader = document.createElement("h3");
          groupHeader.textContent = group;
          groupHeader.className = "toc-subheading";
          sectionDiv.appendChild(groupHeader);

          const list = document.createElement("ul");
          items.forEach(item => {
            const li = document.createElement("li");
            const btn = document.createElement("button");
            btn.textContent = item;
            btn.onclick = () => { toc.querySelectorAll("[aria-current]").forEach(el => el.removeAttribute("aria-current")); btn.setAttribute("aria-current","true"); renderContent(section.id, item); maybeCloseTOC(); };
            li.appendChild(btn);
            list.appendChild(li);
          });
          sectionDiv.appendChild(list);
        });
      } else {
        const list = document.createElement("ul");
        section.items.forEach(item => {
          const li = document.createElement("li");
          const btn = document.createElement("button");
          btn.textContent = item;
          btn.onclick = () => { toc.querySelectorAll("[aria-current]").forEach(el => el.removeAttribute("aria-current")); btn.setAttribute("aria-current","true"); renderContent(section.id, item); maybeCloseTOC(); };
          li.appendChild(btn);
          list.appendChild(li);
        });
        sectionDiv.appendChild(list);
      }

      toc.appendChild(sectionDiv);
    });
  }

  function maybeCloseTOC() { window.closeCollectionDrawer?.(); }

  function renderContent(categoryId, itemName) {
    const data = CONTENT?.[categoryId]?.[itemName];
    if (!data) {
      content.innerHTML = `<div class='welcome'><h2>Content coming soon.</h2></div>`;
      return;
    }

    content.innerHTML = `
      <article class="reading collection-reading">
        <h1>${itemName}</h1>
        <div class="verses">${data.verses.join(" | ")}</div>
        <pre>${data.scripture}</pre>

        <div class="reflection-card">
          <h3>Explanation</h3>
          <p>${data.explanation}</p>
          <h3>Guide Questions</h3>
          <ul>${data.questions.map(q => `<li>${q}</li>`).join("")}</ul>
          <h3>Reflection</h3>
          ${data.reflection ? `<p>“${data.reflection}”</p>` : ''}
          ${data.reflectionQuote ? `<blockquote class="reflection-quote">“${data.reflectionQuote}”</blockquote>` : ''}
          ${data.prayer ? `<h3>Prayer</h3><p class="prayer">${data.prayer}</p>` : ''}
        </div>

      </article>
    `;

    // Ensure content shows its top on narrow screens so users see the beginning of the article
    if (window.matchMedia('(max-width: 900px)').matches) {
      try { content.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { content.scrollTop = 0; }
    } else {
      content.scrollTop = 0;
    }
    window.scrollTo(0,0);

    // Auto-close TOC on mobile after rendering content
    maybeCloseTOC();
  }

  function buildWelcome() {
    content.innerHTML = `
      <div class="welcome collection-reading">
        <h2 class="collection-about">About <span>Guide</span></h2><p class="collection-about-subtitle">A Spiritual Compass</p>
        <p><strong>Guide</strong> is a gentle reading companion designed to help you engage thoughtfully with the life and teachings of Jesus. Each topic pairs Scripture with concise explanations, guided questions, and short reflections so you can read with clarity and grow in understanding.</p>
        <p>Use the table of contents to choose a topic. Passages, explanations, and reflection prompts will appear in the main reading area. These materials are suitable for personal study, small groups, or quiet contemplation.</p>

        <h4>References</h4>
        <ul>
          <li><strong>Psalm 119:105:</strong> God's Word provides light and direction for our daily journey.</li>
          <li><strong>John 14:6:</strong> Jesus is the way, the truth, and the life, guiding us toward the Father.</li>
          <li><strong>Luke 24:27:</strong> Jesus explains how Scripture points to Him.</li>
          <li><strong>2 Timothy 3:16–17:</strong> Scripture equips believers through teaching, correction, and training in righteousness.</li>
          <li><strong>James 1:22:</strong> We are encouraged to put God's Word into practice, not merely listen to it.</li>
        </ul>

      </div>`;
  }

  buildWelcome();
});
